import { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import { Crosshair, Layers, Loader2, MapPin, Search, X } from 'lucide-react';
import { usePortfolio } from './store';
import { stageLabel } from './logic';
import { PLANT } from './seed';
import type { PortfolioAsset } from './types';

type Place = { id: number; name: string; box?: [number, number, number, number]; lat: number; lng: number };
type Base = 'mapa' | 'satelite';
const MIN_GAP_MS = 1100; // Nominatim: no máximo 1 consulta por segundo

/** Busca de lugar (Nominatim/OSM, sem chave) e alternador Mapa/Satélite (Esri World Imagery). */
export function MapControls({ map, assets = [] }: { map: maplibregl.Map | null; assets?: PortfolioAsset[] }) {
  const { state: pf } = usePortfolio();
  const [q, setQ] = useState('');
  const [places, setPlaces] = useState<Place[]>([]);
  const [state, setState] = useState<'idle' | 'loading' | 'none' | 'error'>('idle');
  const [open, setOpen] = useState(false);
  const [base, setBase] = useState<Base>('mapa');
  const last = useRef(0);
  const ctl = useRef<AbortController | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const search = async (text: string) => {
    const term = text.trim();
    if (term.length < 3) return;
    ctl.current?.abort();
    const c = (ctl.current = new AbortController());
    const wait = Math.max(0, last.current + MIN_GAP_MS - Date.now());
    setState('loading');
    setOpen(true);
    await new Promise(r => setTimeout(r, wait));
    if (c.signal.aborted) return;
    last.current = Date.now();
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(term)}&countrycodes=br&limit=5&accept-language=pt-BR`;
      const res = await fetch(url, { signal: c.signal, headers: { 'Accept-Language': 'pt-BR' } });
      if (!res.ok) throw new Error(String(res.status));
      const rows = (await res.json()) as { place_id: number; display_name: string; lat: string; lon: string; boundingbox?: string[] }[];
      setPlaces(
        rows.map(r => ({
          id: r.place_id,
          name: r.display_name,
          lat: Number(r.lat),
          lng: Number(r.lon),
          box: r.boundingbox ? ([Number(r.boundingbox[2]), Number(r.boundingbox[0]), Number(r.boundingbox[3]), Number(r.boundingbox[1])] as [number, number, number, number]) : undefined,
        })),
      );
      setState(rows.length ? 'idle' : 'none');
    } catch (e) {
      if (!c.signal.aborted) setState('error');
    }
  };

  // Digitar dispara a busca depois de 700 ms parado; Enter dispara na hora.
  const onType = (v: string) => {
    setQ(v);
    clearTimeout(timer.current);
    if (v.trim().length < 3) {
      setPlaces([]);
      setState('idle');
      return;
    }
    timer.current = setTimeout(() => void search(v), 700);
  };
  useEffect(() => () => { clearTimeout(timer.current); ctl.current?.abort(); }, []);

  const go = (p: Place) => {
    setOpen(false);
    if (!map) return;
    if (p.box) map.fitBounds([[p.box[0], p.box[1]], [p.box[2], p.box[3]]], { padding: 40, maxZoom: 17, duration: 900 });
    else map.flyTo({ center: [p.lng, p.lat], zoom: 15, duration: 900 });
  };

  const pick = (b: Base) => {
    setBase(b);
    if (!map) return;
    map.setLayoutProperty('osm', 'visibility', b === 'mapa' ? 'visible' : 'none');
    map.setLayoutProperty('sat', 'visibility', b === 'satelite' ? 'visible' : 'none');
  };

  // Localizar ativo: voa até onde ele está (posição do dispositivo, oficina ou usina) e diz a etapa.
  const locate = (id: string) => {
    const a = assets.find(x => x.id === id);
    if (!a || !map) return;
    const sup = pf.suppliers.find(x => x.id === a.supplierId);
    const where = a.position ?? (a.stage === 'oficina' && sup ? { lat: sup.lat, lng: sup.lng, label: `${sup.name}, ${sup.city}/${sup.uf}` } : a.stage === 'na_usina' || a.stage === 'aguardando_coleta' ? { lat: PLANT.lat, lng: PLANT.lng, label: PLANT.label } : null);
    if (!where) return;
    map.flyTo({ center: [where.lng, where.lat], zoom: Math.max(map.getZoom(), 11), duration: 900 });
    const box = document.createElement('div');
    const t = document.createElement('strong');
    t.textContent = `${a.id} · ${a.name}`;
    const d = document.createElement('div');
    d.textContent = `${stageLabel(a.stage)} · ${where.label}`;
    box.append(t, d);
    new maplibregl.Popup({ closeButton: true, offset: 10 }).setLngLat([where.lng, where.lat]).setDOMContent(box).addTo(map);
  };

  return (
    <div className="map-top">
      <div className="map-search" role="search">
        <form onSubmit={e => { e.preventDefault(); clearTimeout(timer.current); void search(q); }}>
          <Search size={18} aria-hidden />
          <input
            type="search"
            value={q}
            onChange={e => onType(e.target.value)}
            onFocus={() => places.length && setOpen(true)}
            onKeyDown={e => e.key === 'Escape' && setOpen(false)}
            placeholder="Buscar lugar (cidade, rua, fazenda)"
            aria-label="Buscar lugar no mapa"
          />
          {state === 'loading' ? <Loader2 size={18} className="spin" aria-label="Buscando" /> : q && <button type="button" className="icon-btn" aria-label="Limpar busca" onClick={() => { setQ(''); setPlaces([]); setOpen(false); }}><X size={18} aria-hidden /></button>}
        </form>
        {open && (
          <ul className="map-results" aria-label="Resultados da busca">
            {places.map(p => (
              <li key={p.id}><button type="button" onClick={() => go(p)}><MapPin size={18} aria-hidden /> <span>{p.name}</span></button></li>
            ))}
            {state === 'none' && <li className="map-results-msg">Nenhum lugar encontrado.</li>}
            {state === 'error' && <li className="map-results-msg">Não foi possível buscar agora. Tente de novo em instantes.</li>}
            {state === 'loading' && !places.length && <li className="map-results-msg">Buscando…</li>}
          </ul>
        )}
      </div>
      <label className="map-locate">
        <Crosshair size={18} aria-hidden />
        <select aria-label="Localizar ativo no mapa" value="" onChange={e => locate(e.target.value)}>
          <option value="">Onde está o ativo…</option>
          {assets.filter(a => a.tag).slice(0, 120).map(a => <option key={a.id} value={a.id}>{a.id} · {a.name} ({stageLabel(a.stage)})</option>)}
        </select>
      </label>
      <div className="map-layers" role="group" aria-label="Camada do mapa">
        <Layers size={18} aria-hidden />
        {(['mapa', 'satelite'] as Base[]).map(b => (
          <button key={b} type="button" aria-pressed={base === b} className={base === b ? 'on' : ''} onClick={() => pick(b)}>{b === 'mapa' ? 'Mapa' : 'Satélite'}</button>
        ))}
      </div>
    </div>
  );
}
