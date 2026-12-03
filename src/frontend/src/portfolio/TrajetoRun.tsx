import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import maplibregl from 'maplibre-gl';
import { usePortfolio } from './store';
import { buildScenario, isScenarioAsset, SCENARIO, scenarioFence } from './scenario';
import { centerOf, signedDistanceM, zoneOf } from './geofence';
import type { Fence } from './geofence';
import { buildRoute, pointAt, sliceTo } from './simRoute';
import type { Route } from './simRoute';
import type { LatLng } from './geofence';
import { setLinkedAsset } from './devicePosition';
import type { HistoryEntry } from './types';

export type Trajeto = { id: string; name: string; waypoints: LatLng[]; snap: boolean; path: LatLng[] };
export type TimelineItem = { key: string; assetId: string; label: string; text: string; tone: HistoryEntry['tone']; alarm: boolean; pct: number; point: LatLng; time: string };
export type Mode = 'com' | 'sem' | 'ambos';
export type RunState = { running: boolean; paused: boolean; pct: number; trajetoName: string; mode: Mode; destino: { fence: string; supplier: string } | null; leg: 'ida' | 'volta' };

const KEY = 'guaratracking.trajetos.v1';
const STEP_M = 25; // uma leitura a cada 25 m, para dar 3 leituras seguidas mesmo numa cerca pequena
const BASE_MS = 20000; // duração do trajeto inteiro em 1x
export const WITH = SCENARIO.withNfId;
export const WITHOUT = SCENARIO.noNfId;
export const LABEL: Record<string, string> = { [WITH]: 'Com NF', [WITHOUT]: 'Sem NF' };
const TRUCK = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/></svg>';
/** Cerca de oficina (ligada a uma oficina) em que o trajeto termina, se houver. */
export function destinationOf(path: LatLng[], fences: Fence[]): Fence | null {
  const end = path[path.length - 1];
  return end ? fences.find(f => f.kind === 'oficina' && f.supplierId && zoneOf(end, f.shape) !== 'fora') ?? null : null;
}
/** Cerca muito pequena (menos de 10 m do centro à borda): o GNSS não tem precisão para confirmar a entrada. */
export const fenceTooSmall = (f: Fence) => signedDistanceM(centerOf(f.shape), f.shape) < 10;
export const ll = (p: LatLng): [number, number] => [p.lng, p.lat];
const load = (): Trajeto[] => { try { const v = JSON.parse(localStorage.getItem(KEY) ?? '[]'); return Array.isArray(v) ? v : []; } catch { return []; } };
const persist = (l: Trajeto[]) => { try { localStorage.setItem(KEY, JSON.stringify(l)); } catch { /* sem armazenamento */ } };

type Ctx = {
  list: Trajeto[];
  selId: string;
  setSelId: (id: string) => void;
  addTrajeto: (t: Trajeto) => void;
  removeTrajeto: (id: string) => void;
  run: RunState;
  speed: number;
  setSpeed: (n: number) => void;
  timeline: TimelineItem[];
  alarmUntil: number;
  play: (t: Trajeto, mode: Mode) => void;
  playReturn: () => void; // volta pelo mesmo caminho, sem reiniciar os ativos de teste
  canReturn: boolean;
  auto: boolean;
  setAuto: (v: boolean) => void;
  pauseS: number;
  setPauseS: (n: number) => void;
  returnIn: number | null; // segundos até a volta automática
  pause: () => void;
  stop: () => void;
  restart: () => void;
  attachMap: (m: maplibregl.Map | null) => void;
};
const TrajetoContext = createContext<Ctx | null>(null);
export const useTrajeto = () => {
  const c = useContext(TrajetoContext);
  if (!c) throw new Error('TrajetoProvider ausente');
  return c;
};

/**
 * Motor do teste de trajeto. Fica acima das telas (dentro do PortfolioProvider) para a execução continuar, pausada
 * ou não, quando o Arthur abre a ficha do ativo e volta ao mapa: o ponto onde parou é mantido.
 */
export function TrajetoProvider({ children }: { children: ReactNode }) {
  const { state, fences, setFences, dispatch } = usePortfolio();
  const [list, setList] = useState<Trajeto[]>(load);
  const [selId, setSelId] = useState<string>(() => load()[0]?.id ?? '');
  const [speed, setSpeedState] = useState(2);
  const [run, setRun] = useState<RunState>({ running: false, paused: false, pct: 0, trajetoName: '', mode: 'ambos', destino: null, leg: 'ida' });
  const [last, setLast] = useState<{ trajeto: Trajeto; mode: Mode } | null>(null);
  const [auto, setAutoState] = useState(false);
  const [pauseS, setPauseS] = useState(3);
  const [returnIn, setReturnIn] = useState<number | null>(null);
  const lastRef = useRef(last);
  lastRef.current = last;
  const autoRef = useRef({ auto, pauseS });
  autoRef.current = { auto, pauseS };
  const autoTimer = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  const returnRef = useRef<() => void>(() => undefined);
  const setAuto = (v: boolean) => { setAutoState(v); autoRef.current.auto = v; if (!v) cancelAuto(); };
  const cancelAuto = () => { clearInterval(autoTimer.current); autoTimer.current = undefined; setReturnIn(null); };
  const [timeline, setTimeline] = useState<TimelineItem[]>([]);
  const [alarmUntil, setAlarmUntil] = useState(0);

  const live = useRef({ fences, speed, setFences, dispatch });
  live.current = { fences, speed, setFences, dispatch };
  const eng = useRef({ elapsed: 0, last: 0, sent: 0, paused: false, stop: true, pct: 0, d: 0, leg: 'ida' as 'ida' | 'volta', ids: [] as string[], route: null as Route | null });
  const mapRef = useRef<maplibregl.Map | null>(null);
  const trucks = useRef<Map<string, maplibregl.Marker>>(new Map());
  const raf = useRef(0);
  const seen = useRef<Map<string, number>>(new Map());
  const assetsRef = useRef(state.assets);
  assetsRef.current = state.assets;

  const addTrajeto = (t: Trajeto) => { const next = [...list, t]; setList(next); persist(next); setSelId(t.id); };
  const removeTrajeto = (id: string) => { const next = list.filter(t => t.id !== id); setList(next); persist(next); if (selId === id) setSelId(next[0]?.id ?? ''); };
  const setSpeed = (n: number) => { setSpeedState(n); live.current.speed = n; };

  const clearTrucks = () => { trucks.current.forEach(m => m.remove()); trucks.current.clear(); };
  const placeTrucks = () => {
    const map = mapRef.current, e = eng.current;
    if (!map || !e.route || e.stop) return;
    const p = pointAt(e.route, e.d);
    e.ids.forEach(id => {
      let m = trucks.current.get(id);
      if (!m) {
        const el = document.createElement('div');
        el.className = `sim-truck ${id === WITH ? 'com-nf' : 'sem-nf'}`;
        el.title = LABEL[id];
        el.innerHTML = TRUCK;
        m = new maplibregl.Marker({ element: el }).setLngLat(ll(p)).addTo(map);
        trucks.current.set(id, m);
      }
      m.setLngLat(ll(p));
    });
  };
  const attachMap = useCallback((m: maplibregl.Map | null) => {
    if (mapRef.current && mapRef.current !== m) clearTrucks(); // o mapa antigo foi embora com a tela
    mapRef.current = m;
    if (m) placeTrucks();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const send = (id: string, p: LatLng) => live.current.dispatch({ type: 'position', id, lat: p.lat, lng: p.lng, fences: live.current.fences, source: 'simulador' });
  const resetScenario = (supplierId?: string) => {
    const plan = buildScenario(new Date().toISOString(), live.current.fences, supplierId);
    live.current.dispatch({ type: 'scenario_add', supplier: plan.supplier, assets: plan.assets });
    live.current.setFences([...live.current.fences.filter(f => !scenarioFence(f.id)), ...plan.fences]);
  };

  const tick = (t: number) => {
    const c = eng.current;
    if (c.stop || !c.route) return;
    if (!c.last) c.last = t;
    const dt = t - c.last;
    c.last = t;
    if (!c.paused) c.elapsed += dt * live.current.speed;
    const frac = Math.min(1, c.elapsed / BASE_MS);
    const d = frac * c.route.total;
    c.d = d;
    c.pct = Math.round(frac * 100);
    placeTrucks();
    while ((c.sent + 1) * STEP_M <= d) { c.sent++; const q = pointAt(c.route, c.sent * STEP_M); c.ids.forEach(id => send(id, q)); }
    setRun(r => (r.pct === c.pct && r.paused === c.paused ? r : { ...r, pct: c.pct, paused: c.paused }));
    if (frac >= 1) {
      const e = c.route.points[c.route.points.length - 1];
      c.ids.forEach(id => { for (let i = 0; i < 3; i++) send(id, e); }); // 3 leituras seguidas no destino
      c.stop = true;
      setRun(r => ({ ...r, running: false, paused: false }));
      // Ida e volta automática: espera a pausa configurada e volta sozinho.
      if (c.leg === 'ida' && autoRef.current.auto) {
        let left = autoRef.current.pauseS;
        setReturnIn(left);
        clearInterval(autoTimer.current);
        autoTimer.current = setInterval(() => {
          left -= 1;
          if (left <= 0) { cancelAuto(); returnRef.current(); } else setReturnIn(left);
        }, 1000);
      }
      return;
    }
    raf.current = requestAnimationFrame(tick);
  };

  const play = (tr: Trajeto, mode: Mode, volta = false) => {
    if (tr.path.length < 2) return;
    cancelAnimationFrame(raf.current);
    cancelAuto();
    clearTrucks();
    const ids = mode === 'com' ? [WITH] : mode === 'sem' ? [WITHOUT] : [WITH, WITHOUT];
    if (!volta) {
      setTimeline([]);
      setAlarmUntil(0);
    }
    // Destino: a cerca de oficina em que o trajeto termina. Os ativos de teste passam a ter essa oficina como fornecedor,
    // para entrar nela mudar a etapa (uma oficina de outro fornecedor seria desvio de rota, sem mudar a etapa).
    const destFence = destinationOf(tr.path, live.current.fences);
    if (!volta) resetScenario(destFence?.supplierId); // a ida começa sempre do estado inicial; a volta continua de onde os ativos estão
    setLinkedAsset(WITH);
    // Para a entrada contar, o ponto final precisa ficar a mais de 20 m da borda (zona "dentro"); senão o trajeto
    // segue até o centro da cerca de destino.
    let pathPts = tr.path;
    const last = pathPts[pathPts.length - 1];
    if (!volta && destFence && zoneOf(last, destFence.shape) !== 'dentro') pathPts = [...pathPts, centerOf(destFence.shape)];
    const route = buildRoute(pathPts, tr.snap ? 'ruas' : 'reta');
    eng.current = { elapsed: 0, last: 0, sent: 0, paused: false, stop: false, pct: 0, d: 0, leg: volta ? 'volta' : 'ida', ids, route };
    // cada ativo de teste nasce com 1 linha de histórico; na volta vale o que já existe
    seen.current = new Map(ids.map(id => [id, volta ? assetsRef.current.find(a => a.id === id)?.history.length ?? 1 : 1]));
    const map = mapRef.current;
    if (map) {
      const b = new maplibregl.LngLatBounds();
      route.points.forEach(p => b.extend(ll(p)));
      map.fitBounds(b, { padding: 80, maxZoom: 17, duration: 700 });
    }
    placeTrucks();
    // leituras de partida (3) para cada ativo: fixam o lado inicial
    window.setTimeout(() => ids.forEach(id => { for (let i = 0; i < 3; i++) send(id, route.points[0]); }), 50);
    setRun({ running: true, paused: false, pct: 0, trajetoName: tr.name, mode, leg: volta ? 'volta' : 'ida', destino: !volta && destFence ? { fence: destFence.name, supplier: destFence.supplierId! } : null });
    if (!volta) setLast({ trajeto: { ...tr, path: pathPts }, mode }); // guarda o caminho real (com o trecho até o centro) para a volta
    raf.current = requestAnimationFrame(tick);
  };
  const playReturn = () => {
    const base = lastRef.current;
    if (!base) return;
    const c = eng.current;
    let path = [...base.trajeto.path].reverse();
    // Pausado no meio da ida: dá meia-volta no ponto onde está e volta só pelo trecho já percorrido.
    if (!c.stop && c.paused && c.route && c.leg === 'ida') path = [...sliceTo(c.route, c.d).points].reverse();
    if (path.length < 2) return;
    // Reparo: quem ainda está na oficina sem reparo concluído conclui o reparo (simulado) antes de voltar.
    for (const id of c.ids.length ? c.ids : [WITH, WITHOUT]) {
      const a = assetsRef.current.find(x => x.id === id);
      if (a && a.stage === 'oficina' && a.repairSim !== 'concluido') live.current.dispatch({ type: 'simulate_repair', id, step: 'concluir' });
    }
    play({ ...base.trajeto, name: `${base.trajeto.name} (volta)`, path, waypoints: [...base.trajeto.waypoints].reverse() }, base.mode, true);
  };
  returnRef.current = playReturn;
  const pause = () => {
    const c = eng.current;
    if (c.stop) return;
    c.paused = !c.paused;
    c.last = 0;
    setRun(r => ({ ...r, paused: c.paused }));
  };
  const stop = () => {
    cancelAuto();
    eng.current.stop = true;
    cancelAnimationFrame(raf.current);
    clearTrucks();
    setRun(r => ({ ...r, running: false, paused: false }));
  };
  const restart = () => {
    cancelAuto();
    stop();
    setRun({ running: false, paused: false, pct: 0, trajetoName: '', mode: 'ambos', destino: null, leg: 'ida' });
    setLast(null);
    setTimeline([]);
    setAlarmUntil(0);
    resetScenario();
  };
  useEffect(() => () => { eng.current.stop = true; cancelAnimationFrame(raf.current); clearTrucks(); }, []);

  // Linha do tempo: cada linha nova de histórico de um ativo de teste vira um evento com ponto no trajeto.
  useEffect(() => {
    const c = eng.current;
    if (!c.route || !c.ids.length) return;
    const fresh: TimelineItem[] = [];
    for (const id of c.ids) {
      const a = state.assets.find(x => x.id === id);
      if (!a) continue;
      const before = seen.current.get(id) ?? a.history.length;
      if (a.history.length > before) {
        for (const h of a.history.slice(0, a.history.length - before).reverse()) {
          if (!isScenarioAsset(id) || (h.who !== 'Sistema (cerca)' && h.who !== 'Sistema (prazo)' && h.who !== 'Simulação')) continue;
          const alarm = h.tone === 'critical' && /sem NF|desvio|lacre violado/.test(h.text);
          fresh.push({ key: `${id}-${h.at}-${Math.random().toString(36).slice(2, 7)}`, assetId: id, label: LABEL[id] ?? id, text: h.text, tone: h.tone, alarm, pct: c.pct, point: pointAt(c.route, c.d), time: new Date().toLocaleTimeString('pt-BR') });
        }
      }
      seen.current.set(id, a.history.length);
    }
    if (!fresh.length) return;
    setTimeline(t => [...t, ...fresh]);
    if (fresh.some(f => f.alarm)) setAlarmUntil(Date.now() + 10000);
  }, [state.assets]);

  return <TrajetoContext.Provider value={{ list, selId, setSelId, addTrajeto, removeTrajeto, run, speed, setSpeed, timeline, alarmUntil, play, playReturn, canReturn: !!last && (!run.running || run.paused), auto, setAuto, pauseS, setPauseS, returnIn, pause, stop, restart, attachMap }}>{children}</TrajetoContext.Provider>;
}
