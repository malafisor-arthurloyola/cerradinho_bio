import { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { Loader2, MapPin, Search } from 'lucide-react';
import { searchPlaces } from './nominatim';
import type { Place } from './nominatim';

export type Point = { lat: number; lng: number };

/**
 * Escolhe a localização de uma oficina: busca por lugar (cidade, rua, fazenda) ou clique no mapa.
 * O ponto vira um pino arrastável. Sem rede, o mapa e a busca ficam indisponíveis, mas o cadastro segue.
 */
export function LocationPicker({ value, onChange, center = { lat: -16, lng: -49.6 }, height = 300, onMap }: { value: Point | null; onChange: (p: Point) => void; center?: Point; height?: number; onMap?: (m: maplibregl.Map | null) => void }) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const pin = useRef<maplibregl.Marker | null>(null);
  const cb = useRef(onChange);
  cb.current = onChange;
  const [q, setQ] = useState('');
  const [places, setPlaces] = useState<Place[]>([]);
  const [state, setState] = useState<'idle' | 'loading' | 'none' | 'error'>('idle');
  const ctl = useRef<AbortController | null>(null);
  const [failed, setFailed] = useState(false);

  const place = (p: Point, fly = false) => {
    const m = map.current;
    if (!m) return;
    if (!pin.current) {
      const node = document.createElement('div');
      node.className = 'loc-pin';
      pin.current = new maplibregl.Marker({ element: node, draggable: true, anchor: 'center' }).setLngLat([p.lng, p.lat]).addTo(m);
      pin.current.on('dragend', () => { const l = pin.current!.getLngLat(); cb.current({ lat: l.lat, lng: l.lng }); });
    } else pin.current.setLngLat([p.lng, p.lat]);
    if (fly) m.flyTo({ center: [p.lng, p.lat], zoom: Math.max(m.getZoom(), 14), duration: 700 });
  };

  useEffect(() => {
    if (!el.current) return;
    try {
      const m = new maplibregl.Map({
        container: el.current,
        style: { version: 8, sources: { osm: { type: 'raster', tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'], tileSize: 256, attribution: '© OpenStreetMap' } }, layers: [{ id: 'osm', type: 'raster', source: 'osm', paint: { 'raster-saturation': -0.6 } }] },
        center: [(value ?? center).lng, (value ?? center).lat],
        zoom: value ? 14 : 5,
        attributionControl: { compact: true },
      });
      m.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
      m.on('click', e => { if (m.getCanvas().dataset.drawing === '1') return; const p = { lat: e.lngLat.lat, lng: e.lngLat.lng }; place(p); cb.current(p); });
      map.current = m;
      if (value) place(value);
      onMap?.(m);
      return () => { onMap?.(null); ctl.current?.abort(); m.remove(); map.current = null; pin.current = null; };
    } catch {
      setFailed(true);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const search = async () => {
    if (q.trim().length < 3) return;
    ctl.current?.abort();
    const c = (ctl.current = new AbortController());
    setState('loading');
    try {
      const r = await searchPlaces(q, c.signal);
      if (c.signal.aborted) return;
      setPlaces(r);
      setState(r.length ? 'idle' : 'none');
    } catch {
      if (!c.signal.aborted) setState('error');
    }
  };
  const pick = (p: Place) => { setPlaces([]); const pt = { lat: p.lat, lng: p.lng }; place(pt, true); onChange(pt); };

  if (failed) return <p className="muted">Este navegador não abriu o mapa. A oficina fica no centro do estado até você informar o endereço.</p>;
  return (
    <div className="loc-picker">
      <div className="loc-search" role="search">
        <Search size={18} aria-hidden />
        <input value={q} onChange={e => setQ(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); void search(); } }} placeholder="Buscar o endereço ou a cidade da oficina" aria-label="Buscar o local da oficina" />
        <button type="button" className="btn btn-secondary" onClick={() => void search()} disabled={state === 'loading'}>{state === 'loading' ? <Loader2 size={18} className="spin" aria-hidden /> : 'Buscar'}</button>
      </div>
      {(places.length > 0 || state === 'none' || state === 'error') && (
        <ul className="loc-results" aria-label="Resultados da busca">
          {places.map(p => <li key={p.id}><button type="button" onClick={() => pick(p)}><MapPin size={18} aria-hidden /> <span>{p.name}</span></button></li>)}
          {state === 'none' && <li className="loc-msg">Nenhum lugar encontrado.</li>}
          {state === 'error' && <li className="loc-msg">Não foi possível buscar agora. Clique no mapa para marcar o local.</li>}
        </ul>
      )}
      <div ref={el} className="loc-map" style={{ height }} role="application" aria-label="Mapa para marcar a localização da oficina" />
      <p className="muted loc-hint">{value ? `Local marcado: ${value.lat.toFixed(5)}, ${value.lng.toFixed(5)}. Arraste o pino para ajustar.` : 'Busque o endereço ou clique no mapa para marcar o local da oficina.'}</p>
    </div>
  );
}
