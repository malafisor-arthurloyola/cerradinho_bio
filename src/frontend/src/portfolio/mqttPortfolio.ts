// No modo MQTT a carteira vem do status do dispositivo, sem a base fictícia (seed.ts).
import type { Asset, Event, Snapshot } from '@/services/types';
import type { HistoryEntry, PortfolioAsset, PortfolioState, SealState, Stage } from './types';

const SEAL: Record<Asset['seal'], SealState> = {
  intact: 'integro',
  violated: 'violado',
  authorized: 'autorizado',
  reapply: 'integro',
  unknown: 'sem_lacre',
};
const TONE: Record<Event['kind'], HistoryEntry['tone']> = { critical: 'critical', warning: 'warning', success: 'success', info: 'info' };

// O dispositivo não sabe onde está (oficina, estrada): a etapa de partida vem da NF que ele informa e, dali em diante,
// quem muda a etapa é a cerca. Com NF o ativo espera a coleta; sem NF, espera a NF (e sair da usina assim gera alarme).
const NO_CYCLE = new Set(['Sem ciclo', 'Aguardando status']);
const noCycle = (a: Asset) => (!a.cycleId || NO_CYCLE.has(a.cycleId)) && !a.nf;

function stageOf(a: Asset): Stage {
  if (a.closedAt) return 'encerrado';
  if (noCycle(a)) return 'encerrado'; // placa sem ciclo ativo: não há envio em andamento
  if (a.returnedAt) return 'na_usina';
  return a.nf ? 'aguardando_coleta' : 'aguardando_nf';
}

function toPortfolioAsset(a: Asset, events: Event[]): PortfolioAsset {
  // Antes da coleta o ativo ainda não saiu da usina: "dias fora" do dispositivo não vale (já veio com datas de anos atrás,
  // que aparecem como data de planejamento e acendem o prazo fiscal sem ter saído).
  const stage = stageOf(a);
  const left = ['planejamento', 'aguardando_nf', 'aguardando_coleta'].includes(stage) ? '' : a.departedAt;
  return {
    id: a.id,
    name: a.name,
    om: a.cycleId ?? '—',
    area: '—',
    owner: a.owner || '—',
    criticality: 'media',
    photo: null,
    tag: a.tag || null,
    sealApplied: a.seal !== 'unknown',
    stage,
    supplierId: null,
    quote: null,
    agreedDays: null,
    problem: a.description ?? '',
    createdAt: a.monitoringStartedAt ?? left ?? '',
    nfRequestedAt: null,
    remittance: a.nf ? { number: a.nf, series: '1', issuedAt: a.monitoringStartedAt ?? left ?? '', cfop: '', value: 0 } : null,
    pickupRequestedAt: null,
    departedAt: left || null,
    arrivedSupplierAt: null,
    dueAt: a.dueAt || null,
    returnStartedAt: null,
    arrivedPlantAt: a.returnedAt,
    returnInvoice: null,
    // Antes do primeiro status o gateway ainda não sabe se há ciclo: o `closedAt` provisório dele não encerra o envio.
    closedAt: a.cycleId === 'Aguardando status' ? null : a.closedAt,
    seal: SEAL[a.seal],
    battery: a.battery,
    lastSignalAt: a.lastContact,
    online: a.connection === 'connected',
    // Sem idade informada (referência antiga da NVS) a posição continua valendo, com `at` vazio: o mapa a mostra como antiga.
    position: a.position ? { lat: a.position.lat, lng: a.position.lng, label: a.position.label, at: a.position.at ?? '' } : null,
    lastFollowUpAt: null,
    history: events
      .filter(e => e.assetId === a.id)
      .map(e => ({ at: e.occurredAt, who: 'Dispositivo', text: e.title, tone: TONE[e.kind] })),
  };
}

export function portfolioFromSnapshot(s: Snapshot | undefined): PortfolioState {
  return {
    now: s?.asOf ?? new Date().toISOString(),
    assets: (s?.assets ?? []).map(a => toPortfolioAsset(a, s?.events ?? [])),
    suppliers: [],
    notices: [],
    freeTags: [],
  };
}

/**
 * Junta o estado local com o que o broker acabou de informar: os campos do dispositivo vêm do broker, e o que a
 * automação da cerca decidiu (etapa, posição, datas, histórico e alertas) fica. Assim o modo MQTT não perde a cerca.
 */
const MOVING: Stage[] = ['ida', 'oficina', 'retorno', 'na_usina'];

const uniqHistory = (list: HistoryEntry[]) => {
  const seen = new Set<string>();
  return list.filter(h => (seen.has(`${h.at}|${h.text}`) ? false : (seen.add(`${h.at}|${h.text}`), true))).sort((x, y) => Date.parse(y.at) - Date.parse(x.at));
};

/** Aplica o envio do painel (oficina, valor, NF, etapa) sobre o que o dispositivo informa. A etapa muda na hora, sem esperar a placa. */
export function withEnvio(s: PortfolioAsset, r: PortfolioAsset | undefined): PortfolioAsset {
  if (!r) return s;
  // Ciclo encerrado, pelo Fiscal no painel ou pela placa depois do envio. O cadastro continua no ativo: sem ele, recarregar
  // o painel apagava oficina, NF e datas, e a consulta de oficinas ficava sem os retornos.
  const closedInPanel = r.stage === 'encerrado' && !!r.closedAt;
  if (closedInPanel || (s.closedAt && Date.parse(s.closedAt) >= Date.parse(r.createdAt)))
    return { ...s, ...cadastro(s, r), stage: 'encerrado', closedAt: r.closedAt ?? s.closedAt, returnInvoice: r.returnInvoice ?? s.returnInvoice };
  if (r.stage === 'encerrado') return s;
  const remittance = r.remittance ?? s.remittance;
  const stage: Stage = MOVING.includes(r.stage) ? r.stage : remittance ? 'aguardando_coleta' : r.stage === 'planejamento' ? 'planejamento' : 'aguardando_nf';
  return { ...s, ...cadastro(s, r), stage, sealApplied: true };
}

/** O que o painel cadastrou no envio, com o que a placa informa preenchendo o que faltar. */
function cadastro(s: PortfolioAsset, r: PortfolioAsset): Partial<PortfolioAsset> {
  const mine = r.history.filter(h => h.who !== 'Dispositivo' && h.who !== 'Sistema (cerca)' && h.who !== 'Sistema (prazo)');
  return {
    name: r.name, om: r.om, area: r.area, owner: r.owner, criticality: r.criticality, photo: r.photo, supplierId: r.supplierId, quote: r.quote, agreedDays: r.agreedDays,
    problem: r.problem, createdAt: r.createdAt, nfRequestedAt: r.nfRequestedAt, remittance: r.remittance ?? s.remittance, pickupRequestedAt: r.pickupRequestedAt ?? s.pickupRequestedAt,
    departedAt: r.departedAt ?? s.departedAt, arrivedSupplierAt: r.arrivedSupplierAt ?? s.arrivedSupplierAt, dueAt: r.dueAt ?? s.dueAt, returnStartedAt: r.returnStartedAt ?? s.returnStartedAt,
    arrivedPlantAt: r.arrivedPlantAt ?? s.arrivedPlantAt, watchers: r.watchers, history: uniqHistory([...mine, ...s.history]),
  };
}

export function mergeFromBroker(state: PortfolioState, incoming: PortfolioState): PortfolioState {
  const assets = incoming.assets.map(raw => {
    const envio = state.envios?.[raw.id];
    const s = withEnvio(raw, envio);
    const e = state.assets.find(x => x.id === s.id);
    // Encerramento forçado pelo painel ainda não confirmado pela placa. A pendência (forcedCloseAt) pode vir do
    // envio salvo (state.envios, no modo dados reais) ou do estado local anterior; o withEnvio já encerra o ativo
    // a partir do envio, então a confirmação tem de ser checada no status CRU do broker (raw), não em s.stage.
    // Enquanto o status cru ainda mostra o ciclo ativo, o ativo fica encerrado e o selo de pendência permanece.
    const forcedCloseAt = envio?.forcedCloseAt ?? e?.forcedCloseAt;
    if (forcedCloseAt && raw.stage !== 'encerrado' && !raw.closedAt) {
      const history = uniqHistory([...(e?.history ?? []).filter(h => h.who !== 'Dispositivo'), ...s.history]);
      return { ...s, stage: 'encerrado' as const, closedAt: s.closedAt ?? forcedCloseAt, forcedCloseAt, history };
    }
    if (!e) return s;
    // Novo ciclo depois de um ciclo encerrado: recomeça do que o broker informa, sem o que a cerca decidiu antes.
    if (e.stage === 'encerrado' && s.stage !== 'encerrado') return s;
    // Entradas do histórico que o broker não conhece: as da automação da cerca, dos prazos e do sinal do dispositivo.
    const mine = e.history.filter(h => h.who === 'Sistema (cerca)' || h.who === 'Sistema (prazo)' || (h.who === 'Dispositivo' && h.text.includes('sinal do dispositivo')));
    const history = [...mine, ...s.history].sort((x, y) => Date.parse(y.at) - Date.parse(x.at));
    // A cerca só assume o ativo quando existe cerca de fato (estado de cerca com alguma entrada); sem cerca desenhada o
    // estado fica vazio e a etapa continua sendo a do broker.
    // Um pedido de coleta feito no painel também conta como decisão local: sem isso o broker desfazia o "Só avançar" e as simulações.
    const withFence = (!!e.fenceState && Object.keys(e.fenceState).length > 0) || !!e.pickupRequestedAt;
    // O ciclo encerrado e a volta à usina informados pelo broker sempre valem, mesmo depois de a cerca ter mudado a etapa.
    const brokerFinal = s.stage === 'encerrado' || s.stage === 'na_usina';
    // Antes da coleta a cerca ainda não moveu o ativo: a etapa segue a NF que o broker informa (sem NF, "aguardando NF").
    const beforePickup = ['planejamento', 'aguardando_nf', 'aguardando_coleta'].includes(e.stage);
    const auto = withFence && !brokerFinal && !beforePickup
      ? { stage: e.stage, position: e.position, departedAt: e.departedAt ?? s.departedAt, arrivedSupplierAt: e.arrivedSupplierAt, dueAt: e.dueAt ?? s.dueAt, returnStartedAt: e.returnStartedAt, arrivedPlantAt: e.arrivedPlantAt ?? s.arrivedPlantAt }
      : {};
    // O broker não conhece os pedidos feitos no painel (acionar a logística, pedir NF): sem isso, cada leitura apagava o clique.
    // O encerramento forçado pendente já foi tratado no retorno acima; aqui o broker confirmou (ou não havia pendência).
    return { ...s, ...auto, history, fenceState: e.fenceState, geoAlerts: e.geoAlerts, pickupRequestedAt: e.pickupRequestedAt ?? s.pickupRequestedAt, nfRequestedAt: e.nfRequestedAt ?? s.nfRequestedAt };
  });
  return { ...state, now: incoming.now, assets };
}

/**
 * Lacre violado no status do dispositivo: avisa PCM, Logística e Fiscal e registra no histórico do ativo, como o
 * `device_update` faz fora do modo MQTT. Vale quando o lacre passa a violado e também quando o painel abre (ou
 * recarrega) com o lacre já violado, para a central de avisos nunca ficar vazia com o lacre rompido. Um aviso por
 * ativo e persona, sem repetir.
 */
export function sealNotices(before: PortfolioState, after: PortfolioState): PortfolioState {
  const at = new Date().toISOString();
  let notices = after.notices;
  const personas = ['pcm', 'logistica', 'fiscal'] as const;
  const assets = after.assets.map(a => {
    const was = before.assets.find(x => x.id === a.id);
    // Lacre fechado de novo depois de violado: registra no histórico e avisa que voltou ao normal.
    if (was?.seal === 'violado' && a.seal !== 'violado') {
      const text = `${a.name} (${a.id}): lacre íntegro de novo.`;
      notices = [...personas.map(to => ({ id: `NT-lacre-ok-${a.id}-${to}-${Date.parse(at)}`, to, at, assetId: a.id, text, read: false })), ...notices];
      return { ...a, history: [{ at, who: 'Dispositivo', text: 'Lacre íntegro de novo (sinal do dispositivo).', tone: 'success' as const }, ...a.history] };
    }
    if (was?.seal === 'violado' || a.seal !== 'violado') return a;
    const text = `ALTA PRIORIDADE: ${a.name} (${a.id}) está com o lacre violado.`;
    const when = was ? at : (a.lastSignalAt ?? at);
    // Painel aberto com o lacre já violado: um aviso por persona, sem repetir o que ainda não foi lido.
    const fresh = personas
      .filter(to => was || !notices.some(n => n.assetId === a.id && n.to === to && n.text === text && !n.read))
      .map(to => ({ id: `NT-lacre-${a.id}-${to}-${Date.parse(when) || Date.now()}`, to, at: when, assetId: a.id, text, read: false }));
    notices = [...fresh, ...notices];
    return { ...a, history: [{ at: when, who: 'Dispositivo', text: 'Lacre violado (sinal do dispositivo).', tone: 'critical' as const }, ...a.history] };
  });
  return { ...after, assets, notices };
}
