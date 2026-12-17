// Leitura do JSON de comando igual à do firmware (src/firmware/include/dashboard_cmd.h). O dashboard usa estas
// regras para saber qual `id` o ESP32 vai devolver em cmd/resposta quando o JSON livre é
// publicado como foi digitado; o simulador MQTT usa as mesmas regras para recusar o que o ESP32 recusa.

export const MAX_PAYLOAD_BYTES = 256;
export const MAX_ID = 32;
export const MAX_TEXT = 24;

const encoder = new TextEncoder();
const whitespace = (c: string) => c === ' ' || c === '\t' || c === '\r' || c === '\n';

export const payloadBytes = (text: string) => encoder.encode(text).length;

// Objeto plano, chaves e textos entre aspas sem escapes, números JSON, true/false/null e sem chave repetida.
export function validObject(json: string): boolean {
  const length = json.length;
  if (length === 0) return false;
  const keys = new Set<string>();
  let p = 0;
  const skip = () => { while (p < length && whitespace(json[p])) p++; };
  const quoted = () => {
    if (json[p] !== '"') return false;
    p++;
    while (p < length && json[p] !== '"') {
      if (json[p] === '\\' || json.charCodeAt(p) < 0x20) return false;
      p++;
    }
    if (p >= length) return false;
    p++;
    return true;
  };
  const literal = (text: string) => {
    if (!json.startsWith(text, p)) return false;
    p += text.length;
    return true;
  };
  const digits = () => { const start = p; while (p < length && json[p] >= '0' && json[p] <= '9') p++; return p > start; };
  const number = () => {
    const start = p;
    if (json[p] === '-') p++;
    if (p >= length) return false;
    if (json[p] === '0') {
      p++;
      if (p < length && json[p] >= '0' && json[p] <= '9') return false;
    } else if (!digits()) return false;
    if (json[p] === '.') { p++; if (!digits()) return false; }
    if (json[p] === 'e' || json[p] === 'E') {
      p++;
      if (json[p] === '+' || json[p] === '-') p++;
      if (!digits()) return false;
    }
    return p > start;
  };

  skip();
  if (json[p++] !== '{') return false;
  skip();
  if (json[p] === '}') { p++; skip(); return p === length; }
  while (p < length) {
    const keyStart = p + 1;
    if (!quoted()) return false;
    const key = json.slice(keyStart, p - 1);
    if (keys.size === 16 || keys.has(key)) return false;
    keys.add(key);
    skip();
    if (json[p++] !== ':') return false;
    skip();
    if (p >= length) return false;
    const valueOk = json[p] === '"' ? quoted() : json[p] === 't' ? literal('true') : json[p] === 'f' ? literal('false') : json[p] === 'n' ? literal('null') : number();
    if (!valueOk) return false;
    skip();
    if (p >= length) return false;
    if (json[p] === '}') { p++; skip(); return p === length; }
    if (json[p++] !== ',') return false;
    skip();
    if (p >= length || json[p] === '}') return false;
  }
  return false;
}

// Leitura de `key` como no firmware: `ok` é o retorno do textValue em C++ e `buffer` é o que fica no
// buffer zerado do ESP32. Quando o valor passa de `max`, o firmware desiste no meio, mas os primeiros
// `max` caracteres já foram copiados: é esse texto cortado que volta em cmd/resposta.
export function readValue(json: string, key: string, max: number): {ok: boolean; buffer: string} {
  const needle = `"${key}"`;
  for (let i = json.indexOf(needle); i >= 0; i = json.indexOf(needle, i + 1)) {
    let p = i + needle.length;
    while (json[p] === ' ' || json[p] === '\t') p++;
    if (json[p] !== ':') continue;
    p++;
    while (json[p] === ' ' || json[p] === '\t') p++;
    if (p >= json.length) return {ok: false, buffer: ''};
    let out = '';
    if (json[p] === '"') {
      p++;
      while (p < json.length && json[p] !== '"') {
        if (json[p] === '\\' || out.length + 1 > max) return {ok: false, buffer: out};
        out += json[p++];
      }
      if (p >= json.length) return {ok: false, buffer: out};
    } else {
      while (p < json.length && !',} \r\n'.includes(json[p])) {
        if (json[p] === '"' || out.length + 1 > max) return {ok: false, buffer: out};
        out += json[p++];
      }
    }
    return {ok: out.length > 0, buffer: out};
  }
  return {ok: false, buffer: ''};
}

// Valor de `key` quando o firmware o aceita; null quando ausente, vazio, maior que `max` ou inválido.
export function textValue(json: string, key: string, max: number): string | null {
  const {ok, buffer} = readValue(json, key, max);
  return ok ? buffer : null;
}

// `id` que o ESP32 devolve em cmd/resposta para este texto: vazio quando ele recusa antes de ler o id
// (vazio, grande demais ou JSON inválido) ou quando o id falta; cortado em 32 caracteres quando é maior.
export function expectedResponseId(text: string): string {
  const bytes = payloadBytes(text);
  if (bytes === 0 || bytes > MAX_PAYLOAD_BYTES || !validObject(text)) return '';
  return readValue(text, 'id', MAX_ID).buffer;
}

type Correlated = {id: string; responseId?: string; status: string; deviceId?: string};
const pendingStatuses = ['created', 'published', 'received'];

// Cada comando espera o id que o ESP32 vai devolver: o do dashboard nos comandos normais e, no JSON
// livre, o de expectedResponseId. Uma resposta sem id só vai para um JSON livre pendente que também
// espera id vazio; uma resposta atrasada, depois do tempo-limite, vai para o comando mais recente com aquele id.
export function findCommand<T extends Correlated>(commands: T[], id: string, deviceId?: string): T | undefined {
  // A resposta chega no tópico de uma placa: só vale para comando enviado a essa placa (ou sem placa definida).
  const sameDevice = (item: T) => !deviceId || !item.deviceId || item.deviceId === deviceId;
  const expected = (item: T) => (item.responseId ?? item.id) === id && sameDevice(item);
  const pending = commands.find(item => pendingStatuses.includes(item.status) && expected(item));
  if (pending || !id) return pending;
  for (let i = commands.length - 1; i >= 0; i--) if (expected(commands[i])) return commands[i];
  return undefined;
}

/**
 * Identificador único de comando, também para dois envios no mesmo milissegundo: relógio + contador do navegador +
 * sufixo aleatório. Cabe nos 32 caracteres de `id` que o firmware devolve em cmd/resposta.
 */
export function makeCommandId(prefix: string, nowMs: number, seq: number, random: () => number = Math.random): string {
  const tail = Math.floor(random() * 36 ** 4).toString(36).padStart(4, '0');
  return `${prefix}-${nowMs.toString(36)}-${seq.toString(36)}${tail}`.slice(0, MAX_ID);
}
