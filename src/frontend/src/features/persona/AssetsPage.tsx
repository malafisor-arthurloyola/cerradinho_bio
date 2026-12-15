import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { usePortfolio } from '@/portfolio/store';
import { useCurrentPersona } from '@/portfolio/ui';
import { STAGES, isOpen, ownerOf, personaName, sortByAttention, supplierOf } from '@/portfolio/logic';
import type { Persona, Stage } from '@/portfolio/types';
import { AssetRows } from './PcmHome';

export function AssetsPage() {
  const persona = useCurrentPersona();
  return <PersonaAssets key={persona} persona={persona} />;
}

function PersonaAssets({ persona }: { persona: Persona }) {
  const { state } = usePortfolio();
  const [params, setParams] = useSearchParams();
  const [stage, setStage] = useState<Stage | ''>('');
  const [limit, setLimit] = useState(25);
  const q = params.get('q') ?? '';
  const mine = useMemo(() => state.assets.filter(a => isOpen(a) && ownerOf(a) === persona), [state.assets, persona]);
  const stages = STAGES.filter(step => mine.some(asset => asset.stage === step.id));
  const activeStage = stages.some(step => step.id === stage) ? stage : '';
  const list = useMemo(() => {
    let xs = mine;
    if (activeStage) xs = xs.filter(a => a.stage === activeStage);
    const t = q.trim().toLowerCase();
    if (t) xs = xs.filter(a => [a.name, a.id, a.tag ?? '', a.om, a.remittance?.number ?? '', a.returnInvoice?.number ?? '', supplierOf(a, state.suppliers)?.name ?? ''].some(v => v.toLowerCase().includes(t)));
    return sortByAttention(xs, state.now, state.suppliers);
  }, [state.now, state.suppliers, mine, activeStage, q]);

  return (
    <div className="pp">
      <header className="pp-hero">
        <div>
          <p className="eyebrow">Ativos</p>
          <h1>Acompanhe cada ativo do envio ao retorno</h1>
          <p className="lead">Ativos sob responsabilidade de {personaName[persona]}. Abra um ativo para ver a trajetória completa.</p>
        </div>
        {persona === 'pcm' && <Link className="btn btn-primary btn-lg" to="/ativos/novo"><Plus size={20} /> Novo envio</Link>}
      </header>
      <section className="pp-section">
        <div className="filters">
          <select className="input" value={activeStage} onChange={e => { setStage(e.target.value as Stage | ''); setLimit(25); }} aria-label="Etapa">
            <option value="">Todas as etapas</option>
            {stages.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
          <input className="input grow" value={q} onChange={e => { setParams(e.target.value ? { q: e.target.value } : {}, { replace: true }); setLimit(25); }} placeholder="Buscar ativo, TAG, OM, NF ou oficina" aria-label="Buscar" />
        </div>
        {list.length > 0 ? (
          <>
            <p className="muted">{list.length} {list.length === 1 ? 'ativo' : 'ativos'}</p>
            <AssetRows assets={list.slice(0, limit)} showOwner={false} />
          </>
        ) : (
          <p className="muted empty" role="status">{mine.length
            ? 'Nenhum ativo encontrado com os filtros atuais.'
            : `Nenhum ativo sob responsabilidade de ${personaName[persona]} neste momento.`}</p>
        )}
        {list.length > limit && <button type="button" className="btn btn-secondary more" onClick={() => setLimit(limit + 25)}>Mostrar mais</button>}
      </section>
    </div>
  );
}
