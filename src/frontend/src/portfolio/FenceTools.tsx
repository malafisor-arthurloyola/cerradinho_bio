import { useEffect, useRef, useState } from 'react';
import type { ReactElement } from 'react';
import maplibregl from 'maplibre-gl';
import { Check, Circle, Hexagon, PenTool, Pencil, Trash2, Undo2, X } from 'lucide-react';
import { FloatingPanel } from './FloatingPanel';
import { PENDING_FENCE_KEY } from './ExpectationNote';
import { reversePlace } from './nominatim';
import type { FenceRequest } from './ExpectationNote';
import { centerOf, circleRing, distanceM, simplifyPath, validShape } from './geofence';
import { useNavigate } from 'react-router-dom';
import type { Fence, FenceKind, FenceShape, LatLng } from './geofence';
import type { Supplier } from './types';

type Tool = 'polygon' | 'freehand' | 'circle';
type Edit = { id: string | null; name: string; kind: FenceKind; shape: FenceShape; supplierId?: string; newSup?: { name: string; city: string; uf: string; contact: string } };
const NEW_SUP = '__nova__';
const TYPE_HELP: Record<FenceKind, string> = {
  usina: 'Usina: origem e destino da carteira. Sair dela sem NF de remessa gera alerta.',
  oficina: 'Oficina: fornecedor do conserto. Entrar = chegou na oficina; sair = voltando para a usina.',
  autorizada: 'Área autorizada: ponto onde o ativo pode estar com o lacre aberto ou violado sem alerta (pátio, almoxarifado, transportadora parceira).',
};
const UFS = ['AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'];

// Uma cor, um significado: usina escura, oficina terra, área autorizada verde.
const COLOR: Record<FenceKind, string> = { usina: '#161414', oficina: '#a65a2e', autorizada: '#3f7d4e' };
export const KIND_LABEL: Record<FenceKind, string> = { usina: 'Usina', oficina: 'Oficina', autorizada: 'Área autorizada' };
const TOOL_HINT: Record<Tool, string> = {
  polygon: 'Clique no mapa para marcar cada ponto. Para fechar, clique no primeiro ponto ou dê dois cliques.',
  freehand: 'Mantenha o botão pressionado e arraste contornando a área. Ao soltar, a cerca se fecha sozinha.',
  circle: 'Arraste do centro até a borda para definir o raio. Dá para ajustar o raio depois.',
};

const ll = (p: LatLng): [number, number] => [p.lng, p.lat];
const ringOf = (s: FenceShape) => (s.type === 'circle' ? circleRing(s.center, s.radiusM) : s.points);
const polyFeature = (s: FenceShape, props: Record<string, unknown>) => {
  const ring = ringOf(s).map(ll);
  return { type: 'Feature' as const, properties: props, geometry: { type: 'Polygon' as const, coordinates: [[...ring, ring[0]]] } };
};
const empty = { type: 'FeatureCollection' as const, features: [] as unknown[] };

/** Desenho, edição e exibição das cercas virtuais sobre um mapa MapLibre. */
export type FenceAsset = { id: string; name: string; stageLabel: string; since: string };

export function FenceTools({ map, fences, onChange, suppliers = [], assetsIn, onOpenAsset, onNewSupplier, canEdit = true, onShape, initialShape }: { map: maplibregl.Map | null; fences: Fence[]; onChange: (f: Fence[]) => void; suppliers?: { id: string; name: string; lat: number; lng: number }[]; assetsIn?: (fenceId: string) => FenceAsset[]; onOpenAsset?: (id: string) => void; onNewSupplier?: (s: Supplier) => void; canEdit?: boolean; onShape?: (s: FenceShape | null) => void; initialShape?: FenceShape | null }) {
  // Embutido (cadastro de oficina): desenha e devolve a forma por `onShape`, sem painel flutuante nem gravar.
  const embedded = !!onShape;
  const [tool, setTool] = useState<Tool | null>(null);
  // Rascunho do cadastro: a cerca já desenhada volta para o mapa.
  const [edit, setEdit] = useState<Edit | null>(() => (initialShape ? { id: null, name: 'Rascunho', kind: 'oficina', shape: initialShape } : null));
  const [pts, setPts] = useState<LatLng[]>([]); // desenho em andamento (polígono ou mão livre)
  const [cursor, setCursor] = useState<LatLng | null>(null);
  const [circle, setCircle] = useState<{ center: LatLng; radiusM: number } | null>(null);
  const [ready, setReady] = useState(false);
  const handles = useRef<maplibregl.Marker[]>([]);
  const nav = useNavigate();
  const returnTo = useRef<string | null>(null); // volta ao cadastro depois de salvar, quando a cerca veio de lá
  const lockKind = useRef(false);
  const preset = useRef<FenceRequest | null>(null); // pedido de criar cerca vindo da ficha ou do simulador
  const live = useRef({ tool, pts, edit, fences, assetsIn, onOpenAsset, onChange });
  live.current = { tool, pts, edit, fences, assetsIn, onOpenAsset, onChange };

  // Camadas: cercas salvas e rascunho.
  useEffect(() => {
    if (!map) return;
    const setup = () => {
      if (map.getSource('fences')) return setReady(true);
      map.addSource('fences', { type: 'geojson', data: empty as never });
      map.addSource('fence-draft', { type: 'geojson', data: empty as never });
      const color = ['get', 'color'] as never;
      map.addLayer({ id: 'fences-fill', type: 'fill', source: 'fences', paint: { 'fill-color': color, 'fill-opacity': 0.16 } });
      map.addLayer({ id: 'fences-line', type: 'line', source: 'fences', paint: { 'line-color': color, 'line-width': 3 } });
      if (!embedded) map.addLayer({ id: 'fences-name', type: 'symbol', source: 'fences', layout: { 'text-field': ['get', 'name'], 'text-size': 15, 'text-font': ['Open Sans Regular'] }, paint: { 'text-color': color, 'text-halo-color': '#fff', 'text-halo-width': 2 } });
      map.addLayer({ id: 'draft-fill', type: 'fill', source: 'fence-draft', filter: ['==', '$type', 'Polygon'], paint: { 'fill-color': '#c8232c', 'fill-opacity': 0.12 } });
      map.addLayer({ id: 'draft-line', type: 'line', source: 'fence-draft', paint: { 'line-color': '#c8232c', 'line-width': 3, 'line-dasharray': [2, 1] } });
      map.addLayer({ id: 'draft-pts', type: 'circle', source: 'fence-draft', filter: ['==', '$type', 'Point'], paint: { 'circle-radius': 6, 'circle-color': '#fff', 'circle-stroke-color': '#c8232c', 'circle-stroke-width': 3 } });
      setReady(true);
    };
    if (map.loaded()) setup();
    else map.once('load', setup);
  }, [map]);

  useEffect(() => {
    const src = map?.getSource('fences') as maplibregl.GeoJSONSource | undefined;
    if (!ready || !src) return;
    src.setData({
      type: 'FeatureCollection',
      features: fences.filter(f => f.id !== edit?.id).filter(f => validShape(f.shape)).map(f => polyFeature(f.shape, { id: f.id, name: assetsIn ? `${f.name} · ${assetsIn(f.id).length} ativo(s)` : f.name, color: COLOR[f.kind] })),
    } as never);
  }, [map, ready, fences, edit?.id, assetsIn]);

  useEffect(() => {
    const src = map?.getSource('fence-draft') as maplibregl.GeoJSONSource | undefined;
    if (!ready || !src) return;
    const features: unknown[] = [];
    const path = tool === 'polygon' && cursor ? [...pts, cursor] : pts;
    if (edit && validShape(edit.shape)) features.push(polyFeature(edit.shape, {}));
    else if (circle) features.push(polyFeature({ type: 'circle', ...circle }, {}));
    else if (path.length >= 2) {
      features.push({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: path.map(ll) } });
      if (path.length >= 3) features.push(polyFeature({ type: 'polygon', points: path }, {}));
    }
    if (!edit) for (const p of pts) features.push({ type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: ll(p) } });
    src.setData({ type: 'FeatureCollection', features } as never);
  }, [map, ready, pts, cursor, circle, edit, tool]);

  // Alças arrastáveis dos vértices (ou do centro do círculo) da cerca em edição.
  useEffect(() => {
    handles.current.forEach(h => h.remove());
    handles.current = [];
    if (!map || !edit) return;
    const mk = (p: LatLng, onMove: (q: LatLng) => void) => {
      const el = document.createElement('div');
      el.className = 'fence-handle';
      const h = new maplibregl.Marker({ element: el, draggable: true }).setLngLat(ll(p)).addTo(map);
      h.on('drag', () => onMove({ lat: h.getLngLat().lat, lng: h.getLngLat().lng }));
      handles.current.push(h);
    };
    const s = edit.shape;
    if (s.type === 'polygon') {
      s.points.forEach((p, i) =>
        mk(p, q => setEdit(e => (e && e.shape.type === 'polygon' ? { ...e, shape: { type: 'polygon', points: e.shape.points.map((x, j) => (j === i ? q : x)) } } : e))),
      );
    } else {
      mk(s.center, q => setEdit(e => (e && e.shape.type === 'circle' ? { ...e, shape: { ...e.shape, center: q } } : e)));
    }
    return () => {
      handles.current.forEach(h => h.remove());
      handles.current = [];
    };
    // Recria só quando muda a cerca ou o nº de vértices: arrastar não pode destruir a alça em uso.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, edit?.id, edit?.shape.type, edit?.shape.type === 'polygon' ? edit.shape.points.length : 0, edit === null]);

  const finish = (shape: FenceShape) => {
    setTool(null);
    setPts([]);
    setCursor(null);
    setCircle(null);
    const pre = preset.current;
    preset.current = null;
    returnTo.current = pre?.returnTo ?? null;
    lockKind.current = !!pre?.lockKind;
    setEdit({ id: null, name: pre?.kind === 'oficina' ? `Oficina ${pre.supplierName ?? ''}`.trim() : pre?.kind === 'usina' ? 'Usina' : '', kind: pre?.kind ?? 'usina', supplierId: pre?.supplierId, shape });
  };
  const cancel = () => {
    lockKind.current = false;
    returnTo.current = null;
    setTool(null);
    setPts([]);
    setCursor(null);
    setCircle(null);
    setEdit(null);
  };

  const shape = edit?.shape ?? null;
  useEffect(() => {
    onShape?.(shape && validShape(shape) ? shape : null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shape]);

  // Pedido para criar uma cerca (botão "Criar cerca de oficina para este ativo"): abre o círculo e vai ao local.
  useEffect(() => {
    if (!map || !ready || embedded) return;
    const apply = (req: FenceRequest) => {
      preset.current = req;
      setEdit(null);
      setPts([]);
      setTool('circle');
      if (typeof req.lat === 'number' && typeof req.lng === 'number') map.flyTo({ center: [req.lng, req.lat], zoom: 14, duration: 900 });
    };
    try {
      const raw = sessionStorage.getItem(PENDING_FENCE_KEY);
      if (raw) {
        sessionStorage.removeItem(PENDING_FENCE_KEY);
        apply(JSON.parse(raw) as FenceRequest);
      }
    } catch {
      /* pedido ilegível: ignora */
    }
    const onEvent = (e: Event) => {
      try {
        sessionStorage.removeItem(PENDING_FENCE_KEY);
      } catch {
        /* ignora */
      }
      apply((e as CustomEvent<FenceRequest>).detail);
    };
    window.addEventListener('gt:criar-cerca', onEvent);
    return () => window.removeEventListener('gt:criar-cerca', onEvent);
  }, [map, ready]);

  // Oficina nova: preenche cidade e UF pelo centro da cerca (Nominatim /reverse); o usuário pode editar.
  useEffect(() => {
    if (!edit || edit.supplierId !== NEW_SUP || !edit.newSup || edit.newSup.city.trim()) return;
    const ctl = new AbortController();
    const c = centerOf(edit.shape);
    reversePlace(c.lat, c.lng, ctl.signal).then(r => {
      if (!r) return;
      setEdit(e => (e && e.supplierId === NEW_SUP && e.newSup && !e.newSup.city.trim() ? { ...e, newSup: { ...e.newSup, city: r.city, uf: UFS.includes(r.uf) ? r.uf : e.newSup.uf } } : e));
    }, () => undefined);
    return () => ctl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [edit?.supplierId]);

  // Cerca de oficina sem vínculo: sugere a oficina do cadastro mais próxima do centro da cerca.
  useEffect(() => {
    if (!edit || edit.kind !== 'oficina' || edit.supplierId || !suppliers.length) return;
    const c = centerOf(edit.shape);
    const nearest = suppliers.reduce((best, sp) => (distanceM(c, sp) < distanceM(c, best) ? sp : best), suppliers[0]);
    // Só sugere a oficina do cadastro se ela estiver por perto (3 km); longe disso o lugar é novo.
    if (distanceM(c, nearest) > 3000) {
      setEdit(e => (e && e.kind === 'oficina' && !e.supplierId ? { ...e, supplierId: NEW_SUP, newSup: { name: e.name.replace(/^Oficina /, ''), city: '', uf: 'SP', contact: '' } } : e));
      return;
    }
    setEdit(e => (e && e.kind === 'oficina' && !e.supplierId ? { ...e, supplierId: nearest.id, name: e.name.trim() ? e.name : `Oficina ${nearest.name}`.slice(0, 40) } : e));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [edit?.kind, edit?.id, edit === null]);

  // Ferramentas de desenho.
  useEffect(() => {
    if (!map || !tool) return;
    const canvas = map.getCanvas();
    canvas.style.cursor = 'crosshair';
    if (embedded) canvas.dataset.drawing = '1';
    map.doubleClickZoom.disable();
    if (tool !== 'polygon') map.dragPan.disable();
    const closePolygon = (list: LatLng[]) => (list.length >= 3 ? finish({ type: 'polygon', points: list }) : undefined);
    const nearFirst = (e: maplibregl.MapMouseEvent, list: LatLng[]) => {
      if (list.length < 3) return false;
      const a = map.project(ll(list[0]) as never);
      return Math.hypot(a.x - e.point.x, a.y - e.point.y) < 14;
    };
    const onClick = (e: maplibregl.MapMouseEvent) => {
      if (tool !== 'polygon') return;
      const list = live.current.pts;
      const p = { lat: e.lngLat.lat, lng: e.lngLat.lng };
      if (nearFirst(e, list)) return closePolygon(list);
      const last = list[list.length - 1];
      if (last) {
        const a = map.project(ll(last) as never);
        if (Math.hypot(a.x - e.point.x, a.y - e.point.y) < 4) return; // segundo clique do duplo clique
      }
      setPts([...list, p]);
    };
    const onDbl = () => closePolygon(live.current.pts);
    const onMove = (e: maplibregl.MapMouseEvent) => {
      const p = { lat: e.lngLat.lat, lng: e.lngLat.lng };
      if (tool === 'polygon') setCursor(p);
      else if (tool === 'freehand' && drawing.current) setPts(l => [...l, p]);
      else if (tool === 'circle' && drawing.current && center.current) setCircle({ center: center.current, radiusM: Math.max(1, distanceM(center.current, p)) });
    };
    const drawing = { current: false };
    const center = { current: null as LatLng | null };
    const onDown = (e: maplibregl.MapMouseEvent | maplibregl.MapTouchEvent) => {
      const p = { lat: e.lngLat.lat, lng: e.lngLat.lng };
      if (tool === 'freehand') {
        drawing.current = true;
        setPts([p]);
      } else if (tool === 'circle') {
        drawing.current = true;
        center.current = p;
        setCircle({ center: p, radiusM: 1 });
      }
    };
    const onUp = () => {
      if (!drawing.current) return;
      drawing.current = false;
      if (tool === 'freehand') {
        const simple = simplifyPath(live.current.pts, 8);
        if (simple.length >= 3) finish({ type: 'polygon', points: simple });
        else setPts([]);
      } else if (tool === 'circle' && center.current) {
        const c = center.current;
        center.current = null;
        setCircle(cur => {
          if (cur && cur.radiusM >= 10) finish({ type: 'circle', center: c, radiusM: Math.round(cur.radiusM) });
          return null;
        });
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') cancel();
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if ((e.key === 'Backspace' || (e.key === 'z' && (e.ctrlKey || e.metaKey))) && tool === 'polygon') {
        e.preventDefault();
        setPts(l => l.slice(0, -1));
      }
    };
    map.on('click', onClick);
    map.on('dblclick', onDbl);
    map.on('mousemove', onMove);
    map.on('mousedown', onDown);
    map.on('touchstart', onDown);
    map.on('touchmove', onMove as never);
    map.on('mouseup', onUp);
    map.on('touchend', onUp);
    window.addEventListener('keydown', onKey);
    return () => {
      map.off('click', onClick);
      map.off('dblclick', onDbl);
      map.off('mousemove', onMove);
      map.off('mousedown', onDown);
      map.off('touchstart', onDown);
      map.off('touchmove', onMove as never);
      map.off('mouseup', onUp);
      map.off('touchend', onUp);
      window.removeEventListener('keydown', onKey);
      canvas.style.cursor = '';
      if (embedded) delete canvas.dataset.drawing;
      map.doubleClickZoom.enable();
      map.dragPan.enable();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, tool]);

  // Clicar numa cerca salva a seleciona para editar.
  useEffect(() => {
    if (!map || !ready || tool || !canEdit) return;
    const onClick = (e: maplibregl.MapMouseEvent) => {
      const hit = map.queryRenderedFeatures(e.point, { layers: ['fences-fill'] })[0];
      const f = hit && live.current.fences.find(x => x.id === hit.properties?.id);
      if (!f || live.current.edit || map.getCanvas().dataset.drawing === '1') return; // desenhando um trajeto: o clique é do trajeto
      // Popup: quem está dentro da cerca agora; "Editar" abre o formulário.
      const box = document.createElement('div');
      const title = document.createElement('strong');
      title.textContent = f.name;
      const kind = document.createElement('div');
      kind.textContent = KIND_LABEL[f.kind];
      box.append(title, kind);
      const list = live.current.assetsIn?.(f.id) ?? [];
      const head = document.createElement('div');
      head.className = 'map-pop-head';
      head.textContent = list.length ? `${list.length} ativo(s) aqui agora` : 'Nenhum ativo aqui agora';
      box.append(head);
      if (list.length) {
        const ul = document.createElement('ul');
        ul.className = 'map-pop-list';
        for (const x of list.slice(0, 12)) {
          const li = document.createElement('li');
          const b = document.createElement('button');
          b.type = 'button';
          b.textContent = `${x.id} · ${x.name} (${x.stageLabel}, ${x.since})`;
          b.onclick = () => live.current.onOpenAsset?.(x.id);
          li.append(b);
          ul.append(li);
        }
        box.append(ul);
      }
      const ed = document.createElement('button');
      ed.type = 'button';
      ed.className = 'btn btn-secondary';
      ed.textContent = 'Editar cerca';
      const popup = new maplibregl.Popup({ closeButton: true, maxWidth: '340px' }).setLngLat(e.lngLat).setDOMContent(box).addTo(map);
      ed.onclick = () => {
        popup.remove();
        setEdit({ id: f.id, name: f.name, kind: f.kind, shape: f.shape, supplierId: f.supplierId });
      };
      // Excluir a cerca direto do popup. O ponto da oficina no mapa não some junto: ele tem o próprio "Remover oficina".
      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'btn btn-secondary';
      del.textContent = 'Excluir cerca';
      del.onclick = () => {
        const aviso = f.kind === 'oficina' ? ' O ponto da oficina continua no mapa; para tirá-lo, clique nele e escolha Remover oficina.' : '';
        if (!window.confirm(`Excluir a cerca ${f.name}?${aviso}`)) return;
        popup.remove();
        live.current.onChange(live.current.fences.filter(x => x.id !== f.id));
      };
      box.append(ed, del);
    };
    map.on('click', onClick);
    return () => void map.off('click', onClick);
  }, [map, ready, tool, canEdit]);

  const save = () => {
    if (!edit || !edit.name.trim() || !validShape(edit.shape)) return;
    if (edit.kind === 'oficina' && !edit.supplierId) return; // cerca de oficina sempre ligada a uma oficina
    let supplierId = edit.supplierId;
    if (edit.kind === 'oficina' && supplierId === NEW_SUP) {
      // Oficina que ainda não existe no cadastro: cria o fornecedor no centro da cerca e liga a cerca a ele.
      const n = edit.newSup;
      if (!n || !n.name.trim() || !n.city.trim() || !onNewSupplier) return;
      const c = centerOf(edit.shape);
      supplierId = `SUP-${Date.now().toString(36)}`;
      onNewSupplier({ id: supplierId, name: n.name.trim(), city: n.city.trim(), uf: n.uf, contact: n.contact.trim(), email: '', phone: '', lat: c.lat, lng: c.lng });
    }
    const f: Fence = { id: edit.id ?? `cerca-${Date.now().toString(36)}`, name: edit.name.trim(), kind: edit.kind, shape: edit.shape, ...(edit.kind === 'oficina' && supplierId ? { supplierId } : {}) };
    onChange(edit.id ? fences.map(x => (x.id === f.id ? f : x)) : [...fences, f]);
    const to = returnTo.current;
    cancel();
    if (to) nav(to);
  };
  const remove = () => {
    if (edit?.id) onChange(fences.filter(x => x.id !== edit.id));
    cancel();
  };

  if (!canEdit) return null;
  const tools: { id: Tool; label: string; icon: ReactElement }[] = [
    { id: 'polygon', label: 'Polígono', icon: <Hexagon size={18} aria-hidden /> },
    { id: 'freehand', label: 'Mão livre', icon: <Pencil size={18} aria-hidden /> },
    { id: 'circle', label: 'Círculo', icon: <Circle size={18} aria-hidden /> },
  ];
  const toolButtons = (
    <div className="fence-row">
      {tools.map(t => (
        <button key={t.id} type="button" className={`btn btn-secondary ${tool === t.id ? 'on' : ''}`} aria-pressed={tool === t.id} onClick={() => { cancel(); setTool(t.id); }}>
          {t.icon} {t.label}
        </button>
      ))}
    </div>
  );
  const drawing = tool && (
    <>
      <p className="fence-hint">{TOOL_HINT[tool]}</p>
      <div className="fence-row">
        {tool === 'polygon' && (
          <>
            <button type="button" className="btn btn-secondary" disabled={!pts.length} onClick={() => setPts(l => l.slice(0, -1))}><Undo2 size={18} aria-hidden /> Desfazer ponto</button>
            <button type="button" className="btn btn-primary" disabled={pts.length < 3} onClick={() => finish({ type: 'polygon', points: pts })}><Check size={18} aria-hidden /> Fechar cerca</button>
          </>
        )}
        <button type="button" className="btn btn-ghost" onClick={cancel}><X size={18} aria-hidden /> Cancelar (Esc)</button>
      </div>
    </>
  );
  if (embedded)
    return (
      <div className="fence-embed" role="group" aria-label="Cerca virtual da oficina">
        {toolButtons}
        {drawing}
        {edit && (
          <>
            {edit.shape.type === 'circle' && (
              <label>Raio (metros)<input className="input" type="number" min={10} max={200000} value={Math.round(edit.shape.radiusM)} onChange={e => edit.shape.type === 'circle' && setEdit({ ...edit, shape: { ...edit.shape, radiusM: Number(e.target.value) } })} /></label>
            )}
            <p className="fence-hint">Cerca desenhada. {edit.shape.type === 'polygon' ? 'Arraste os pontos brancos para ajustar o contorno.' : 'Arraste o ponto branco para mover o centro.'} Ela é salva junto com a oficina.</p>
            <div className="fence-row"><button type="button" className="btn btn-secondary" onClick={cancel}><Trash2 size={18} aria-hidden /> Apagar cerca</button></div>
          </>
        )}
      </div>
    );
  return (
    <FloatingPanel id="cercas" title={`Cercas virtuais (${fences.length})`} icon={<PenTool size={18} aria-hidden />} className="fence-panel" corner="tl" reopenLabel="Abrir painel de cercas virtuais" escCloses={!tool && !edit} onClose={cancel}>
      {!edit && toolButtons}
      {drawing}
      {edit && (
        <form className="fence-form" onSubmit={e => { e.preventDefault(); save(); }}>
          <label>Nome da cerca<input value={edit.name} maxLength={40} required autoFocus onChange={e => setEdit({ ...edit, name: e.target.value })} placeholder="Ex.: Usina Chapadão do Céu" /></label>
          <label>Tipo
            <select value={edit.kind} disabled={lockKind.current} onChange={e => setEdit({ ...edit, kind: e.target.value as FenceKind })}>
              {(Object.keys(KIND_LABEL) as FenceKind[]).map(k => <option key={k} value={k}>{KIND_LABEL[k]}</option>)}
            </select>
          </label>
          <p className="fence-hint" id="tipo-desc">{TYPE_HELP[edit.kind]}</p>
          {edit.kind === 'oficina' && (
            <label>Oficina do cadastro (obrigatória)
              <select required value={edit.supplierId ?? ''} onChange={e => {
                if (e.target.value === NEW_SUP) return setEdit({ ...edit, supplierId: NEW_SUP, newSup: edit.newSup ?? { name: edit.name.replace(/^Oficina /, ''), city: '', uf: 'SP', contact: '' } });
                const sp = suppliers.find(x => x.id === e.target.value);
                setEdit({ ...edit, newSup: undefined, supplierId: sp?.id, name: sp && (!edit.name.trim() || edit.name.startsWith('Oficina ')) ? `Oficina ${sp.name}`.slice(0, 40) : edit.name });
              }}>
                <option value="">Escolha a oficina</option>
                {onNewSupplier && <option value={NEW_SUP}>+ Nova oficina (cadastrar com esta cerca)</option>}
                {suppliers.map(sp => <option key={sp.id} value={sp.id}>{sp.name}</option>)}
              </select>
              {!edit.supplierId && <span className="fence-warn">A cerca de oficina precisa estar ligada a uma oficina do cadastro.</span>}
            </label>
          )}
          {edit.kind === 'oficina' && edit.supplierId === NEW_SUP && edit.newSup && (
            <>
              <label>Nome do lugar (oficina)<input value={edit.newSup.name} maxLength={40} required onChange={e => setEdit({ ...edit, newSup: { ...edit.newSup!, name: e.target.value } })} placeholder="Ex.: USP, Oficina São José" /></label>
              <label>Cidade<input value={edit.newSup.city} maxLength={40} required onChange={e => setEdit({ ...edit, newSup: { ...edit.newSup!, city: e.target.value } })} placeholder="Ex.: São Paulo" /></label>
              <label>UF
                <select value={edit.newSup.uf} onChange={e => setEdit({ ...edit, newSup: { ...edit.newSup!, uf: e.target.value } })}>{UFS.map(u => <option key={u}>{u}</option>)}</select>
              </label>
              <label>Contato (opcional)<input value={edit.newSup.contact} maxLength={60} onChange={e => setEdit({ ...edit, newSup: { ...edit.newSup!, contact: e.target.value } })} placeholder="Nome ou telefone" /></label>
              <p className="fence-hint">A cidade e a UF vêm do endereço do centro da cerca; corrija se precisar. A oficina nova fica nesse centro e passa a aparecer no cadastro de ativos.</p>
            </>
          )}
          {edit.shape.type === 'circle' && (
            <label>Raio (metros)<input type="number" min={10} max={200000} value={Math.round(edit.shape.radiusM)} onChange={e => edit.shape.type === 'circle' && setEdit({ ...edit, shape: { ...edit.shape, radiusM: Number(e.target.value) } })} /></label>
          )}
          <p className="fence-hint">{edit.shape.type === 'polygon' ? 'Arraste os pontos brancos para ajustar o contorno.' : 'Arraste o ponto branco para mover o centro.'}</p>
          <div className="fence-row">
            <button type="submit" className="btn btn-primary" disabled={!edit.name.trim() || !validShape(edit.shape) || (edit.kind === 'oficina' && (!edit.supplierId || (edit.supplierId === NEW_SUP && (!edit.newSup?.name.trim() || !edit.newSup?.city.trim()))))}><Check size={18} aria-hidden /> Salvar cerca</button>
            {edit.id && <button type="button" className="btn btn-secondary" onClick={remove}><Trash2 size={18} aria-hidden /> Remover</button>}
            <button type="button" className="btn btn-ghost" onClick={cancel}><X size={18} aria-hidden /> Cancelar</button>
          </div>
        </form>
      )}
      {!tool && !edit && fences.length > 0 && <p className="fence-hint">Clique numa cerca para ver os ativos que estão nela e editar.</p>}
    </FloatingPanel>
  );
}
