import { useEffect, useMemo, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import { Navigation, Pause, Play, Square } from 'lucide-react';
import { FloatingPanel } from './FloatingPanel';
import { ExpectationNote } from './ExpectationNote';
import { centerOf } from './geofence';
import type { Fence, LatLng } from './geofence';
import { isOpen, stageLabel } from './logic';
import { usePortfolio } from './store';
import { PLANT } from './seed';
import { buildRoute, fetchRoute, metersToLeave, pointAt, sliceFrom, sliceTo } from './simRoute';
import type { Route } from './simRoute';
import type { Stage } from './types';

type Leg = 'sair_usina' | 'chegar_oficina' | 'sair_oficina' | 'voltar_usina' | 'desviar';
const LEGS: { id: Leg; label: string; expects: Stage; hint: string }[] = [
  { id: 'sair_usina', label: 'Sair da usina', expects: 'aguardando_coleta', hint: 'muda para "Indo para a oficina"' },
  { id: 'chegar_oficina', label: 'Chegar na oficina', expects: 'ida', hint: 'muda para "Em reparo"' },
  { id: 'sair_oficina', label: 'Sair da oficina', expects: 'oficina', hint: 'muda para "Voltando"' },
  { id: 'voltar_usina', label: 'Voltar para a usina', expects: 'retorno', hint: 'muda para "Na usina sem baixa"' },
  { id: 'desviar', label: 'Desviar para outra oficina', expects: 'ida', hint: 'gera alerta de desvio de rota' },
];
const NEXT: Partial<Record<Stage, Leg>> = { aguardando_coleta: 'sair_usina', ida: 'chegar_oficina', oficina: 'sair_oficina', retorno: 'voltar_usina' };
const BASE_MS = 12000; // duração de um trecho em 1x
const STEP_M = 60; // uma leitura a cada 60 m percorridos
const TRUCK_SVG = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/></svg>';
const km = (m: number) => `${(m / 1000).toFixed(1).replace('.', ',')} km`;

/** Simula o ativo andando pelas ruas até a cerca, com o caminhão animado e leituras reais a cada trecho. */
export function FenceSimulator({ map }: { map: maplibregl.Map | null }) {
  const { state, fences, dispatch } = usePortfolio();
  const [id, setId] = useState('');
  const [speed, setSpeed] = useState(1);
  const [run, setRun] = useState<{ leg: Leg; route: Route; paused: boolean; pct: number } | null>(null);
  const [msg, setMsg] = useState('');
  const raf = useRef(0);
  const cleanup = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const marker = useRef<maplibregl.Marker | null>(null);
  const live = useRef({ fences, speed, id, dispatch });
  live.current = { fences, speed, id, dispatch };
  const ctl = useRef({ elapsed: 0, last: 0, sent: 0, paused: false, stop: false });

  const open = state.assets.filter(a => isOpen(a) && a.tag && a.stage !== 'planejamento');
  const asset = state.assets.find(a => a.id === id) ?? null;
  const last = asset?.history.find(h => h.who === 'Sistema (cerca)');

  const spots = useMemo(() => {
    const usina = fences.find(f => f.kind === 'usina');
    const oficinas = fences.filter(f => f.kind === 'oficina');
    const sup = asset ? state.suppliers.find(s => s.id === asset.supplierId) : undefined;
    // Sem cerca de oficina desenhada vale o círculo de 300 m em torno do fornecedor (o mesmo da automação).
    const virtual: Fence | undefined = sup ? { id: `forn-${sup.id}`, name: `Oficina ${sup.name}`, kind: 'oficina', supplierId: sup.id, shape: { type: 'circle', center: { lat: sup.lat, lng: sup.lng }, radiusM: 300 } } : undefined;
    const mine = asset ? oficinas.find(f => f.supplierId === asset.supplierId) ?? oficinas.find(f => !f.supplierId) ?? virtual : undefined;
    const other = asset ? oficinas.find(f => f.supplierId && f.supplierId !== asset.supplierId) : undefined;
    return { usina, mine, other, sup };
  }, [fences, asset, state.suppliers]);

  // Por que um trecho não pode rodar (texto mostrado no próprio botão).
  const blocked = (leg: Leg): string | null => {
    if (!asset) return 'Escolha um ativo primeiro.';
    if (leg === 'sair_usina' || leg === 'voltar_usina') return spots.usina ? null : 'Falta desenhar a cerca da usina.';
    if (leg === 'chegar_oficina' || leg === 'sair_oficina') return spots.mine ? null : 'Este ativo não tem fornecedor definido.';
    return spots.other ? null : 'Falta uma segunda cerca de oficina, de outro fornecedor.';
  };

  const clearVisual = () => {
    cancelAnimationFrame(raf.current);
    marker.current?.remove();
    marker.current = null;
    const src = map?.getSource('sim-route') as maplibregl.GeoJSONSource | undefined;
    src?.setData({ type: 'FeatureCollection', features: [] });
  };
  useEffect(() => () => { ctl.current.stop = true; clearVisual(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const send = (p: LatLng) => {
    if (live.current.id) live.current.dispatch({ type: 'position', id: live.current.id, lat: p.lat, lng: p.lng, fences: live.current.fences, source: 'simulador' });
  };

  const start = async (leg: Leg) => {
    if (!asset || !map || blocked(leg)) return;
    ctl.current = { elapsed: 0, last: 0, sent: 0, paused: false, stop: false };
    clearTimeout(cleanup.current);
    clearVisual();
    setMsg('Buscando a rota pelas ruas…');
    const usinaC = spots.usina ? centerOf(spots.usina.shape) : { lat: PLANT.lat, lng: PLANT.lng };
    const here: LatLng | null = asset.position ? { lat: asset.position.lat, lng: asset.position.lng } : null;
    let route: Route;
    if (leg === 'sair_usina') {
      const toward = spots.mine ? centerOf(spots.mine.shape) : spots.sup ? { lat: spots.sup.lat, lng: spots.sup.lng } : { lat: usinaC.lat + 0.05, lng: usinaC.lng };
      const full = await fetchRoute(usinaC, toward);
      route = sliceTo(full, metersToLeave(full, spots.usina!.shape, 400));
    } else if (leg === 'sair_oficina') {
      const from = centerOf(spots.mine!.shape);
      const full = await fetchRoute(from, usinaC);
      route = sliceTo(full, metersToLeave(full, spots.mine!.shape, 400));
    } else {
      const dest = leg === 'voltar_usina' ? usinaC : centerOf((leg === 'desviar' ? spots.other! : spots.mine!).shape);
      const from = here ?? (leg === 'voltar_usina' ? centerOf(spots.mine?.shape ?? spots.usina!.shape) : usinaC);
      const full = await fetchRoute(from, dest);
      route = full.total > 4000 ? sliceFrom(full, full.total - 2000) : full; // começa a ~2 km da cerca
    }
    if (ctl.current.stop) return;

    // Rota desenhada no mapa e caminhão na largada.
    if (!map.getSource('sim-route')) {
      map.addSource('sim-route', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
      map.addLayer({ id: 'sim-route-line', type: 'line', source: 'sim-route', paint: { 'line-color': '#c8232c', 'line-width': 4, 'line-dasharray': [1.5, 1] } });
    }
    (map.getSource('sim-route') as maplibregl.GeoJSONSource).setData({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: route.points.map(p => [p.lng, p.lat]) } } as never);
    const el = document.createElement('div');
    el.className = 'sim-truck';
    el.innerHTML = TRUCK_SVG;
    marker.current = new maplibregl.Marker({ element: el }).setLngLat([route.points[0].lng, route.points[0].lat]).addTo(map);
    const b = new maplibregl.LngLatBounds();
    route.points.forEach(p => b.extend([p.lng, p.lat]));
    map.fitBounds(b, { padding: { top: 90, bottom: 90, left: 360, right: 60 }, maxZoom: 16, duration: 700 });

    // Leituras de partida: fixam o lado inicial de cada cerca antes de andar.
    for (let i = 0; i < 3; i++) send(route.points[0]);
    setRun({ leg, route, paused: false, pct: 0 });
    setMsg(`Percorrendo ${km(route.total)} ${route.source === 'ruas' ? 'pelas ruas' : 'em linha reta (sem rota na rede)'}.`);

    const tick = (t: number) => {
      const c = ctl.current;
      if (c.stop) return;
      if (!c.last) c.last = t;
      const dt = t - c.last;
      c.last = t;
      if (!c.paused) c.elapsed += dt * live.current.speed;
      const frac = Math.min(1, c.elapsed / BASE_MS);
      const d = frac * route.total;
      marker.current?.setLngLat([pointAt(route, d).lng, pointAt(route, d).lat]);
      while ((c.sent + 1) * STEP_M <= d) { c.sent++; send(pointAt(route, c.sent * STEP_M)); }
      setRun(r => (r ? { ...r, pct: Math.round(frac * 100), paused: c.paused } : r));
      if (frac >= 1) {
        for (let i = 0; i < 3; i++) send(route.points[route.points.length - 1]); // 3 leituras seguidas no destino
        setRun(null);
        setMsg('Trecho concluído.');
        clearTimeout(cleanup.current);
        cleanup.current = setTimeout(clearVisual, 2500); // some o caminhão e a rota do simulador; o mapa já mostra o ativo
        return;
      }
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };

  const pause = () => {
    ctl.current.paused = !ctl.current.paused;
    ctl.current.last = 0;
    setRun(r => (r ? { ...r, paused: ctl.current.paused } : r));
  };
  const stop = () => {
    ctl.current.stop = true;
    clearVisual();
    setRun(null);
    setMsg('Simulação parada.');
  };

  if (!fences.length) return null;
  const suggested = asset ? NEXT[asset.stage] : undefined;
  const problems = asset ? LEGS.map(l => ({ l, why: blocked(l.id) })).filter(x => x.why && x.l.id !== 'desviar') : [];
  const uniqueProblems = [...new Set(problems.map(p => p.why))];

  return (
    <FloatingPanel id="simulador" title="Simular movimento" icon={<Navigation size={18} aria-hidden />} className="fence-sim" corner="br" reopenLabel="Abrir simulador de movimento" onClose={() => { if (run) stop(); }}>
      <label>Ativo
        <select value={id} disabled={!!run} onChange={e => { setId(e.target.value); setMsg(''); }}>
          <option value="">Escolha um ativo</option>
          {open.slice(0, 80).map(a => <option key={a.id} value={a.id}>{a.id} · {a.name}</option>)}
        </select>
      </label>
      {asset && (
        <>
          <p className="fence-hint">Etapa: <b>{stageLabel(asset.stage)}</b>{asset.seal === 'violado' ? ' · lacre violado' : ''}</p>
          <ExpectationNote asset={asset} onMap />
          <div className="fence-row">
            {LEGS.map(l => {
              const why = blocked(l.id);
              const off = !!why || !!run;
              const next = suggested === l.id;
              return (
                <button key={l.id} type="button" className={`btn ${next ? 'btn-primary' : 'btn-secondary'}`} disabled={off} aria-describedby={why ? 'sim-why' : undefined}
                  title={why ?? (asset.stage === l.expects ? `Agora: ${l.hint}.` : `A etapa só muda quando o ativo está em "${stageLabel(l.expects)}" (agora: "${stageLabel(asset.stage)}").`)} onClick={() => void start(l.id)}>
                  {l.label}
                </button>
              );
            })}
          </div>
          {uniqueProblems.length > 0 && <p id="sim-why" className="fence-warn" role="status">{uniqueProblems.join(' ')}</p>}
          {suggested && <p className="fence-hint">Próximo passo sugerido: <b>{LEGS.find(l => l.id === suggested)!.label}</b>.</p>}
          {!suggested && <p className="fence-hint">Neste ponto da viagem não há passo automático. Use "Desviar" para testar o alerta.</p>}
          <div className="fence-row" role="group" aria-label="Controle da simulação">
            <button type="button" className="btn btn-secondary" disabled={!run} onClick={pause}>{run?.paused ? <><Play size={18} aria-hidden /> Continuar</> : <><Pause size={18} aria-hidden /> Pausar</>}</button>
            <button type="button" className="btn btn-secondary" disabled={!run} onClick={stop}><Square size={18} aria-hidden /> Parar</button>
            {[1, 2, 4].map(s => <button key={s} type="button" className={`btn btn-secondary ${speed === s ? 'on' : ''}`} aria-pressed={speed === s} onClick={() => setSpeed(s)}>{s}x</button>)}
          </div>
          {run && <progress max={100} value={run.pct} aria-label="Progresso do trecho" />}
          <p className="fence-hint" role="status">{msg || (last ? `Último evento: ${last.text}` : 'Escolha um passo: o caminhão anda até a cerca e a etapa muda ao cruzar a borda.')}</p>
        </>
      )}
    </FloatingPanel>
  );
}
