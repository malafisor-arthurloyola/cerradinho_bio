import { useNavigate } from 'react-router-dom';
import { Info, PenTool } from 'lucide-react';
import { expectation } from './geoAutomation';
import { usePortfolio } from './store';
import type { PortfolioAsset } from './types';

export const PENDING_FENCE_KEY = 'guaratracking.criar-cerca';
export type FenceRequest = { kind: 'usina' | 'oficina'; supplierId?: string; supplierName?: string; lat?: number; lng?: number; lockKind?: boolean; returnTo?: string };

/** Explica o que falta para a etapa do ativo mudar sozinha e oferece criar a cerca que falta. */
export function ExpectationNote({ asset, onMap = false }: { asset: PortfolioAsset; onMap?: boolean }) {
  const { state, fences } = usePortfolio();
  const nav = useNavigate();
  const ex = expectation(asset, fences, state.suppliers);
  const create = () => {
    if (!ex.missing) return;
    const sup = state.suppliers.find(s => s.id === ex.missing!.supplierId);
    const req: FenceRequest = { ...ex.missing, lat: sup?.lat, lng: sup?.lng };
    try {
      sessionStorage.setItem(PENDING_FENCE_KEY, JSON.stringify(req));
    } catch {
      /* sem armazenamento: o evento abaixo cobre a tela do mapa */
    }
    window.dispatchEvent(new CustomEvent('gt:criar-cerca', { detail: req }));
    if (!onMap) nav('/onde-estao');
  };
  return (
    <div className="expect-note" role="note">
      <p><Info size={18} aria-hidden /> {ex.text}</p>
      {ex.missing && (
        <button type="button" className="btn btn-secondary" onClick={create}>
          <PenTool size={18} aria-hidden /> {ex.missing.kind === 'oficina' ? 'Criar cerca de oficina para este ativo' : 'Criar cerca de usina'}
        </button>
      )}
    </div>
  );
}
