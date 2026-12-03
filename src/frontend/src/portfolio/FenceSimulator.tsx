import { useEffect, useRef, useState } from 'react';
import { Navigation } from 'lucide-react';
import { centerOf } from './geofence';
import type { LatLng } from './geofence';
import { isOpen, stageLabel } from './logic';
import { usePortfolio } from './store';
import { PLANT } from './seed';

type Spot = 'usina' | 'estrada' | 'oficina' | 'outra';

/** Simula o ativo andando: manda 3 leituras seguidas por ponto, como o GNSS faria, e mostra a etapa mudando. */
export function FenceSimulator() {
  const { state, fences, dispatch } = usePortfolio();
  const [id, setId] = useState('');
  const [busy, setBusy] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const open = state.assets.filter(a => isOpen(a) && a.tag && a.stage !== 'planejamento');
  const asset = state.assets.find(a => a.id === id) ?? null;
  const last = asset?.history.find(h => h.who === 'Sistema (cerca)');

  const usina = fences.find(f => f.kind === 'usina');
  const oficinas = fences.filter(f => f.kind === 'oficina');
  const mine = asset ? oficinas.find(f => f.supplierId === asset.supplierId) ?? oficinas.find(f => !f.supplierId) : undefined;
  const other = asset ? oficinas.find(f => f.supplierId && f.supplierId !== asset.supplierId) : undefined;
  const usinaAt: LatLng = usina ? centerOf(usina.shape) : { lat: PLANT.lat, lng: PLANT.lng };
  const spots: Record<Spot, LatLng | null> = {
    usina: usina ? usinaAt : null,
    oficina: mine ? centerOf(mine.shape) : null,
    outra: other ? centerOf(other.shape) : null,
    estrada: usina && (mine ?? oficinas[0]) ? mid(usinaAt, centerOf((mine ?? oficinas[0]).shape)) : usina ? { lat: usinaAt.lat + 0.03, lng: usinaAt.lng } : null,
  };
  const labels: Record<Spot, string> = { usina: 'Dentro da usina', estrada: 'Na estrada', oficina: 'Dentro da oficina do ativo', outra: 'Em outra oficina' };

  const go = (spot: Spot) => {
    const p = spots[spot];
    if (!asset || !p) return;
    setBusy(true);
    timers.current.forEach(clearTimeout);
    timers.current = [0, 1, 2].map(i =>
      setTimeout(() => {
        dispatch({ type: 'position', id: asset.id, lat: p.lat, lng: p.lng, fences });
        if (i === 2) setBusy(false);
      }, i * 500),
    );
  };

  if (!fences.length) return null;
  return (
    <div className="fence-sim" role="group" aria-label="Simular movimento do ativo">
      <strong><Navigation size={18} aria-hidden /> Simular movimento</strong>
      <label>Ativo
        <select value={id} onChange={e => setId(e.target.value)}>
          <option value="">Escolha um ativo</option>
          {open.slice(0, 80).map(a => <option key={a.id} value={a.id}>{a.id} · {a.name}</option>)}
        </select>
      </label>
      {asset && (
        <>
          <p className="fence-hint">Etapa: <b>{stageLabel(asset.stage)}</b>{asset.seal === 'violado' ? ' · lacre violado' : ''}</p>
          <div className="fence-row">
            {(Object.keys(spots) as Spot[]).map(k => (
              <button key={k} type="button" className="btn btn-secondary" disabled={busy || !spots[k]} title={spots[k] ? undefined : 'Desenhe a cerca correspondente'} onClick={() => go(k)}>{labels[k]}</button>
            ))}
          </div>
          <p className="fence-hint">{busy ? 'Enviando 3 leituras seguidas…' : last ? `Último evento: ${last.text}` : 'Cada botão envia 3 leituras seguidas naquele ponto.'}</p>
        </>
      )}
    </div>
  );
}

const mid = (a: LatLng, b: LatLng): LatLng => ({ lat: (a.lat + b.lat) / 2, lng: (a.lng + b.lng) / 2 });
