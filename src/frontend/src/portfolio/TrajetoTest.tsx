import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import maplibregl from 'maplibre-gl';
import { Bell, Check, ExternalLink, Pause, Play, RotateCcw, Route as RouteIcon, Square, Trash2, Undo2, Undo } from 'lucide-react';
import { FloatingPanel } from './FloatingPanel';
import { buildRoute, fetchRoute, straightLine } from './simRoute';
import type { LatLng } from './geofence';
import { destinationOf, fenceTooSmall, LABEL, ll, useTrajeto, WITH, WITHOUT } from './TrajetoRun';
import type { Mode, Trajeto } from './TrajetoRun';
import { usePortfolio } from './store';

const BELL = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>';
const km = (m: number) => `${(m / 1000).toFixed(2).replace('.', ',')} km`;
const empty = { type: 'FeatureCollection', features: [] } as never;
const lineData = (pts: LatLng[]) => ({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: pts.map(ll) } }) as never;

/** Roda `fn` quando o estilo do mapa terminou de carregar (um mapa recém-aberto ainda não aceita camadas). */
function whenReady(map: maplibregl.Map, fn: () => void): () => void {
  if (map.loaded() && map.isStyleLoaded()) {
    fn();
    return () => undefined;
  }
  const once = () => fn();
  map.once('load', once);
  return () => void map.off('load', once);
}

function ensureLine(map: maplibregl.Map, id: string, color: string, dashed = false) {
  if (map.getSource(id)) return map.getSource(id) as maplibregl.GeoJSONSource;
  map.addSource(id, { type: 'geojson', data: empty });
  map.addLayer({ id: `${id}-line`, type: 'line', source: id, paint: { 'line-color': color, 'line-width': 4, ...(dashed ? { 'line-dasharray': [2, 1.2] } : {}) } });
  return map.getSource(id) as maplibregl.GeoJSONSource;
}

/**
 * Painel do teste de trajeto (canto de baixo à direita): traçar o caminho no mapa, escolher quem percorre, rodar, pausar,
 * parar. A execução fica no TrajetoProvider, então pausar e abrir a ficha de um ativo não perde o ponto.
 */
export function TrajetoPanel({ map }: { map: maplibregl.Map | null }) {
  const t = useTrajeto();
  const { state, fences } = usePortfolio();
  const [draw, setDraw] = useState<{ pts: LatLng[]; snap: boolean } | null>(null);
  const [mode, setMode] = useState<Mode>('ambos');
  const [busy, setBusy] = useState('');
  const handles = useRef<maplibregl.Marker[]>([]);
  const drawRef = useRef(draw);
  drawRef.current = draw;
  const sel = t.list.find(x => x.id === t.selId) ?? null;
  const { run } = t;

  useEffect(() => { t.attachMap(map); return () => t.attachMap(null); }, [map]); // eslint-disable-line react-hooks/exhaustive-deps

  // Traçado: cada clique é um ponto; duplo clique ou Enter conclui; Esc cancela; Backspace desfaz.
  useEffect(() => {
    if (!map || !draw) return;
    const canvas = map.getCanvas();
    canvas.dataset.drawing = '1';
    canvas.style.cursor = 'crosshair';
    map.doubleClickZoom.disable();
    const onClick = (e: maplibregl.MapMouseEvent) => {
      const d = drawRef.current;
      if (!d) return;
      const last = d.pts[d.pts.length - 1];
      if (last) { const a = map.project(ll(last) as never); if (Math.hypot(a.x - e.point.x, a.y - e.point.y) < 6) return; } // segundo clique do duplo clique
      setDraw({ ...d, pts: [...d.pts, { lat: e.lngLat.lat, lng: e.lngLat.lng }] });
    };
    const onDbl = () => void finish();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDraw(null);
      else if (e.key === 'Enter') void finish();
      else if ((e.key === 'Backspace' || (e.key === 'z' && (e.ctrlKey || e.metaKey))) && !(e.target instanceof HTMLInputElement)) { e.preventDefault(); setDraw(d => (d ? { ...d, pts: d.pts.slice(0, -1) } : d)); }
    };
    map.on('click', onClick);
    map.on('dblclick', onDbl);
    window.addEventListener('keydown', onKey);
    return () => {
      map.off('click', onClick);
      map.off('dblclick', onDbl);
      window.removeEventListener('keydown', onKey);
      delete canvas.dataset.drawing;
      canvas.style.cursor = '';
      map.doubleClickZoom.enable();
    };
  }, [map, !!draw]); // eslint-disable-line react-hooks/exhaustive-deps

  // rascunho: linha tracejada e pontos numerados arrastáveis
  useEffect(() => {
    if (!map) return;
    const stopWait = whenReady(map, () => ensureLine(map, 'traj-draft', '#c8232c', true).setData(draw && draw.pts.length > 1 ? lineData(draw.pts) : empty));
    handles.current.forEach(h => h.remove());
    handles.current = [];
    if (!draw) return stopWait;
    draw.pts.forEach((p, i) => {
      const el = document.createElement('div');
      el.className = 'traj-handle';
      el.textContent = String(i + 1);
      const h = new maplibregl.Marker({ element: el, draggable: true }).setLngLat(ll(p)).addTo(map);
      h.on('dragend', () => { const q = h.getLngLat(); setDraw(d => (d ? { ...d, pts: d.pts.map((x, j) => (j === i ? { lat: q.lat, lng: q.lng } : x)) } : d)); });
      handles.current.push(h);
    });
    return () => { stopWait(); handles.current.forEach(h => h.remove()); handles.current = []; };
  }, [map, draw?.pts]); // eslint-disable-line react-hooks/exhaustive-deps

  // trajeto escolhido em azul
  useEffect(() => {
    if (!map) return;
    return whenReady(map, () => ensureLine(map, 'traj-path', '#234c76').setData(sel && !draw ? lineData(sel.path) : empty));
  }, [map, sel, draw]);

  async function finish() {
    const d = drawRef.current;
    if (!d || d.pts.length < 2) return;
    setBusy(d.snap ? 'Buscando as ruas entre os pontos…' : '');
    let path: LatLng[] = [];
    for (let i = 1; i < d.pts.length; i++) {
      const seg = d.snap ? (await fetchRoute(d.pts[i - 1], d.pts[i])).points : straightLine(d.pts[i - 1], d.pts[i]);
      path = path.concat(i === 1 ? seg : seg.slice(1));
    }
    const tr: Trajeto = { id: `traj-${Date.now().toString(36)}`, name: `Trajeto ${t.list.length + 1}`, waypoints: d.pts, snap: d.snap, path };
    t.addTrajeto(tr);
    setDraw(null);
    setBusy('');
  }

  const stageOf = (id: string) => state.assets.find(a => a.id === id)?.stage ?? '—';
  const names: Record<string, string> = { aguardando_nf: 'Aguardando NF', aguardando_coleta: 'Aguardando coleta', ida: 'Indo para a oficina', oficina: 'Em reparo', retorno: 'Voltando', na_usina: 'Na usina sem baixa' };
  const preDest = sel ? destinationOf(sel.path, fences) : null; // oficina em que o trajeto escolhido termina
  const shown = run.running ? run.mode : mode;
  const ids = shown === 'ambos' ? [WITH, WITHOUT] : shown === 'com' ? [WITH] : [WITHOUT];
  const alarming = Date.now() < t.alarmUntil;

  return (
    <FloatingPanel id="trajeto" title="Teste de trajeto" icon={<RouteIcon size={18} aria-hidden />} className="traj-panel" corner="br" reopenLabel="Abrir o teste de trajeto" escCloses={!draw} onClose={() => { setDraw(null); if (run.running) t.stop(); }}>
      {draw ? (
        <>
          <p className="fence-hint"><b>Clique no mapa</b> para marcar os pontos do caminho. <b>Duplo clique</b> ou <b>Enter</b> conclui. Arraste um ponto para ajustar. Comece dentro da cerca da usina (o Inteli). {draw.pts.length} ponto(s).</p>
          <label className="check-field"><input type="checkbox" checked={draw.snap} onChange={e => setDraw({ ...draw, snap: e.target.checked })} /> Seguir as ruas</label>
          <div className="fence-row">
            <button type="button" className="btn btn-primary" disabled={draw.pts.length < 2 || !!busy} onClick={() => void finish()}><Check size={18} aria-hidden /> Concluir</button>
            <button type="button" className="btn btn-secondary" disabled={!draw.pts.length} onClick={() => setDraw({ ...draw, pts: draw.pts.slice(0, -1) })}><Undo2 size={18} aria-hidden /> Desfazer</button>
            <button type="button" className="btn btn-ghost" onClick={() => setDraw(null)}>Cancelar</button>
          </div>
          {busy && <p className="fence-hint" role="status">{busy}</p>}
        </>
      ) : (
        <>
          <div className="fence-row">
            <button type="button" className="btn btn-primary" disabled={run.running} onClick={() => setDraw({ pts: [], snap: true })}><RouteIcon size={18} aria-hidden /> Traçar trajeto</button>
            {sel && !run.running && <button type="button" className="btn btn-ghost" aria-label={`Apagar ${sel.name}`} onClick={() => t.removeTrajeto(sel.id)}><Trash2 size={18} aria-hidden /></button>}
          </div>
          <label>Trajeto
            <select value={t.selId} disabled={run.running} onChange={e => t.setSelId(e.target.value)}>
              <option value="">{t.list.length ? 'Escolha um trajeto' : 'Trace o primeiro trajeto'}</option>
              {t.list.map(x => <option key={x.id} value={x.id}>{x.name} ({km(buildRoute(x.path, 'reta').total)})</option>)}
            </select>
          </label>
          <fieldset className="traj-modes" disabled={run.running}>
            <legend>Quem percorre</legend>
            {([['com', 'Com NF'], ['sem', 'Sem NF'], ['ambos', 'Os dois']] as [Mode, string][]).map(([m, label]) => (
              <label key={m} className="check-field"><input type="radio" name="traj-mode" checked={mode === m} onChange={() => setMode(m)} /> {label}</label>
            ))}
          </fieldset>
          <div className="fence-row" role="group" aria-label="Velocidade">
            {[1, 2, 4, 8].map(s => <button key={s} type="button" aria-pressed={t.speed === s} className={`btn btn-secondary ${t.speed === s ? 'on' : ''}`} onClick={() => t.setSpeed(s)}>{s}x</button>)}
          </div>
 {!run.running && sel && (preDest
            ? <p className="fence-hint">Destino: <b>{preDest.name}</b>. Os ativos de teste passam a usar essa oficina como fornecedor.{fenceTooSmall(preDest) ? ' Atenção: a cerca é muito pequena (menos de 20 m de raio) e a entrada pode não ser detectada.' : ''}</p>
            : <p className="fence-warn" role="status">O trajeto termina fora de qualquer cerca de oficina ligada a uma oficina. Os ativos usam a "USP (teste)": termine dentro de uma cerca de oficina para ver "Em reparo".</p>)}
          <label className="check-field"><input type="checkbox" checked={t.auto} onChange={e => t.setAuto(e.target.checked)} /> Ida e volta automática</label>
          {t.auto && (
            <label>Pausa na oficina antes de voltar
              <select value={t.pauseS} onChange={e => t.setPauseS(Number(e.target.value))}>{[3, 5, 10, 20].map(n => <option key={n} value={n}>{n} s</option>)}</select>
            </label>
          )}
          {t.returnIn !== null && <p className="fence-hint" role="status">Voltando em {t.returnIn} s… <button type="button" className="btn btn-ghost" onClick={t.stop}>Cancelar</button></p>}
          {!run.running ? (
            <button type="button" className="btn btn-primary btn-big" disabled={!sel} onClick={() => sel && t.play(sel, mode)}><Play size={22} aria-hidden /> Iniciar trajeto</button>
          ) : (
            <div className="fence-row">
              <button type="button" className={`btn btn-big ${run.paused ? 'btn-go' : 'btn-pause'}`} onClick={t.pause}>{run.paused ? <><Play size={22} aria-hidden /> Continuar</> : <><Pause size={22} aria-hidden /> Pausar</>}</button>
              <button type="button" className="btn btn-secondary btn-big" onClick={t.stop}><Square size={20} aria-hidden /> Parar</button>
            </div>
          )}
          {t.canReturn && (
            <button type="button" className="btn btn-big btn-return" onClick={t.playReturn}><Undo size={22} aria-hidden /> Voltar (percorrer de volta)</button>
          )}
          {t.canReturn && <p className="fence-hint">A volta usa o mesmo caminho ao contrário. Se o ativo ainda estiver na oficina, o reparo é concluído (simulado) antes de voltar.</p>}
          {run.running && <progress max={100} value={run.pct} aria-label="Progresso do trajeto" />}
          {run.running && run.leg === 'volta' && <p className="fence-hint">Voltando pelo mesmo caminho até o ponto de partida.</p>}
          {run.running && (run.destino
            ? <p className="fence-hint">Destino: <b>{run.destino.fence}</b>. Os ativos de teste usam essa oficina como fornecedor.</p>
            : <p className="fence-warn" role="status">O fim do trajeto não está dentro de nenhuma cerca de oficina ligada a uma oficina: os ativos usam a "USP (teste)". Termine o trajeto dentro de uma cerca de oficina para ver "Em reparo".</p>)}
          {run.running && run.paused && <p className="fence-warn" role="status">Pausado em {run.pct}%. Abra a ficha de um ativo para conferir; ao voltar, clique em Continuar e ele segue deste ponto.</p>}
          <div className="traj-stages" aria-live="polite">
            {ids.map(id => (
              <p key={id} className={`traj-stage ${id === WITH ? 'com-nf' : 'sem-nf'}`}>
                <b>{LABEL[id]}:</b> {names[stageOf(id)] ?? stageOf(id)}{' '}
                <Link className="link" to={`/ativos/${id}`} aria-label={`Abrir a ficha do ativo ${LABEL[id]}`}><ExternalLink size={14} aria-hidden /> ficha</Link>
              </p>
            ))}
          </div>
          {alarming && <p className="traj-alarm" role="alert"><Bell size={20} aria-hidden /> ALARME tocando no dispositivo (10 s)</p>}
          <button type="button" className="btn btn-ghost" onClick={t.restart}><RotateCcw size={18} aria-hidden /> Reiniciar cenário</button>
        </>
      )}
    </FloatingPanel>
  );
}

/** Linha do tempo do trajeto e lista dos trajetos salvos, abaixo do mapa. */
export function TrajetoTimeline({ map }: { map: maplibregl.Map | null }) {
  const t = useTrajeto();
  const dots = useRef<maplibregl.Marker[]>([]);
  // pontos dos eventos no trajeto (alarme = sino pulsando)
  useEffect(() => {
    dots.current.forEach(m => m.remove());
    dots.current = [];
    if (!map) return;
    t.timeline.forEach((ev, i) => {
      const el = document.createElement('div');
      el.className = ev.alarm ? 'tl-alarm' : `tl-dot ${ev.assetId === WITH ? 'com-nf' : 'sem-nf'}`;
      el.title = `${ev.label}: ${ev.text}`;
      el.innerHTML = ev.alarm ? BELL : String(i + 1);
      dots.current.push(new maplibregl.Marker({ element: el }).setLngLat(ll(ev.point)).addTo(map));
    });
    return () => { dots.current.forEach(m => m.remove()); dots.current = []; };
  }, [map, t.timeline]);

  return (
    <section className="traj-test" aria-labelledby="traj-h">
      <h2 id="traj-h"><RouteIcon size={22} aria-hidden /> Linha do tempo do trajeto</h2>
      <p className="muted">Cada mudança de etapa, aviso e alarme dos ativos <b>AT-TESTE</b> aparece aqui, com o ponto marcado no trajeto. Clique num evento para ver o ponto no mapa.</p>
      <div className="traj-grid">
        <div className="traj-timeline">
          {t.timeline.length === 0 ? <p className="muted">Nenhum evento ainda. Trace um trajeto no painel do mapa e clique em Iniciar.</p> : (
            <ol>
              {t.timeline.map((ev, i) => (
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
        <div className="traj-saved">
          <h3>Trajetos salvos</h3>
          {t.list.length === 0 ? <p className="muted">Nenhum trajeto salvo neste navegador.</p> : (
            <ul>
              {t.list.map(x => (
                <li key={x.id} className={x.id === t.selId ? 'on' : ''}>
                  <button type="button" onClick={() => t.setSelId(x.id)} disabled={t.run.running}>{x.name} · {km(buildRoute(x.path, 'reta').total)} · {x.snap ? 'ruas' : 'linha livre'}</button>
                  <button type="button" className="icon-btn" aria-label={`Apagar ${x.name}`} disabled={t.run.running} onClick={() => t.removeTrajeto(x.id)}><Trash2 size={18} aria-hidden /></button>
                </li>
              ))}
            </ul>
          )}
          <p className="muted">Os trajetos ficam só neste navegador.</p>
        </div>
      </div>
    </section>
  );
}
