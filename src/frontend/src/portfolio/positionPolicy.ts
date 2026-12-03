/** Quando o dashboard deve pedir a posição ao dispositivo (comando `posicao`). Função pura, para testar sem o navegador. */
export type AskInput = {
  observer: boolean; // modo observador: não envia comandos
  fastOn: boolean; // leitura rápida ligada
  connection: string; // estado do dispositivo no broker
  gnss?: 'fix' | 'no_fix' | 'unknown'; // último estado do GNSS informado pelo status ou pelos eventos
  now: number;
  lastAsk: number;
  lastFreshReplyAt?: number; // última resposta `posicao` com posição atual (idade_s <= 45)
  fastMs: number; // intervalo com fix
  slowMs: number; // intervalo sem fix
};

/**
 * Pede a posição com o dispositivo online, em cadência rápida com fix e lenta (60 s) sem fix, para detectar a volta do fix sem
 * acender o LCD da placa o tempo todo. Sem fix = último status com `gnss_fix:false`. A cadência rápida volta quando o fix volta:
 * status com fix, evento GNSS_RECUPERADO (ambos viram gnss = 'fix' no gateway) ou resposta `posicao` com idade_s <= 45.
 */
export function shouldAskPosition(i: AskInput): boolean {
  if (i.observer || !i.fastOn || i.connection !== 'connected') return false;
  const freshReply = i.lastFreshReplyAt !== undefined && i.now - i.lastFreshReplyAt < i.fastMs * 2;
  const interval = i.gnss === 'no_fix' && !freshReply ? i.slowMs : i.fastMs;
  return i.now - i.lastAsk > interval;
}
