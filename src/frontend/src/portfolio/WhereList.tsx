import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type maplibregl from 'maplibre-gl';
import { Building2, Crosshair, MapPin, Radio, Search, Truck, WifiOff } from 'lucide-react';
import { stageLabel } from './logic';
import { usePortfolio } from './store';
import { ago, whereIs, type PlaceKind } from './whereIs';
import type { PortfolioAsset } from './types';

const ICON: Record<PlaceKind, typeof MapPin> = { cerca: MapPin, oficina: Building2, usina: Building2, transito: Truck, sem_sinal: WifiOff, sem_posicao: Radio };
const FILTERS: { id: 'todos' | PlaceKind; label: string }[] = [
  { id: 'todos', label: 'Todos' },
  { id: 'usina', label: 'Na usina' },
  { id: 'oficina', label: 'Em oficina' },
  { id: 'cerca', label: 'Em cerca' },
  { id: 'transito', label: 'Em trânsito' },
  { id: 'sem_sinal', label: 'Sem sinal' },
];

/** "Onde está": cada ativo com o local atual em texto, filtro por lugar e atalho para ver no mapa. */
export function WhereList({ assets, map }: { assets: PortfolioAsset[]; map: maplibregl.Map | null }) {
  const { state, fences } = usePortfolio();
  const nav = useNavigate();
  const [filter, setFilter] = useState<'todos' | PlaceKind>('todos');
  const [q, setQ] = useState('');
  const rows = useMemo(
    () => assets.map(asset => ({ asset, where: whereIs(asset, fences, state.suppliers, state.now) })),
    [assets, fences, state.suppliers, state.now],
  );
  const count = (k: 'todos' | PlaceKind) => (k === 'todos' ? rows.length : rows.filter(r => r.where.kind === k).length);
  const shown = rows
    .filter(r => (filter === 'todos' ? true : r.where.kind === filter))
    .filter(r => !q.trim() || `${r.asset.id} ${r.asset.name} ${r.where.text}`.toLowerCase().includes(q.trim().toLowerCase()))
    .slice(0, 60);

  return (
    <section className="where-list" aria-labelledby="onde-esta">
      <div className="where-head">
        <h2 id="onde-esta">Onde está cada ativo</h2>
        <label className="where-search"><Search size={18} aria-hidden /><input value={q} onChange={e => setQ(e.target.value)} placeholder="Buscar ativo ou lugar" aria-label="Buscar ativo ou lugar" /></label>
      </div>
      <div className="where-filters" role="group" aria-label="Filtrar por lugar">
        {FILTERS.map(f => (
          <button key={f.id} type="button" aria-pressed={filter === f.id} className={filter === f.id ? 'on' : ''} onClick={() => setFilter(f.id)}>
            {f.label} <span className="mono">{count(f.id)}</span>
          </button>
        ))}
      </div>
      <ul>
        {shown.map(({ asset, where }) => {
          const Icon = ICON[where.kind];
          return (
            <li key={asset.id} className={`where-row k-${where.kind}`}>
              <Icon size={20} aria-hidden />
              <button type="button" className="where-main" onClick={() => nav(`/ativos/${asset.id}`)}>
                <strong>{asset.id} · {asset.name}</strong>
                <span>{where.text}</span>
                <span className="muted">{stageLabel(asset.stage)}{where.since && where.since !== asset.lastSignalAt ? ` · aqui ${ago(where.since, state.now)}` : ''} · último sinal {ago(asset.lastSignalAt, state.now)}</span>
              </button>
              {asset.position && map && (
                <button type="button" className="icon-btn" aria-label={`Ver ${asset.name} no mapa`} onClick={() => { map.flyTo({ center: [asset.position!.lng, asset.position!.lat], zoom: Math.max(map.getZoom(), 12), duration: 800 }); map.getContainer().scrollIntoView({ block: 'center', behavior: 'smooth' }); }}>
                  <Crosshair size={20} aria-hidden />
                </button>
              )}
            </li>
          );
        })}
        {!shown.length && <li className="where-empty">Nenhum ativo neste filtro.</li>}
      </ul>
    </section>
  );
}
