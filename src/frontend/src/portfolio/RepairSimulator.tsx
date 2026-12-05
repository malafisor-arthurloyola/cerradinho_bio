import { Hammer } from 'lucide-react';
import { usePortfolio } from './store';
import { dueRemaining, legalRemaining } from './logic';
import { isScenarioAsset } from './scenario';
import type { PortfolioAsset } from './types';

const LABEL = { iniciado: 'Reparo iniciado', andamento: 'Reparo em andamento', concluido: 'Reparo concluído' } as const;

/** Simula o reparo e a passagem dos dias num ativo de teste que está na oficina. Não aparece em ativos reais. */
export function RepairSimulator({ asset }: { asset: PortfolioAsset }) {
  const { state, dispatch } = usePortfolio();
  if (!isScenarioAsset(asset.id) || asset.stage !== 'oficina') return null;
  const legal = legalRemaining(asset, state.now, state.suppliers);
  const due = dueRemaining(asset, state.now);
  const go = (step: 'iniciar' | 'andamento' | 'concluir' | 'dias', days?: number) => dispatch({ type: 'simulate_repair', id: asset.id, step, days });
  return (
    <section className="pp-section" aria-labelledby="sim-reparo">
      <h2 id="sim-reparo"><Hammer size={18} /> Simular reparo (ativo de teste)</h2>
      <p className="muted">Estado do reparo: <b>{asset.repairSim ? LABEL[asset.repairSim] : 'ainda não iniciado'}</b>. Prazo combinado: {due === null ? '—' : due < 0 ? `${-due} dia(s) de atraso` : `${due} dia(s) restantes`} · prazo legal: {legal === null ? '—' : `${legal} dia(s) restantes`}.</p>
      <div className="fence-row">
        <button type="button" className="btn btn-secondary" onClick={() => go('iniciar')}>Iniciar reparo</button>
        <button type="button" className="btn btn-secondary" onClick={() => go('andamento')}>Em andamento</button>
        <button type="button" className="btn btn-secondary" onClick={() => go('dias', 1)}>+1 dia</button>
        <button type="button" className="btn btn-secondary" onClick={() => go('dias', 7)}>+7 dias</button>
        <button type="button" className="btn btn-secondary" onClick={() => go('dias', 30)}>+30 dias</button>
        <button type="button" className="btn btn-primary" onClick={() => go('concluir')}>Concluir reparo</button>
      </div>
      <p className="muted">Avançar os dias empurra as datas para trás e confere os prazos (30 e 15 dias do prazo legal e o combinado com a oficina). Depois de concluir, saia da USP: a cerca detecta e o ativo vira "Voltando".</p>
    </section>
  );
}
