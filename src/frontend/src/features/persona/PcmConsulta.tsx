import { useEffect, useState, type FormEvent } from 'react';
import { Trash2 } from 'lucide-react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { dateBr, isOverdue, sortByAttention } from '@/portfolio/logic';
import { usePortfolio } from '@/portfolio/store';
import { isObserver } from '@/portfolio/observer';
import { useRemoveSupplier } from '@/portfolio/useRemoveSupplier';
import { DataState } from '@/components/domain/DataState';
import { formatDate } from '@/services/domain';
import { isMqttMode, isPhysicalEsp32 } from '@/services/runtime';
import { evidenceCycleId, evidenceOrigins, evidenceTypes, evidenceUrl, listEvidence, saveEvidence, type Evidence } from '@/services/auditEvidence';
import { useSnapshot } from '@/services/useSnapshot';

const DAY = 86_400_000;
const PERIOD = 90;

export function PcmOficinas() {
  const { state } = usePortfolio();
  const { remove: removeOficina, busyOf } = useRemoveSupplier();
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const [ranking, setRanking] = useState(false);
  const selected = state.suppliers.find(s => s.id === params.get('oficina'));
  const end = Date.parse(state.now);
  const start = end - PERIOD * DAY;
  const rows = state.suppliers.map(supplier => {
    const assets = state.assets.filter(a => a.supplierId === supplier.id);
    const inRepair = sortByAttention(assets.filter(a => a.stage === 'oficina'), state.now, state.suppliers);
    const due = inRepair.filter(a => a.dueAt && Number.isFinite(Date.parse(a.dueAt)));
    const overdue = inRepair.filter(a => isOverdue(a, state.now)).length;
    const next = due.map(a => a.dueAt!).filter(at => Date.parse(at) >= end)
      .sort((a, b) => Date.parse(a) - Date.parse(b))[0];
    const returned = assets.filter(a => {
      const actual = Date.parse(a.arrivedPlantAt ?? '');
      return actual >= start && actual <= end;
    }).sort((a, b) => Date.parse(b.arrivedPlantAt!) - Date.parse(a.arrivedPlantAt!));
    const measurable = returned.filter(a => Number.isFinite(Date.parse(a.dueAt ?? '')));
    const onTime = measurable.filter(a => Date.parse(a.arrivedPlantAt!) <= Date.parse(a.dueAt!)).length;
    return { supplier, inRepair, overdue, next, returned, measured: measurable.length, onTime };
  });
  const filtered = rows.filter(({ supplier }) =>
    `${supplier.name} ${supplier.city} ${supplier.uf}`.toLocaleLowerCase('pt-BR').includes(query.trim().toLocaleLowerCase('pt-BR')),
  ).sort((a, b) => {
    if (ranking) {
      const rateA = a.measured ? a.onTime / a.measured : -1;
      const rateB = b.measured ? b.onTime / b.measured : -1;
      if (rateA !== rateB) return rateB - rateA;
      if (a.measured !== b.measured) return b.measured - a.measured;
    }
    return a.supplier.name.localeCompare(b.supplier.name, 'pt-BR');
  });
  const detail = rows.find(row => row.supplier.id === selected?.id);

  return (
    <div className="pp">
      {detail ? (
        <>
          <header className="pp-hero">
            <div>
              <p className="eyebrow">Consulta · Oficinas</p>
              <h1>{detail.supplier.name}</h1>
              <p className="lead muted">{[detail.supplier.city, detail.supplier.uf].filter(Boolean).join(' · ') || 'Localidade não cadastrada'}</p>
            </div>
            <div className="row-gap">
              <button type="button" className="btn btn-secondary" onClick={() => setParams({})}>Voltar às oficinas</button>
              {(() => {
                const open = busyOf(detail.supplier.id);
                return (
                  <button type="button" className="btn btn-secondary" disabled={open > 0 || isObserver}
                    title={isObserver ? 'Modo consulta: remoção desabilitada' : open > 0 ? 'Há ativo em aberto com esta oficina' : 'Remover a oficina e as cercas dela'}
                    onClick={() => void removeOficina(detail.supplier.id).then(done => done && setParams({}))}>
                    <Trash2 size={18} aria-hidden /> Remover oficina
                  </button>
                );
              })()}
            </div>
          </header>
          <section className="pp-section" aria-labelledby="oficina-contato">
            <h2 id="oficina-contato">Contato e prazos</h2>
            <dl className="facts">
              <div><dt>Contato</dt><dd>{detail.supplier.contact || 'Não cadastrado'}</dd></div>
              <div><dt>E-mail</dt><dd>{detail.supplier.email ? <a className="asset-link" href={`mailto:${detail.supplier.email}`}>{detail.supplier.email}</a> : 'Não cadastrado'}</dd></div>
              <div><dt>Telefone</dt><dd>{detail.supplier.phone ? <a className="asset-link" href={`tel:${detail.supplier.phone.replace(/[^\d+]/g, '')}`}>{detail.supplier.phone}</a> : 'Não cadastrado'}</dd></div>
              <div><dt>Próximo retorno previsto</dt><dd>{dateBr(detail.next)}</dd></div>
              <div><dt>Retornos no prazo · últimos {PERIOD} dias</dt><dd>{detail.measured
                ? `${Math.round(100 * detail.onTime / detail.measured)}% · ${detail.onTime} de ${detail.measured} retornos`
                : 'Sem histórico comparável no período'}</dd></div>
            </dl>
          </section>
          <section className="pp-section" aria-labelledby="oficina-ativos">
            <div className="pp-head row-between">
              <h2 id="oficina-ativos">Ativos em reparo</h2>
              <span className="muted">{detail.inRepair.length} em reparo · {detail.overdue} em atraso</span>
            </div>
            {detail.inRepair.length ? (
              <div className="rows-wrap"><table className="rows">
                <thead><tr><th>Ativo</th><th>Chegada à oficina</th><th>Retorno previsto</th><th>Prazo</th></tr></thead>
                <tbody>{detail.inRepair.map(asset => {
                  const late = isOverdue(asset, state.now);
                  const hasDue = Number.isFinite(Date.parse(asset.dueAt ?? ''));
                  return <tr key={asset.id} className="clickable-row">
                    <td><Link className="asset-link row-link" to={`/ativos/${encodeURIComponent(asset.id)}`}>{asset.name}</Link><br /><span className="mono small muted">{asset.id}{asset.tag ? ` · ${asset.tag}` : ''}</span></td>
                    <td data-label="Chegada à oficina">{dateBr(asset.arrivedSupplierAt)}</td>
                    <td data-label="Retorno previsto">{hasDue ? dateBr(asset.dueAt) : 'A definir'}</td>
                    <td data-label="Prazo" className={late ? 'text-danger' : undefined}>{late ? 'Em atraso' : hasDue ? 'No prazo' : 'Sem prazo registrado'}</td>
                  </tr>;
                })}</tbody>
              </table></div>
            ) : <p className="muted">Nenhum ativo em reparo nesta oficina.</p>}
          </section>
          <section className="pp-section" aria-labelledby="oficina-retornos">
            <h2 id="oficina-retornos">Retornos nos últimos {PERIOD} dias</h2>
            {detail.returned.length ? <div className="rows-wrap"><table className="rows">
              <thead><tr><th>Ativo</th><th>Retorno à usina</th></tr></thead>
              <tbody>{detail.returned.map(asset => (
                <tr key={asset.id} className="clickable-row"><td><Link className="asset-link row-link" to={`/ativos/${encodeURIComponent(asset.id)}`}>{asset.name}</Link></td><td data-label="Retorno à usina">{dateBr(asset.arrivedPlantAt)}</td></tr>
              ))}</tbody>
            </table></div> : <p className="muted">Sem retornos registrados no período.</p>}
          </section>
        </>
      ) : <>
        <header className="pp-hero"><div>
          <p className="eyebrow">Consulta</p>
          <h1>Oficinas</h1>
          <p className="lead muted">Consulte os ativos em reparo e compare o cumprimento dos prazos.</p>
        </div></header>
        <section className="pp-section">
          <div className="filters">
            <div className="seg-tabs" role="group" aria-label="Visão das oficinas">
              <button type="button" className={!ranking ? 'on' : ''} aria-pressed={!ranking} onClick={() => setRanking(false)}>Todas as oficinas</button>
              <button type="button" className={ranking ? 'on' : ''} aria-pressed={ranking} onClick={() => setRanking(true)}>Desempenho</button>
            </div>
            <input className="input grow" value={query} onChange={event => setQuery(event.target.value)} aria-label="Buscar oficina ou cidade" placeholder="Buscar oficina ou cidade" />
          </div>
          {ranking && <p className="muted">Últimos {PERIOD} dias · retornos à usina com data prometida registrada.</p>}
          {!filtered.length ? <p className="muted">Nenhuma oficina encontrada.</p> : (
            <div className="rows-wrap"><table className="rows">
              <thead><tr><th>Oficina</th><th>Em reparo</th><th>Em atraso</th><th>{ranking ? 'Retornos no prazo' : 'Próximo retorno previsto'}</th></tr></thead>
              <tbody>{filtered.map(row => (
                <tr key={row.supplier.id} className="clickable-row">
                  <td><Link className="asset-link row-link" to={`?oficina=${encodeURIComponent(row.supplier.id)}`}>{row.supplier.name}</Link><br /><span className="small muted">{row.supplier.city}/{row.supplier.uf}</span></td>
                  <td data-label="Em reparo">{row.inRepair.length}</td>
                  <td data-label="Em atraso">{row.overdue}</td>
                  <td data-label={ranking ? 'Retornos no prazo' : 'Próximo retorno previsto'}>{ranking
                    ? row.measured ? `${Math.round(100 * row.onTime / row.measured)}% · ${row.onTime} de ${row.measured}` : 'Sem histórico comparável no período'
                    : dateBr(row.next)}</td>
                </tr>
              ))}</tbody>
            </table></div>
          )}
        </section>
      </>}
    </div>
  );
}

export function PcmAuditoria() {
  const snapshot = useSnapshot();
  const { hash, key } = useLocation();
  const [params] = useSearchParams();
  const assetId = params.get('ativo');
  const eventId = params.get('evento');
  const data = snapshot.data;
  const events = data?.events ?? [];
  const selected = events.find(event => event.id === eventId);
  const cycleId = evidenceCycleId(selected?.cycleId) || evidenceCycleId(params.get('ciclo'));
  const source = isPhysicalEsp32 ? 'esp32-fisico' : isMqttMode ? 'mqtt-simulado' : 'demonstracao';
  useEffect(() => {
    if (hash === '#registro-evidencia') document.getElementById('titulo-registro-evidencia')?.focus();
  }, [hash, key]);
  return (
    <div className="pp">
      <header className="pp-hero"><div><p className="eyebrow">Consulta</p><h1>Auditoria</h1><p className="lead muted">As evidências ficam disponíveis apenas neste navegador. Os registros permanecem após recarregar a página ou reconectar ao broker. Para compartilhar o material com a equipe, use um link acessível aos revisores.</p></div></header>
      <EvidencePanel key={`${cycleId}|${eventId ?? ''}`} cycleId={cycleId} source={source} eventTitle={selected?.title} eventId={selected?.id} />
      <section className="pp-section">
        <h2>Eventos da sessão</h2>
        {!data && <DataState loading={snapshot.isPending} error={snapshot.error} retry={() => void snapshot.refetch()} />}
        {data && (() => {
          const shown = events.filter(event => !assetId || event.assetId === assetId)
            .sort((a, b) => Date.parse(b.occurredAt) - Date.parse(a.occurredAt));
          return shown.length ? (
            <ul className="desk">{shown.map(event => {
              const asset = data.assets.find(a => a.id === event.assetId);
              const query = new URLSearchParams({ evento: event.id, ativo: event.assetId });
              if (event.cycleId) query.set('ciclo', event.cycleId);
              return <li key={event.id} className={asset ? 'clickable-row' : undefined}>
                <div><b>{event.title}</b><p className="small muted">{formatDate(event.occurredAt)} · {event.cycleId ?? 'Ciclo não informado'} · {event.id}</p>
                  {asset && <Link className="asset-link row-link" to={`/equipamentos/${encodeURIComponent(asset.id)}`}>{asset.name}</Link>}
                  {' '}<Link className="asset-link" to={`?${query}#registro-evidencia`}>Usar evento no registro</Link>
                </div>
              </li>;
            })}</ul>
          ) : <p className="muted">{assetId ? 'Nenhum evento desse ativo na sessão.' : 'Nenhum evento registrado nesta sessão.'}</p>;
        })()}
      </section>
    </div>
  );
}

const evidenceQueryKey = ['audit-evidence'] as const;

function EvidencePanel({ cycleId, source, eventTitle, eventId }: {
  cycleId: string;
  source: Evidence['origin'];
  eventTitle?: string;
  eventId?: string;
}) {
  const client = useQueryClient();
  const records = useQuery({ queryKey: evidenceQueryKey, queryFn: listEvidence, networkMode: 'always' });
  const [filter, setFilter] = useState('');
  const [originFilter, setOriginFilter] = useState('');
  const [draft, setDraft] = useState<Evidence>(() => ({
    cycleId, origin: source, type: 'captura-de-tela',
    recordedAt: new Date().toISOString(), testCaseId: '', reference: '',
  }));
  const save = useMutation({
    mutationFn: saveEvidence,
    networkMode: 'always',
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: evidenceQueryKey });
      setFilter('');
      setOriginFilter('');
    },
  });
  const visible = (records.data ?? [])
    .filter(item => !originFilter || item.origin === originFilter)
    .filter(item => [item.cycleId, item.testCaseId].some(id => id.toUpperCase().includes(filter.trim().toUpperCase())))
    .sort((a, b) => Date.parse(b.recordedAt) - Date.parse(a.recordedAt));

  function update<K extends keyof Evidence>(key: K, value: Evidence[K]) {
    setDraft(current => ({ ...current, [key]: value }));
    if (!save.isPending) save.reset();
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!save.isPending) save.mutate({ ...draft, eventId });
  }

  return <>
    <section className="pp-section" id="registro-evidencia" aria-labelledby="titulo-registro-evidencia">
      <h2 id="titulo-registro-evidencia" tabIndex={-1}>Registrar evidência</h2>
      {eventTitle && <p className="muted">Evento selecionado: {eventTitle}</p>}
      <form className="gt-form" onSubmit={submit}>
        <label>Origem da evidência
          <select className="input" value={draft.origin} onChange={event => update('origin', event.target.value as Evidence['origin'])}>
            {Object.entries(evidenceOrigins).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        <label>Horário da coleta (ISO 8601 com fuso)
          <input required value={draft.recordedAt} onChange={event => update('recordedAt', event.target.value)} />
        </label>
        <label>ID do ciclo
          <input maxLength={100} value={draft.cycleId} onChange={event => update('cycleId', event.target.value)} />
        </label>
        <label>Caso de teste (CT)
          <input maxLength={100} value={draft.testCaseId} onChange={event => update('testCaseId', event.target.value)} />
        </label>
        <label>Tipo de evidência
          <select className="input" value={draft.type} onChange={event => update('type', event.target.value as Evidence['type'])}>
            {Object.entries(evidenceTypes).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        <label>Link ou caminho da evidência
          <input required maxLength={500} value={draft.reference} onChange={event => update('reference', event.target.value)} />
        </label>
        <p className="full small muted">Confirme a origem do dado e informe o ciclo, o CT ou ambos. Use referências de teste fictícias ou anonimizadas.</p>
        <div className="full"><button type="submit" className="btn btn-primary" disabled={save.isPending}>{save.isPending ? 'Salvando…' : 'Salvar evidência'}</button></div>
        {save.isSuccess && <p className="full" role="status">Evidência salva neste navegador.</p>}
        {save.isError && <p className="full text-danger" role="alert">{save.error.message}</p>}
      </form>
    </section>
    <section className="pp-section" aria-labelledby="titulo-consulta-evidencias">
      <h2 id="titulo-consulta-evidencias">Evidências registradas</h2>
      <div className="filters">
        <input className="input grow" aria-label="Consultar por ciclo ou CT" placeholder="Buscar ID do ciclo ou CT" value={filter} onChange={event => setFilter(event.target.value)} />
        <label className="filter-field">Filtrar origem
          <select value={originFilter} onChange={event => setOriginFilter(event.target.value)}>
            <option value="">Todas</option>
            {Object.entries(evidenceOrigins).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
      </div>
      {records.isPending && <p role="status">Carregando evidências…</p>}
      {records.isError && <p role="alert" className="text-danger">{records.error.message}</p>}
      {records.isSuccess && !visible.length && <p className="muted">{records.data.length ? 'Nenhuma evidência corresponde aos filtros.' : 'Nenhuma evidência registrada neste navegador.'}</p>}
      {visible.length > 0 && <div className="rows-wrap"><table className="rows">
        <thead><tr><th>Origem</th><th>Hora da coleta</th><th>Ciclo / CT</th><th>Tipo</th><th>Referência</th></tr></thead>
        <tbody>{visible.map(item => {
          const url = evidenceUrl(item.reference);
          return <tr key={JSON.stringify([item.origin, item.cycleId, item.testCaseId, item.type, item.reference])}>
            <td data-label="Origem">{evidenceOrigins[item.origin]}</td>
            <td data-label="Hora da coleta" className="mono small">{item.recordedAt}</td>
            <td data-label="Ciclo / CT" className="mono small">
              {[item.cycleId, item.testCaseId].filter(Boolean).join(' · ')}
              {item.eventId && <small className="muted"> · Evento {item.eventId}</small>}
            </td>
            <td data-label="Tipo">{evidenceTypes[item.type]}</td>
            <td data-label="Referência" className="break-any">{url ? <a className="asset-link" href={url} target="_blank" rel="noreferrer">{item.reference}</a> : item.reference}</td>
          </tr>;
        })}</tbody>
      </table></div>}
    </section>
  </>;
}
