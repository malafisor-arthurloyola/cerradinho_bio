import { useEffect, useMemo, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import { Bell, Pause, Play, Plus, RotateCcw, Route as RouteIcon, Square, Trash2, Undo2, Check, X } from 'lucide-react';
import { usePortfolio } from './store';
import { buildScenario, isScenarioAsset, SCENARIO, scenarioFence } from './scenario';
import { fetchRoute, buildRoute, pointAt, straightLine } from './simRoute';
import type { LatLng } from './geofence';
import { setLinkedAsset } from './devicePosition';
import type { HistoryEntry } from './types';

type Trajeto = { id: string; name: string; waypoints: LatLng[]; snap: boolean; path: LatLng[] };
type TimelineItem = { key: string; assetId: string; label: string; text: string; tone: HistoryEntry['tone']; alarm: boolean; pct: number; point: LatLng; time: string };
type Mode = 'com' | 'sem' | 'ambos';

const KEY = 'guaratracking.trajetos.v1';
const STEP_M = 25; // uma leitura a cada 25 m, para dar 3 leituras seguidas mesmo numa cerca pequena
const BASE_MS = 20000; // duração do trajeto inteiro em 1x
const WITH = SCENARIO.withNfId;
const WITHOUT = SCENARIO.noNfId;
const LABEL: Record<string, string> = { [WITH]: 'Com NF', [WITHOUT]: 'Sem NF' };
const TRUCK = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/></svg>';
const BELL = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>';
const ll = (p: LatLng): [number, number] => [p.lng, p.lat];
const load = (): Trajeto[] => { try { const v = JSON.parse(localStorage.getItem(KEY) ?? '[]'); return Array.isArray(v) ? v : []; } catch { return []; } };
const save = (l: Trajeto[]) => { try { localStorage.setItem(KEY, JSON.stringify(l)); } catch { /* sem armazenamento */ } };
const km = (m: number) => `${(m / 1000).toFixed(2).replace('.', ',')} km`;

function ensureLayer(map: maplibregl.Map, id: string, color: string, dashed = false) {
  if (map.getSource(id)) return map.getSource(id) as maplibregl.GeoJSONSource;
  map.addSource(id, { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
  map.addLayer({ id: `${id}-line`, type: 'line', source: id, paint: { 'line-color': color, 'line-width': 4, ...(dashed ? { 'line-dasharray': [2, 1.2] } : {}) } });
  return map.getSource(id) as maplibregl.GeoJSONSource;
}
const lineData = (pts: LatLng[]) => ({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: pts.map(ll) } }) as never;

/** Teste de trajeto: desenha um caminho no mapa e faz os ativos de teste (com NF e sem NF) percorrê-lo, passando pelas cercas. */
export function TrajetoTest({ map }: { map: maplibregl.Map | null }) {
  const { state, fences, setFences, dispatch } = usePortfolio();
  const [list, setList] = useState<Trajeto[]>(load);
  const [selId, setSelId] = useState<string>(() => load()[0]?.id ?? '');
  const [draw, setDraw] = useState<{ name: string; pts: LatLng[]; snap: boolean } | null>(null);
  const [busy, setBusy] = useState('');
  const [mode, setMode] = useState<Mode>('ambos');
  const [speed, setSpeed] = useState(2);
  const [run, setRun] = useState<{ pct: number; paused: boolean; total: number } | null>(null);
  const [timeline, setTimeline] = useState<TimelineItem[]>([]);
  const [alarmUntil, setAlarmUntil] = useState(0);
  const [now, setNow] = useState(Date.now());
  const sel = list.find(t => t.id === selId) ?? null;

  const live = useRef({ fences, speed, setFences });
  live.current = { fences, speed, setFences };
  const ctl = useRef({ elapsed: 0, last: 0, sent: 0, paused: false, stop: false, pct: 0, d: 0 });
  const routeRef = useRef<ReturnType<typeof buildRoute> | null>(null);
  const trucks = useRef<Map<string, maplibregl.Marker>>(new Map());
  const dots = useRef<maplibregl.Marker[]>([]);
  const handles = useRef<maplibregl.Marker[]>([]);
  const seen = useRef<Map<string, number>>(new Map());
  const raf = useRef(0);
  const runIds = useRef<string[]>([]);
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 500); return () => clearInterval(t); }, []);

  const persist = (next: Trajeto[]) => { setList(next); save(next); };

  // ---- desenho do trajeto ----
  useEffect(() => {
    if (!map || !draw) return;
    const canvas = map.getCanvas();
    canvas.dataset.drawing = '1';
    canvas.style.cursor = 'crosshair';
    map.doubleClickZoom.disable();
    const onClick = (e: maplibregl.MapMouseEvent) => setDraw(d => (d ? { ...d, pts: [...d.pts, { lat: e.lngLat.lat, lng: e.lngLat.lng }] } : d));
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDraw(null);
      if ((e.key === 'Backspace' || (e.key === 'z' && (e.ctrlKey || e.metaKey))) && !(e.target instanceof HTMLInputElement)) { e.preventDefault(); setDraw(d => (d ? { ...d, pts: d.pts.slice(0, -1) } : d)); }
    };
    map.on('click', onClick);
    window.addEventListener('keydown', onKey);
    return () => {
      map.off('click', onClick);
      window.removeEventListener('keydown', onKey);
      delete canvas.dataset.drawing;
      canvas.style.cursor = '';
      map.doubleClickZoom.enable();
    };
  }, [map, !!draw]); // eslint-disable-line react-hooks/exhaustive-deps

  // rascunho: linha e pontos arrastáveis
  useEffect(() => {
    if (!map) return;
    const src = ensureLayer(map, 'traj-draft', '#c8232c', true);
    src.setData(draw && draw.pts.length > 1 ? lineData(draw.pts) : ({ type: 'FeatureCollection', features: [] } as never));
    handles.current.forEach(h => h.remove());
    handles.current = [];
    if (!draw) return;
    draw.pts.forEach((p, i) => {
      const el = document.createElement('div');
      el.className = 'traj-handle';
      el.textContent = String(i + 1);
      const h = new maplibregl.Marker({ element: el, draggable: true }).setLngLat(ll(p)).addTo(map);
      h.on('dragend', () => { const q = h.getLngLat(); setDraw(d => (d ? { ...d, pts: d.pts.map((x, j) => (j === i ? { lat: q.lat, lng: q.lng } : x)) } : d)); });
      handles.current.push(h);
    });
    return () => { handles.current.forEach(h => h.remove()); handles.current = []; };
  }, [map, draw?.pts]); // eslint-disable-line react-hooks/exhaustive-deps

  // trajeto escolhido: linha azul no mapa
  useEffect(() => {
    if (!map) return;
    const src = ensureLayer(map, 'traj-path', '#234c76');
    src.setData(sel && !draw ? lineData(sel.path) : ({ type: 'FeatureCollection', features: [] } as never));
  }, [map, sel, draw]);

  const finishDraw = async () => {
    if (!draw || draw.pts.length < 2) return;
    setBusy(draw.snap ? 'Buscando as ruas entre os pontos…' : '');
    let path: LatLng[] = [];
    for (let i = 1; i < draw.pts.length; i++) {
      const seg = draw.snap ? (await fetchRoute(draw.pts[i - 1], draw.pts[i])).points : straightLine(draw.pts[i - 1], draw.pts[i]);
      path = path.concat(i === 1 ? seg : seg.slice(1));
    }
    const t: Trajeto = { id: `traj-${Date.now().toString(36)}`, name: draw.name.trim() || `Trajeto ${list.length + 1}`, waypoints: draw.pts, snap: draw.snap, path };
    persist([...list, t]);
    setSelId(t.id);
    setDraw(null);
    setBusy('');
  };
  const removeSel = () => { if (!sel) return; const next = list.filter(t => t.id !== sel.id); persist(next); setSelId(next[0]?.id ?? ''); };

  // ---- execução ----
  const clearRunVisual = () => {
    cancelAnimationFrame(raf.current);
    trucks.current.forEach(m => m.remove());
    trucks.current.clear();
  };
  const clearDots = () => { dots.current.forEach(m => m.remove()); dots.current = []; };
  useEffect(() => () => { ctl.current.stop = true; clearRunVisual(); clearDots(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const resetScenario = () => {
    const plan = buildScenario(new Date().toISOString(), live.current.fences);
    dispatch({ type: 'scenario_add', supplier: plan.supplier, assets: plan.assets });
    live.current.setFences([...live.current.fences.filter(f => !scenarioFence(f.id)), ...plan.fences]);
  };
  const restart = () => {
    ctl.current.stop = true;
    clearRunVisual();
    clearDots();
    setRun(null);
    setTimeline([]);
    setAlarmUntil(0);
    resetScenario();
  };

  const play = () => {
    if (!map || !sel || sel.path.length < 2) return;
    const ids = mode === 'com' ? [WITH] : mode === 'sem' ? [WITHOUT] : [WITH, WITHOUT];
    ctl.current.stop = true;
    clearRunVisual();
    clearDots();
    setTimeline([]);
    setAlarmUntil(0);
    resetScenario(); // começa sempre do estado inicial dos ativos de teste
    setLinkedAsset(WITH);
    const route = buildRoute(sel.path, sel.snap ? 'ruas' : 'reta');
    routeRef.current = route;
    runIds.current = ids;
    ctl.current = { elapsed: 0, last: 0, sent: 0, paused: false, stop: false, pct: 0, d: 0 };
    seen.current = new Map(ids.map(id => [id, 1])); // cada ativo de teste nasce com 1 linha de histórico
    const b = new maplibregl.LngLatBounds();
    route.points.forEach(p => b.extend(ll(p)));
    map.fitBounds(b, { padding: 80, maxZoom: 17, duration: 700 });
    ids.forEach(id => {
      const el = document.createElement('div');
      el.className = `sim-truck ${id === WITH ? 'com-nf' : 'sem-nf'}`;
      el.title = LABEL[id];
      el.innerHTML = TRUCK;
      trucks.current.set(id, new maplibregl.Marker({ element: el }).setLngLat(ll(route.points[0])).addTo(map));
    });
    // leituras de partida (3) para cada ativo: fixam o lado inicial
    window.setTimeout(() => {
      ids.forEach(id => { for (let i = 0; i < 3; i++) dispatch({ type: 'position', id, lat: route.points[0].lat, lng: route.points[0].lng, fences: live.current.fences, source: 'simulador' }); });
    }, 50);
    setRun({ pct: 0, paused: false, total: route.total });
    const tick = (t: number) => {
      const c = ctl.current;
      if (c.stop) return;
      if (!c.last) c.last = t;
      const dt = t - c.last;
      c.last = t;
      if (!c.paused) c.elapsed += dt * live.current.speed;
      const frac = Math.min(1, c.elapsed / BASE_MS);
      const d = frac * route.total;
      c.d = d; c.pct = Math.round(frac * 100);
      const p = pointAt(route, d);
      trucks.current.forEach(m => m.setLngLat(ll(p)));
      while ((c.sent + 1) * STEP_M <= d) { c.sent++; const q = pointAt(route, c.sent * STEP_M); ids.forEach(id => dispatch({ type: 'position', id, lat: q.lat, lng: q.lng, fences: live.current.fences, source: 'simulador' })); }
      setRun(r => (r ? { ...r, pct: c.pct, paused: c.paused } : r));
      if (frac >= 1) {
        const e = route.points[route.points.length - 1];
        ids.forEach(id => { for (let i = 0; i < 3; i++) dispatch({ type: 'position', id, lat: e.lat, lng: e.lng, fences: live.current.fences, source: 'simulador' }); });
        c.stop = true;
        setRun(null);
        return;
      }
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };
  const pause = () => { ctl.current.paused = !ctl.current.paused; ctl.current.last = 0; setRun(r => (r ? { ...r, paused: ctl.current.paused } : r)); };
  const stop = () => { ctl.current.stop = true; clearRunVisual(); setRun(null); };

  // ---- linha do tempo: novas linhas de histórico dos ativos de teste viram eventos com ponto no trajeto ----
  useEffect(() => {
    const route = routeRef.current;
    if (!route || !runIds.current.length) return;
    const fresh: TimelineItem[] = [];
    for (const id of runIds.current) {
      const a = state.assets.find(x => x.id === id);
      if (!a) continue;
      const before = seen.current.get(id) ?? a.history.length;
      if (a.history.length > before) {
        const added = a.history.slice(0, a.history.length - before).reverse();
        for (const h of added) {
          if (isScenarioAsset(id) && h.who !== 'Sistema (cerca)' && h.who !== 'Sistema (prazo)') continue;
          const alarm = h.tone === 'critical' && /sem NF|desvio|lacre violado/.test(h.text);
          fresh.push({ key: `${id}-${h.at}-${h.text.slice(0, 20)}-${Math.random().toString(36).slice(2, 6)}`, assetId: id, label: LABEL[id] ?? id, text: h.text, tone: h.tone, alarm, pct: ctl.current.pct, point: pointAt(route, ctl.current.d), time: new Date().toLocaleTimeString('pt-BR') });
        }
      }
      seen.current.set(id, a.history.length);
    }
    if (!fresh.length) return;
    setTimeline(t => [...t, ...fresh]);
    if (fresh.some(f => f.alarm)) setAlarmUntil(Date.now() + 10000);
  }, [state.assets]);

  // pontos dos eventos no trajeto (alarme = sino pulsando)
  useEffect(() => {
    if (!map) return;
    clearDots();
    timeline.forEach((ev, i) => {
      const el = document.createElement('div');
      el.className = ev.alarm ? 'tl-alarm' : `tl-dot ${ev.assetId === WITH ? 'com-nf' : 'sem-nf'}`;
      el.title = `${ev.label}: ${ev.text}`;
      el.innerHTML = ev.alarm ? BELL : String(i + 1);
      dots.current.push(new maplibregl.Marker({ element: el }).setLngLat(ll(ev.point)).addTo(map));
    });
    return clearDots;
  }, [map, timeline]); // eslint-disable-line react-hooks/exhaustive-deps

  const prepared = state.assets.some(a => a.id === WITH);
  const alarming = now < alarmUntil;
  const totalM = sel ? buildRoute(sel.path, 'reta').total : 0;
  const stageOf = (id: string) => state.assets.find(a => a.id === id)?.stage ?? '—';
  const stageNames = useMemo(() => ({ aguardando_nf: 'Aguardando NF', aguardando_coleta: 'Aguardando coleta', ida: 'Indo para a oficina', oficina: 'Em reparo', retorno: 'Voltando', na_usina: 'Na usina sem baixa' } as Record<string, string>), []);

  return (
    <section className="traj-test" aria-labelledby="traj-h">
      <div className="traj-head">
        <h2 id="traj-h"><RouteIcon size={22} aria-hidden /> Teste de trajeto</h2>
        <p className="muted">Desenhe um caminho no mapa e veja o ativo de teste percorrê-lo, passando pelas cercas, com a NF de remessa vinculada e sem ela. Só mexe nos ativos <b>AT-TESTE</b>.</p>
      </div>
      <div className="traj-grid">
        <div className="traj-controls">
          {!draw ? (
            <>
              <div className="fence-row">
                <button type="button" className="btn btn-primary" onClick={() => setDraw({ name: '', pts: [], snap: true })}><Plus size={18} aria-hidden /> Novo trajeto</button>
                {sel && <button type="button" className="btn btn-secondary" onClick={removeSel}><Trash2 size={18} aria-hidden /> Apagar</button>}
              </div>
              <label>Trajeto
                <select value={selId} onChange={e => setSelId(e.target.value)} disabled={!!run}>
                  <option value="">{list.length ? 'Escolha um trajeto' : 'Nenhum ainda: crie o primeiro'}</option>
                  {list.map(t => <option key={t.id} value={t.id}>{t.name} ({km(buildRoute(t.path, 'reta').total)})</option>)}
                </select>
              </label>
              {sel && <p className="fence-hint">{sel.waypoints.length} pontos, {km(totalM)}, {sel.snap ? 'seguindo as ruas' : 'linha livre'}. Comece o trajeto <b>dentro da cerca da usina</b> (o Inteli) para a saída ser detectada.</p>}
              <fieldset className="traj-modes">
                <legend>Quem percorre</legend>
                {([['com', 'Ativo com NF'], ['sem', 'Ativo sem NF'], ['ambos', 'Os dois juntos']] as [Mode, string][]).map(([m, label]) => (
                  <label key={m} className="check-field"><input type="radio" name="traj-mode" checked={mode === m} disabled={!!run} onChange={() => setMode(m)} /> {label}</label>
                ))}
              </fieldset>
              {!prepared && <p className="fence-hint">Os ativos de teste ainda não existem: ao rodar, o cenário é criado automaticamente (oficina "USP (teste)" e dois ativos).</p>}
              <div className="fence-row">
                <button type="button" className="btn btn-primary" disabled={!sel || !!run} onClick={play}><Play size={18} aria-hidden /> Rodar trajeto</button>
                <button type="button" className="btn btn-secondary" disabled={!run} onClick={pause}>{run?.paused ? <><Play size={18} aria-hidden /> Continuar</> : <><Pause size={18} aria-hidden /> Pausar</>}</button>
                <button type="button" className="btn btn-secondary" disabled={!run} onClick={stop}><Square size={18} aria-hidden /> Parar</button>
                <button type="button" className="btn btn-secondary" onClick={restart}><RotateCcw size={18} aria-hidden /> Reiniciar cenário</button>
              </div>
              <div className="fence-row" role="group" aria-label="Velocidade">
                {[1, 2, 4, 8].map(s => <button key={s} type="button" aria-pressed={speed === s} className={`btn btn-secondary ${speed === s ? 'on' : ''}`} onClick={() => setSpeed(s)}>{s}x</button>)}
              </div>
              {run && <progress max={100} value={run.pct} aria-label="Progresso do trajeto" />}
              <div className="traj-stages" aria-live="polite">
                {(mode === 'ambos' ? [WITH, WITHOUT] : mode === 'com' ? [WITH] : [WITHOUT]).map(id => (
                  <p key={id} className={`traj-stage ${id === WITH ? 'com-nf' : 'sem-nf'}`}><b>{LABEL[id]}:</b> {stageNames[stageOf(id)] ?? stageOf(id)}</p>
                ))}
              </div>
              {alarming && <p className="traj-alarm" role="alert"><Bell size={20} aria-hidden /> ALARME tocando no dispositivo (10 s)</p>}
            </>
          ) : (
            <>
              <label>Nome do trajeto<input value={draw.name} maxLength={40} onChange={e => setDraw({ ...draw, name: e.target.value })} placeholder="Ex.: Inteli até a USP" /></label>
              <label className="check-field"><input type="checkbox" checked={draw.snap} onChange={e => setDraw({ ...draw, snap: e.target.checked })} /> Seguir as ruas (OSRM) entre os pontos</label>
              <p className="fence-hint">Clique no mapa para marcar os pontos, na ordem do percurso. Arraste um ponto para ajustar. Comece dentro da cerca da usina. {draw.pts.length} ponto(s).</p>
              <div className="fence-row">
                <button type="button" className="btn btn-secondary" disabled={!draw.pts.length} onClick={() => setDraw({ ...draw, pts: draw.pts.slice(0, -1) })}><Undo2 size={18} aria-hidden /> Desfazer ponto</button>
                <button type="button" className="btn btn-primary" disabled={draw.pts.length < 2 || !!busy} onClick={() => void finishDraw()}><Check size={18} aria-hidden /> Concluir e salvar</button>
                <button type="button" className="btn btn-ghost" onClick={() => setDraw(null)}><X size={18} aria-hidden /> Cancelar (Esc)</button>
              </div>
              {busy && <p className="fence-hint" role="status">{busy}</p>}
            </>
          )}
        </div>
        <div className="traj-timeline">
          <h3>Linha do tempo</h3>
          {timeline.length === 0 ? <p className="muted">Rode o trajeto: cada mudança de etapa, aviso e alarme aparece aqui, com o ponto marcado no mapa.</p> : (
            <ol>
              {timeline.map((ev, i) => (
                <li key={ev.key} className={`${ev.alarm ? 'alarm' : ''} ${ev.assetId === WITH ? 'com-nf' : 'sem-nf'}`}>
                  <button type="button" onClick={() => map?.flyTo({ center: ll(ev.point), zoom: Math.max(map.getZoom(), 16), duration: 600 })}>
                    <span className="tl-num">{ev.alarm ? <Bell size={16} aria-hidden /> : i + 1}</span>
                    <span><b>{ev.label}</b> · {ev.pct}% do trajeto · {ev.time}<br />{ev.alarm ? <strong>ALARME: </strong> : null}{ev.text}</span>
                  </button>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </section>
  );
}
