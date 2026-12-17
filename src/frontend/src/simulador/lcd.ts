// Texto do LCD 16x2 no simulador do celular. Espelha src/firmware/include/screen_controller.h e as mensagens de
// src/firmware/main.cpp: mudou lá, mude aqui. Sem DOM nem rede.
import type { SimState } from './protocolo';

export type Lines = [string, string];
export const COLUMNS = 16;
export const MESSAGE_MS = 2000; // Config::MessageMs
export const BACKLIGHT_MS = 15_000; // Config::LcdTimeoutMs
export const SCREEN_COUNT = 7;
export const IDENTIFICATION = 6; // última tela da volta, e a que abre ao ligar

// Prazos do firmware. O simulador não tem relógio de dias: a viagem fica sempre no dia 0.
const EXPECTED_RETURN_DAYS = 5;
const AUTHORIZATION_DAYS = 3;
const BATTERY_LOW_PCT = 20;

export type LcdView = { state: SimState; deviceId: string; linkUp: boolean; positionAgeS: number | null; queued: number };

/** Corta o que passa de 16 colunas, como o LCD. */
export const fit = ([top, bottom]: Lines): Lines => [top.slice(0, COLUMNS), bottom.slice(0, COLUMNS)];

const age = (s: number) =>
  s < 60 ? `ha ${s} s` : s < 3600 ? `ha ${Math.floor(s / 60)} min` : s < 86_400 ? `ha ${Math.floor(s / 3600)} h` : `ha ${Math.floor(s / 86_400)} dias`;

function identification(name: string, linkUp: boolean): Lines {
  if (name.length <= COLUMNS) return [name, linkUp ? 'Conectada' : 'Sem sinal'];
  // Nome longo: quebra no último hífen que cabe na primeira linha.
  const dash = name.lastIndexOf('-', COLUMNS - 1);
  const cut = dash > 0 ? dash + 1 : COLUMNS;
  return [name.slice(0, cut), name.slice(cut)];
}

/** As sete telas, na ordem do firmware: NF, prazo, posição, bateria, lacre, conexão e nome. */
export function screenLines(screen: number, v: LcdView): Lines {
  const s = v.state;
  const seal: Record<SimState['seal'], Lines> = {
    violado: ['Lacre VIOLADO', 'aberto sem autor'],
    indeterminado: ['Lacre AUTORIZADO', 'pode ser aberto'],
    integro: ['Lacre INTEGRO', 'fechado'],
  };
  const screens: (() => Lines)[] = [
    () => ['NF da remessa', s.nf || 'nao informada'],
    () => s.cycleActive ? [`Prazo: dia 0/${EXPECTED_RETURN_DAYS}`, `Faltam ${EXPECTED_RETURN_DAYS} dias`] : ['Prazo', 'sem ciclo ativo'],
    () => ['Ultima posicao', v.positionAgeS === null ? 'sem fix ainda' : age(v.positionAgeS)],
    () => [`Bateria: ${s.battery}%`, s.battery < BATTERY_LOW_PCT ? 'BAIXA' : 'normal'],
    () => seal[s.seal],
    () => [v.linkUp ? 'MQTT: conectado' : 'MQTT: sem sinal', `Fila: ${v.queued} evento${v.queued === 1 ? '' : 's'}`],
    () => identification(v.deviceId, v.linkUp),
  ];
  return fit(screens[screen]());
}

/** Mensagem curta que a placa mostra depois de um comando do painel. `null` = só acende a luz. */
export function commandMessage(state: SimState, response: Record<string, unknown>): Lines | null {
  const { acao, ok, motivo, forcado } = response;
  switch (acao) {
    case 'ciclo_iniciar':
    case 'vincular':
      return ok ? ['Ciclo iniciado', 'aguardando NF'] : null;
    case 'remessa':
      return ok ? fit(['NF registrada', state.nf]) : null;
    case 'ciclo_encerrar':
      if (ok) return ['Ciclo encerrado', forcado ? 'forcado: painel' : ''];
      if (motivo === 'lacre_aberto') return ['Nao encerrado', 'lacre aberto'];
      if (motivo === 'nf_retorno_ausente') return ['Nao encerrado', 'falta NF retorno'];
      return response.erro === 'sem_ciclo_ativo' ? ['Nao encerrado', 'sem ciclo ativo'] : null;
    case 'autorizar':
      return ok ? ['Autorizacao ok', `vale ${AUTHORIZATION_DAYS} dias`] : null;
    default:
      return null;
  }
}

/** Mensagem do lacre, pelo evento que o botão da página publica. */
export function sealMessage(event: string): Lines | null {
  if (event === 'VIOLACAO_LACRE') return ['VIOLACAO', 'registrada'];
  if (event === 'RETIRADA_AUTORIZADA') return ['Retirada', 'autorizada'];
  if (event === 'LACRE_FECHADO') return ['Lacre fechado', 'apos violacao'];
  return null;
}
