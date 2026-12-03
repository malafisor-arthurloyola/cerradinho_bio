/** Quando o dashboard deve pedir a posição ao dispositivo (comando `posicao`). Função pura, para testar sem o navegador. */
export type AskInput = {
  observer: boolean; // modo observador: não envia comandos
  fastOn: boolean; // leitura rápida ligada
  connection: string; // estado do dispositivo no broker
  gnss?: 'fix' | 'no_fix' | 'unknown'; // último estado do GNSS informado pelo status ou pelos eventos
  now: number;
  lastAsk: number;
  everyMs: number;
};

/**
 * Pede a posição só com o dispositivo online e com intervalo respeitado. Sem fix (último status com `gnss_fix:false`) não pede:
 * a resposta viria com uma posição antiga, que não conta como leitura, e só acenderia o LCD da placa. Volta a pedir quando o fix
 * volta, pelo próximo status com fix ou pelo evento GNSS_RECUPERADO (que o gateway traduz em gnss = 'fix').
 */
export function shouldAskPosition(i: AskInput): boolean {
  return !i.observer && i.fastOn && i.connection === 'connected' && i.gnss !== 'no_fix' && i.now - i.lastAsk > i.everyMs;
}
