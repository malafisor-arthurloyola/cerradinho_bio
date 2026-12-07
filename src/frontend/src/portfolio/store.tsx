import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState, type ReactNode } from 'react';
import { createPortfolio, PLANT } from './seed';
import { cfopFor, supplierOf } from './logic';
import { isMqttMode } from '@/services/runtime';
import { useSnapshot } from '@/services/useSnapshot';
import { mergeFromBroker, portfolioFromSnapshot, sealNotices } from './mqttPortfolio';
import type { HistoryEntry, Invoice, Notice, Persona, PortfolioAsset, PortfolioState, Supplier } from './types';
import { applyPosition, checkDeadlines } from './geoAutomation';
import { isScenarioAsset, SCENARIO } from './scenario';
import { sendAlarm } from './alarm';
import { isObserver, observePosition } from './observer';
import { useDevicePosition } from './devicePosition';
import type { SealState } from './types';
import { useFences } from './fenceStore';
import type { Fence } from './geofence';
import { deleteAssets, deleteNotices, deleteSuppliers, fetchPortfolio, remoteEnabled, subscribePortfolio, upsertAssets, upsertNotices, upsertSuppliers } from './remote';

type Action =
  | { type: 'create'; asset: PortfolioAsset; requestNf: boolean }
  | { type: 'plan'; id: string; supplierId: string; quote: number; agreedDays: number }
  | { type: 'request_nf'; id: string }
  | { type: 'issue_nf'; id: string; invoice: Invoice }
  | { type: 'pickup'; id: string; informal?: boolean }
  | { type: 'advance'; id: string }
  | { type: 'follow_up'; id: string; note: string }
  | { type: 'return_nf'; id: string; invoice: Invoice }
  | { type: 'share'; id: string; names: string[] }
  | { type: 'add_supplier'; supplier: Supplier }
  | { type: 'read_notices'; to: Persona }
  | { type: 'reset' }
  | { type: 'position'; id: string; lat: number; lng: number; fences: Fence[]; source?: 'simulador' | 'dispositivo'; at?: string | null } // leitura de posição: roda as cercas
  | { type: 'observe_position'; id: string; lat: number; lng: number; at?: string | null } // modo observador: só o ponto, sem cercas
  | { type: 'alarms_done'; ids: string[] }
  | { type: 'mqtt_sync'; state: PortfolioState } // modo MQTT: ativos do broker, preservando o que a automação da cerca decidiu
  | { type: 'device_update'; id: string; seal?: SealState; battery?: number | null; lastSignalAt?: string | null } // lacre, bateria e sinal do dispositivo ligado
  | { type: 'scenario_add'; supplier: Supplier; assets: PortfolioAsset[] }
  | { type: 'scenario_clear' }
  | { type: 'simulate_repair'; id: string; step: 'iniciar' | 'andamento' | 'concluir' | 'dias'; days?: number }
  | { type: 'remote_load'; assets: PortfolioAsset[]; notices: Notice[]; suppliers?: Supplier[] }
  | { type: 'remote_suppliers'; suppliers: Supplier[] }
  | { type: 'remote_supplier'; supplier: Supplier }
  | { type: 'remote_supplier_delete'; id: string } // carga inicial do banco compartilhado
  | { type: 'remote_asset'; asset: PortfolioAsset } // mudança vinda de outro computador
  | { type: 'remote_asset_delete'; id: string }
  | { type: 'remote_notice'; notice: Notice }
  | { type: 'remote_notice_delete'; id: string };

const KEY = 'guaratracking.portfolio.v1';
const nowIso = () => new Date().toISOString();

function log(a: PortfolioAsset, who: string, text: string, tone?: HistoryEntry['tone']): PortfolioAsset {
  return { ...a, history: [{ at: nowIso(), who, text, tone }, ...a.history] };
}

function notice(state: PortfolioState, to: Persona, a: PortfolioAsset, text: string): PortfolioState {
  return { ...state, notices: [{ id: `NT-${Date.now()}-${state.notices.length}`, to, at: nowIso(), assetId: a.id, text, read: false }, ...state.notices] };
}

function reducer(state: PortfolioState, action: Action): PortfolioState {
  if (action.type === 'reset') return createPortfolio();
  if (action.type === 'scenario_add')
    return { ...state, suppliers: state.suppliers.some(x => x.id === action.supplier.id) ? state.suppliers.map(x => (x.id === action.supplier.id ? action.supplier : x)) : [...state.suppliers, action.supplier], assets: [...action.assets, ...state.assets.filter(a => !action.assets.some(n => n.id === a.id))], notices: state.notices.filter(n => !isScenarioAsset(n.assetId)) };
  if (action.type === 'scenario_clear')
    return { ...state, assets: state.assets.filter(a => !isScenarioAsset(a.id)), suppliers: state.suppliers.filter(x => x.id !== SCENARIO.supplierId), notices: state.notices.filter(n => !isScenarioAsset(n.assetId)), alarms: (state.alarms ?? []).filter(x => !isScenarioAsset(x.assetId)) };
  if (action.type === 'mqtt_sync') return sealNotices(state, mergeFromBroker(state, action.state));
  if (action.type === 'alarms_done') return { ...state, alarms: (state.alarms ?? []).filter(x => !action.ids.includes(x.id)) };
  if (action.type === 'remote_load') return { ...state, assets: action.assets, notices: action.notices, ...(action.suppliers ? { suppliers: action.suppliers } : {}) };
  if (action.type === 'remote_suppliers') return { ...state, suppliers: action.suppliers };
  if (action.type === 'remote_supplier')
    return { ...state, suppliers: state.suppliers.some(x => x.id === action.supplier.id) ? state.suppliers.map(x => (x.id === action.supplier.id ? action.supplier : x)) : [...state.suppliers, action.supplier] };
  if (action.type === 'remote_supplier_delete') return { ...state, suppliers: state.suppliers.filter(x => x.id !== action.id) };
  if (action.type === 'remote_asset')
    return { ...state, assets: state.assets.some(a => a.id === action.asset.id) ? state.assets.map(a => (a.id === action.asset.id ? action.asset : a)) : [action.asset, ...state.assets] };
  if (action.type === 'remote_asset_delete') return { ...state, assets: state.assets.filter(a => a.id !== action.id) };
  if (action.type === 'remote_notice')
    return { ...state, notices: state.notices.some(n => n.id === action.notice.id) ? state.notices.map(n => (n.id === action.notice.id ? action.notice : n)) : [action.notice, ...state.notices] };
  if (action.type === 'remote_notice_delete') return { ...state, notices: state.notices.filter(n => n.id !== action.id) };
  if (action.type === 'add_supplier') return { ...state, suppliers: [...state.suppliers, action.supplier] };
  if (action.type === 'read_notices') return { ...state, notices: state.notices.map(n => (n.to === action.to ? { ...n, read: true } : n)) };
  if (action.type === 'create') {
    let next: PortfolioState = {
      ...state,
      assets: [action.asset, ...state.assets],
      freeTags: state.freeTags.filter(t => t !== action.asset.tag),
    };
    if (action.requestNf) next = notice(next, 'fiscal', action.asset, `PCM pediu a NF de remessa de ${action.asset.name} (${action.asset.id}).`);
    return next;
  }
  const current = state.assets.find(a => a.id === action.id);
  if (!current) return state;
  const supplier = supplierOf(current, state.suppliers);
  let a = current;
  let next = state;
  const now = nowIso();
  switch (action.type) {
    case 'plan':
      a = log({ ...a, supplierId: action.supplierId, quote: action.quote, agreedDays: action.agreedDays }, 'Geraldo (PCM)', 'Oficina, valor e prazo combinados registrados.');
      break;
    case 'request_nf':
      a = log({ ...a, stage: 'aguardando_nf', nfRequestedAt: now }, 'Geraldo (PCM)', 'NF de remessa solicitada ao Fiscal.');
      next = notice(next, 'fiscal', a, `PCM pediu a NF de remessa de ${a.name} (${a.id}).`);
      break;
    case 'issue_nf':
      a = log({ ...a, stage: 'aguardando_coleta', remittance: action.invoice }, 'Clarice (Fiscal)', `NF de remessa ${action.invoice.number} vinculada ao ativo (CFOP ${action.invoice.cfop}).`, 'success');
      next = notice(next, 'pcm', a, `NF de remessa de ${a.name} (${a.id}) emitida. Pode acionar a logística.`);
      break;
    case 'pickup':
      if (action.informal) {
        // Contato informal: o PCM combinou por fora e só avança a etapa, sem aviso à Logística.
        // Já vai direto para "Indo para a oficina" (a mudança precisa ser visível) e a data de saída passa a correr.
        a = log({ ...a, stage: 'ida', pickupRequestedAt: now, departedAt: a.departedAt ?? now, lastSignalAt: a.lastSignalAt ?? now }, 'Geraldo (PCM)', 'Coleta combinada por contato informal (sem aviso à Logística pelo painel). Indo para a oficina.');
        break;
      }
      a = log({ ...a, pickupRequestedAt: now }, 'Geraldo (PCM)', 'Logística acionada para a coleta.');
      next = notice(next, 'logistica', a, `Coleta de ${a.name} (${a.id}) para ${supplier?.city ?? 'a oficina'}.`);
      break;
    case 'advance': {
      // Simula o que a TAG e a logística informariam em campo.
      if (a.stage === 'aguardando_coleta')
        a = log({ ...a, stage: 'ida', departedAt: now, pickupRequestedAt: a.pickupRequestedAt ?? now, position: { lat: PLANT.lat, lng: PLANT.lng, label: 'Saindo da usina', at: now }, lastSignalAt: now }, 'Logística', 'Coletado pela transportadora. Prazo correndo.');
      else if (a.stage === 'ida')
        a = log({ ...a, stage: 'oficina', arrivedSupplierAt: now, dueAt: new Date(Date.now() + (a.agreedDays ?? 30) * 86400000).toISOString(), position: supplier ? { lat: supplier.lat, lng: supplier.lng, label: `${supplier.city}/${supplier.uf}`, at: now } : a.position, lastSignalAt: now }, 'Sistema', `Chegada registrada em ${supplier?.city ?? 'oficina'}.`);
      else if (a.stage === 'oficina') a = log({ ...a, stage: 'retorno', returnStartedAt: now, lastSignalAt: now }, 'Sistema', 'Saiu da oficina a caminho da usina.');
      else if (a.stage === 'retorno') {
        a = log({ ...a, stage: 'na_usina', arrivedPlantAt: now, position: { lat: PLANT.lat, lng: PLANT.lng, label: PLANT.label, at: now }, lastSignalAt: now }, 'Sistema', 'Chegou na usina. Aguardando NF de retorno.', 'warning');
        next = notice(next, 'fiscal', a, `${a.name} (${a.id}) chegou na usina sem NF de retorno.`);
      }
      break;
    }
    case 'observe_position':
      a = observePosition(a, { lat: action.lat, lng: action.lng }, now, 'Posição do dispositivo', action.at ?? null);
      break;
    case 'position': {
      if (isObserver) break; // o observador não roda o motor de cercas
      const r = applyPosition(a, { lat: action.lat, lng: action.lng }, action.fences, state.suppliers, now, action.source === 'simulador' ? 'Posição simulada' : 'Posição do dispositivo', action.source === 'dispositivo' ? action.at ?? null : undefined);
      a = r.asset;
      for (const n of r.notices) next = notice(next, n.to, a, n.text);
      if (r.alarms.length) {
        const reqs = r.alarms.map((reason, i) => ({ id: `AL-${Date.now().toString(36)}${i}`, assetId: a.id, reason, seconds: 10, at: now }));
        next = { ...next, alarms: [...(next.alarms ?? []), ...reqs] };
      }
      break;
    }
    case 'simulate_repair': {
      if (!isScenarioAsset(a.id) || a.stage !== 'oficina') break; // só nos ativos de teste, e na oficina
      const label = { iniciar: 'Reparo iniciado (simulado).', andamento: 'Reparo em andamento (simulado).', concluir: 'Reparo concluído (simulado). Pronto para ser retirado da oficina.' };
      if (action.step === 'dias') {
        const shift = (v: string | null) => (v ? new Date(Date.parse(v) - (action.days ?? 1) * 86400000).toISOString() : v);
        a = { ...a, nfRequestedAt: shift(a.nfRequestedAt), pickupRequestedAt: shift(a.pickupRequestedAt), departedAt: shift(a.departedAt), arrivedSupplierAt: shift(a.arrivedSupplierAt), dueAt: shift(a.dueAt), remittance: a.remittance ? { ...a.remittance, issuedAt: shift(a.remittance.issuedAt) as string } : null };
        a = log(a, 'Simulação', `Tempo avançado em ${action.days ?? 1} dia(s) (simulado): os prazos passam a contar com esse tempo.`, 'info');
        const d = checkDeadlines(a, state.suppliers, now);
        a = d.asset;
        for (const n of d.notices) next = notice(next, n.to, a, n.text);
      } else {
        a = log({ ...a, repairSim: action.step === 'iniciar' ? 'iniciado' : action.step === 'andamento' ? 'andamento' : 'concluido' }, 'Simulação', label[action.step], action.step === 'concluir' ? 'success' : 'info');
        if (action.step === 'concluir') next = notice(next, 'logistica', a, `${a.name} (${a.id}): reparo concluído (simulado). Pode retirar na oficina.`);
      }
      break;
    }
    case 'device_update': {
      const was = a.seal;
      a = { ...a, ...(action.battery !== undefined ? { battery: action.battery } : {}), ...(action.lastSignalAt !== undefined ? { lastSignalAt: action.lastSignalAt } : {}) };
      if (action.seal && action.seal !== was && isObserver) a = { ...a, seal: action.seal }; // o aviso de lacre é do painel motor
      else if (action.seal && action.seal !== was) {
        if (action.seal === 'violado') {
          a = log({ ...a, seal: 'violado' }, 'Dispositivo', 'Lacre violado (sinal do dispositivo).', 'critical');
          for (const to of ['pcm', 'logistica', 'fiscal'] as const) next = notice(next, to, a, `ALTA PRIORIDADE: ${a.name} (${a.id}) está com o lacre violado.`);
        } else if (was === 'violado') {
          a = log({ ...a, seal: action.seal }, 'Dispositivo', 'Lacre íntegro de novo (sinal do dispositivo).', 'success');
        } else a = { ...a, seal: action.seal };
      }
      break;
    }
    case 'share':
      a = log({ ...a, watchers: Array.from(new Set([...(a.watchers ?? []), ...action.names])) }, 'Geraldo (PCM)', `Acompanhamento compartilhado com ${action.names.join(', ')}.`);
      break;
    case 'follow_up':
      a = log({ ...a, lastFollowUpAt: now }, 'Geraldo (PCM)', action.note || 'Oficina cobrada sobre o prazo.');
      break;
    case 'return_nf': {
      const freed = a.tag;
      a = log({ ...a, stage: 'encerrado', returnInvoice: action.invoice, closedAt: now, tag: null, seal: 'sem_lacre', battery: null, lastSignalAt: null }, 'Clarice (Fiscal)', `NF de retorno ${action.invoice.number} lançada. Ciclo encerrado${freed ? ` e ${freed} liberada` : ''}.`, 'success');
      next = { ...notice(next, 'pcm', a, `${a.name} (${a.id}) encerrado pelo Fiscal.`), freeTags: freed ? [freed, ...next.freeTags] : next.freeTags };
      break;
    }
  }
  return { ...next, now, assets: next.assets.map(x => (x.id === a.id ? a : x)) };
}

function load(): PortfolioState {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PortfolioState;
      return { ...parsed, now: nowIso() };
    }
  } catch {
    /* sem armazenamento: começa do zero */
  }
  return createPortfolio();
}

type Ctx = {
  state: PortfolioState;
  fences: Fence[];
  setFences: (f: Fence[]) => void;
  fenceError: string;
  sync: 'local' | 'conectando' | 'online' | 'offline'; // local = sem banco configurado
  dispatch: (a: Action) => void;
  persona: Persona;
  setPersona: (p: Persona) => void;
};
const PortfolioContext = createContext<Ctx | null>(null);

// No modo MQTT a carteira vem do broker (só leitura para o cadastro), mas a automação da cerca e o `alarme` seguem valendo.
const MQTT_ACTIONS = new Set<Action['type']>(['position', 'observe_position', 'device_update', 'alarms_done', 'mqtt_sync', 'read_notices']);

export function PortfolioProvider({ children }: { children: ReactNode }) {
  const [state, localDispatch] = useReducer(reducer, undefined, () => (isMqttMode ? portfolioFromSnapshot(undefined) : load()));
  // No modo MQTT a carteira é o status do dispositivo; a base fictícia fica só no modo demonstração. O estado local é
  // sincronizado com o snapshot do broker, em vez de ser trocado por ele, para não perder o que a cerca decidiu.
  const snapshot = useSnapshot();
  useEffect(() => {
    if (!isMqttMode) return;
    const all = portfolioFromSnapshot(snapshot.data);
    // VITE_MQTT_SOMENTE_DISPOSITIVO=1: só o dispositivo do .env.local (VITE_MQTT_DEVICE_ID) aparece como ativo.
    const only = import.meta.env.VITE_MQTT_SOMENTE_DISPOSITIVO === '1' ? (import.meta.env.VITE_MQTT_DEVICE_ID as string | undefined) : undefined;
    localDispatch({ type: 'mqtt_sync', state: only ? { ...all, assets: all.assets.filter(a => a.tag === only) } : all });
  }, [snapshot.data]);
  const dispatch = useCallback((a: Action) => { if (!isMqttMode || MQTT_ACTIONS.has(a.type)) localDispatch(a); }, []);
  const [persona, setPersonaState] = useState<Persona>(() => {
    try {
      const p = localStorage.getItem(`${KEY}.persona`);
      return p === 'fiscal' || p === 'logistica' ? p : 'pcm';
    } catch {
      return 'pcm';
    }
  });
  const { fences, setFences, error: fenceError } = useFences();
  // No modo MQTT a carteira vem do broker: não sincroniza ativos, avisos e oficinas com o Supabase (as cercas seguem no banco).
  const syncEnabled = remoteEnabled && !isMqttMode;
  // O observador lê o banco (carga inicial e Realtime), mas nunca grava: quem grava etapa, posição e avisos é o painel motor.
  const writeEnabled = syncEnabled && !isObserver;
  const [sync, setSync] = useState<Ctx['sync']>(syncEnabled ? 'conectando' : 'local');
  // O que o banco já conhece: id -> objeto. Só o que mudou de referência é gravado.
  const known = useRef<{ assets: Map<string, PortfolioAsset>; notices: Map<string, Notice>; suppliers: Map<string, Supplier>; ready: boolean; wrote: Map<string, number> }>({
    assets: new Map(), notices: new Map(), suppliers: new Map(), ready: false, wrote: new Map(),
  });
  const latest = useRef(state);
  latest.current = state;

  // Carga inicial: se o banco está vazio, semeia com a carteira local; senão, o banco manda.
  useEffect(() => {
    if (!syncEnabled) return;
    let alive = true;
    const k = known.current;
    const fail = (e: unknown) => {
      console.warn('[carteira] banco indisponível, seguindo com o cache local', e);
      if (alive) setSync('offline');
    };
    fetchPortfolio()
      .then(async remote => {
        if (!alive) return;
        if (isObserver) {
          remote.assets.forEach(a => k.assets.set(a.id, a));
          remote.notices.forEach(n => k.notices.set(n.id, n));
          dispatch({ type: 'remote_load', assets: remote.assets, notices: remote.notices, ...(remote.suppliers ? { suppliers: remote.suppliers } : {}) });
          k.ready = true;
          setSync('online');
          return;
        }
        if (remote.assets.length === 0) {
          const cur = latest.current;
          await upsertAssets(cur.assets);
          await upsertNotices(cur.notices);
          cur.assets.forEach(a => k.assets.set(a.id, a));
          cur.notices.forEach(n => k.notices.set(n.id, n));
        } else {
          // O banco manda, mas o que só existe aqui (ativo ou aviso criado offline) não se perde: sobe e continua na lista.
          // Os ativos do cenário de teste (AT-TESTE) não voltam do cache local.
          const cur = latest.current;
          const localAssets = cur.assets.filter(a => !isScenarioAsset(a.id) && !remote.assets.some(r => r.id === a.id));
          const localNotices = cur.notices.filter(n => !isScenarioAsset(n.assetId) && !remote.notices.some(r => r.id === n.id));
          await upsertAssets(localAssets);
          await upsertNotices(localNotices);
          const assets = [...remote.assets, ...localAssets];
          const notices = [...remote.notices, ...localNotices];
          assets.forEach(a => k.assets.set(a.id, a));
          notices.forEach(n => k.notices.set(n.id, n));
          dispatch({ type: 'remote_load', assets, notices });
        }
        // Oficinas: o banco manda, e as que só existem aqui (cadastradas offline ou do seed) sobem.
        if (remote.suppliers) {
          const cur = latest.current.suppliers;
          const merged = [...remote.suppliers, ...cur.filter(c => !remote.suppliers!.some(r => r.id === c.id))];
          merged.forEach(x => k.suppliers.set(x.id, x));
          await upsertSuppliers(merged.filter(x => !remote.suppliers!.some(r => r.id === x.id)));
          if (merged.length !== cur.length || remote.suppliers.length) dispatch({ type: 'remote_suppliers', suppliers: merged });
        }
        k.ready = true;
        setSync('online');
      })
      .catch(fail);
    const stop = subscribePortfolio(e => {
      const recent = (id: string) => Date.now() - (k.wrote.get(id) ?? 0) < 1500; // eco da nossa própria gravação
      if (e.table === 'oficinas') {
        if (e.type === 'delete') {
          k.suppliers.delete(e.id);
          dispatch({ type: 'remote_supplier_delete', id: e.id });
        } else if (!recent(e.supplier.id)) {
          k.suppliers.set(e.supplier.id, e.supplier);
          dispatch({ type: 'remote_supplier', supplier: e.supplier });
        }
        return;
      }
      if (e.table === 'ativos') {
        if (e.type === 'delete') {
          k.assets.delete(e.id);
          dispatch({ type: 'remote_asset_delete', id: e.id });
        } else if (!recent(e.asset.id)) {
          k.assets.set(e.asset.id, e.asset);
          dispatch({ type: 'remote_asset', asset: e.asset });
        }
      } else if (e.type === 'delete') {
        k.notices.delete(e.id);
        dispatch({ type: 'remote_notice_delete', id: e.id });
      } else if (!recent(e.notice.id)) {
        k.notices.set(e.notice.id, e.notice);
        dispatch({ type: 'remote_notice', notice: e.notice });
      }
    });
    return () => {
      alive = false;
      stop();
    };
  }, []);

  // Grava no banco só o que mudou desde a última sincronização.
  useEffect(() => {
    const k = known.current;
    if (!writeEnabled || !k.ready) return;
    const changedA = state.assets.filter(a => k.assets.get(a.id) !== a);
    const changedN = state.notices.filter(n => k.notices.get(n.id) !== n);
    const ids = new Set(state.assets.map(a => a.id));
    const nIds = new Set(state.notices.map(n => n.id));
    const goneA = [...k.assets.keys()].filter(id => !ids.has(id));
    const goneN = [...k.notices.keys()].filter(id => !nIds.has(id));
    const changedS = state.suppliers.filter(x => k.suppliers.get(x.id) !== x);
    const sIds = new Set(state.suppliers.map(x => x.id));
    const goneS = [...k.suppliers.keys()].filter(id => !sIds.has(id));
    if (!changedA.length && !changedN.length && !goneA.length && !goneN.length && !changedS.length && !goneS.length) return;
    const stamp = Date.now();
    changedA.forEach(a => { k.assets.set(a.id, a); k.wrote.set(a.id, stamp); });
    changedN.forEach(n => { k.notices.set(n.id, n); k.wrote.set(n.id, stamp); });
    goneA.forEach(id => k.assets.delete(id));
    goneN.forEach(id => k.notices.delete(id));
    changedS.forEach(x => { k.suppliers.set(x.id, x); k.wrote.set(x.id, stamp); });
    goneS.forEach(id => k.suppliers.delete(id));
    Promise.all([upsertAssets(changedA), upsertNotices(changedN), deleteAssets(goneA), deleteNotices(goneN), upsertSuppliers(changedS), deleteSuppliers(goneS)]).then(
      () => setSync('online'),
      e => {
        console.warn('[carteira] não gravou no banco', e);
        setSync('offline');
      },
    );
  }, [state.assets, state.notices, state.suppliers]);

  useDevicePosition(state.assets, fences, dispatch);

  // Pedidos de alarme gerados pelas cercas: publica no cmd (se houver MQTT) e tira da fila.
  useEffect(() => {
    const list = state.alarms ?? [];
    if (!list.length || isObserver) return;
    const ids = list.map(x => x.id);
    dispatch({ type: 'alarms_done', ids });
    list.forEach(req => void sendAlarm(req));
  }, [state.alarms]);

  useEffect(() => {
    if (isMqttMode) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* ignora */
    }
  }, [state]);
  const value = useMemo(
    () => ({
      state,
      fences,
      setFences,
      fenceError,
      sync,
      dispatch,
      persona,
      setPersona: (p: Persona) => {
        setPersonaState(p);
        try {
          localStorage.setItem(`${KEY}.persona`, p);
        } catch {
          /* ignora */
        }
      },
    }),
    [state, dispatch, persona, sync, fences, fenceError, setFences],
  );
  return <PortfolioContext.Provider value={value}>{children}</PortfolioContext.Provider>;
}

export function usePortfolio() {
  const ctx = useContext(PortfolioContext);
  if (!ctx) throw new Error('PortfolioProvider ausente');
  return ctx;
}

export function makeInvoice(kind: 'remessa' | 'retorno', a: PortfolioAsset, state: PortfolioState, number: string, value: number, extra: Partial<Invoice> = {}): Invoice {
  return { number, series: '1', issuedAt: nowIso(), cfop: cfopFor(kind, supplierOf(a, state.suppliers)), value, ...extra };
}
