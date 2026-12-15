// Protocolo do protótipo visto pelo painel (tópicos status, evento e cmd/resposta), para o celular fazer o papel da placa.
// Espelha o firmware (handleDashboardCommand e publishMqttStatus em src/firmware/main.cpp). Sem DOM nem rede.
export type SimState = { cycleActive: boolean; cycleId: number; nf: string; returnNf: boolean; seal: 'integro' | 'violado' | 'indeterminado'; battery: number };
export type SimPosition = { lat: number; lng: number; at: number }; // `at` em milissegundos

export const initialState = (): SimState => ({ cycleActive: false, cycleId: 0, nf: '', returnNf: false, seal: 'integro', battery: 90 });

const ageS = (p: SimPosition, now: number) => Math.max(0, Math.round((now - p.at) / 1000));

export function statusPayload(s: SimState, deviceId: string, position: SimPosition | null, now: number) {
  return {
    device_id: deviceId, lacre: s.seal, bateria_pct: s.battery, bateria_sensor_ok: true, bateria_origem: 'simulador_celular',
    ciclo_ativo: s.cycleActive, nf: s.nf, dias_fora: 0, gnss_fix: !!position && ageS(position, now) < 60,
    ...(position ? { lat: position.lat, lon: position.lng, gnss_idade_s: ageS(position, now) } : {}), fila: 0,
  };
}

export type CommandResult = { state: SimState; response: Record<string, unknown>; events: string[]; alarmSeconds?: number };

export function handleCommand(state: SimState, text: string, position: SimPosition | null, now: number): CommandResult {
  let cmd: Record<string, unknown> = {};
  try {
    const parsed: unknown = JSON.parse(text);
    if (parsed && typeof parsed === 'object') cmd = parsed as Record<string, unknown>;
  } catch {
    return { state, events: [], response: { id: '', acao: '', ok: false, erro: 'json_invalido' } };
  }
  const id = String(cmd.id ?? ''), acao = String(cmd.acao ?? ''), valor = String(cmd.valor ?? '');
  const ok = (next: SimState, events: string[] = [], extra: Record<string, unknown> = {}): CommandResult => ({ state: next, events, response: { id, acao, ok: true, ...extra } });
  const fail = (erro: string, extra: Record<string, unknown> = {}): CommandResult => ({ state, events: [], response: { id, acao, ok: false, erro, ...extra } });
  const closed: SimState = { ...state, cycleActive: false, nf: '', returnNf: false, seal: 'integro' };

  switch (acao) {
    case 'posicao':
      return ok(state, [], position
        ? { posicao: 'atual', latitude: position.lat, longitude: position.lng, idade_s: ageS(position, now) }
        : { posicao: 'ausente', latitude: null, longitude: null, idade_s: null });
    case 'ciclo_iniciar':
    case 'vincular':
      if (state.cycleActive) return fail('ciclo_ativo');
      return ok({ ...closed, cycleActive: true, cycleId: state.cycleId + 1 }, ['CICLO_INICIADO']);
    case 'remessa': {
      const nf = valor.trim().toUpperCase();
      if (!state.cycleActive) return fail('sem_ciclo_ativo');
      if (!/^[A-Z0-9./-]{1,15}$/.test(nf)) return fail('nf_invalida');
      return ok({ ...state, nf }, ['REMESSA_REGISTRADA']);
    }
    case 'nf_retorno':
      if (!state.cycleActive) return fail('sem_ciclo_ativo');
      if (state.returnNf) return fail('nf_ja_lancada');
      return ok({ ...state, returnNf: true }, ['NF_RETORNO_LANCADA']);
    case 'ciclo_encerrar':
      if (!state.cycleActive) return fail('sem_ciclo_ativo');
      if (valor === 'forcado') return ok(closed, ['CICLO_ENCERRADO'], { forcado: true });
      if (state.seal === 'violado') return fail('encerramento_recusado', { motivo: 'lacre_aberto' });
      if (!state.returnNf) return fail('encerramento_recusado', { motivo: 'nf_retorno_ausente' });
      return ok(closed, ['CICLO_ENCERRADO']);
    case 'autorizar':
      return ok({ ...state, seal: 'indeterminado' }, ['AUTORIZACAO_REGISTRADA'], { janela_dias: 3 });
    case 'alarme': {
      const segundos = Number(cmd.segundos);
      if (!Number.isInteger(segundos) || segundos < 1 || segundos > 30) return fail('segundos_invalido');
      return { ...ok(state, [], { segundos }), alarmSeconds: segundos };
    }
    case 'avancar':
    case 'voltar':
      return ok(state);
    default:
      return fail('acao_desconhecida');
  }
}

/** Abrir o lacre sem autorização é violação; fechar volta a íntegro. */
export function toggleSeal(state: SimState): { state: SimState; event: string } {
  if (state.seal === 'violado') return { state: { ...state, seal: 'integro' }, event: 'LACRE_FECHADO' };
  if (state.seal === 'indeterminado') return { state: { ...state, seal: 'integro' }, event: 'RETIRADA_AUTORIZADA' };
  return { state: { ...state, seal: 'violado' }, event: 'VIOLACAO_LACRE' };
}

/** Desloca o ponto em metros (norte e leste), para testar a cerca sem sair do lugar. */
export function move(p: { lat: number; lng: number }, northM: number, eastM: number) {
  return { lat: p.lat + northM / 111_320, lng: p.lng + eastM / (111_320 * Math.cos((p.lat * Math.PI) / 180)) };
}

/** O identificador sempre começa com "celular-", para nunca se passar por uma placa real nos tópicos. */
export function simDeviceId(raw: string) {
  const name = raw.toLowerCase().replace(/^celular-?/, '').replace(/[^a-z0-9-]/g, '').slice(0, 20);
  return `celular-${name || 'teste'}`;
}
