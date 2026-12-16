import { isMqttMode } from '@/services/runtime';
import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ArrowLeft, Mail, Phone, MapPin, BatteryMedium, ShieldCheck, ShieldAlert, Radio, Building2, Receipt, CalendarClock, PlayCircle, Share2, Users, XOctagon } from 'lucide-react';
import { usePortfolio } from '@/portfolio/store';
import { useSnapshot } from '@/services/useSnapshot';
import { formatDate } from '@/services/domain';
import { AssetThumb, Avatar, DeskOwner, DueBar, StatusText, Journey, StageLabel, useCurrentPersona } from '@/portfolio/ui';
import {
  ago, criticalityLabel, dateBr, daysSinceNf, dueRemaining, icmsAtRisk, legalLimitDays, legalRemaining, money, nextAction, personaLabel, personaName, supplierOf,
} from '@/portfolio/logic';
import { NfForm } from './NfForm';
import { confirmLeaving, stillAtPlant } from '@/portfolio/leaveConfirm';
import { MiniMap } from '@/portfolio/MiniMap';
import { ExpectationNote } from '@/portfolio/ExpectationNote';
import { RepairSimulator } from '@/portfolio/RepairSimulator';
import { whereIs } from '@/portfolio/whereIs';
import { nearBody, rateText, tripOf } from '@/portfolio/nearCommand';
import { ShareDialog } from '@/portfolio/ShareDialog';
import { sendForcedClose } from '@/portfolio/deviceCommand';
import type { CmdOutcome } from '@/portfolio/deviceCommand';
import { CmdStatus } from '@/portfolio/DeviceCommandBox';
import { StatusBadge } from '@/components/domain/StatusBadge';
import { forcedCloseUnconfirmed } from '@/portfolio/forcedClose';
import type { PortfolioAsset } from '@/portfolio/types';

const sealText = { integro: 'Íntegro', violado: 'Violado', autorizado: 'Aberto com autorização', sem_lacre: 'Sem lacre' } as const;

export function AssetDetail() {
  const { id } = useParams();
  const { hash } = useLocation();
  const persona = useCurrentPersona();
  const home = persona === 'pcm' ? '/' : `/${persona}`;
  const { state, fences, dispatch } = usePortfolio();
  const { data: snapshot } = useSnapshot();
  const [sharing, setSharing] = useState(false);
  const [closing, setClosing] = useState<CmdOutcome | null>(null);
  const a = state.assets.find(x => x.id === id);
  const hasAsset = !!a;
  useEffect(() => {
    if (hasAsset && hash === '#lacre') document.getElementById('lacre')?.scrollIntoView();
  }, [hasAsset, id, hash]);
  if (!a) return (
    <div className="pp">
      <h1>Ativo não encontrado</h1>
      <Link to={home}>Voltar ao painel</Link>
    </div>
  );
  const s = supplierOf(a, state.suppliers);
  const tagId = a.tag?.trim().toLowerCase();
  const telemetry = tagId && snapshot?.assets.find(device => device.tag.trim().toLowerCase() === tagId && (!a.remittance?.number || !device.nf || device.nf === a.remittance.number));
  const auditParams = new URLSearchParams({ ativo: telemetry ? telemetry.id : a.id });
  if (telemetry && telemetry.cycleId) auditParams.set('ciclo', telemetry.cycleId);
  // Modo economia (#269): o ritmo de envio que a própria placa informa no status.
  const board = isMqttMode && tagId ? snapshot?.assets.find(device => device.tag.trim().toLowerCase() === tagId) : undefined;
  const legal = legalRemaining(a, state.now, state.suppliers);
  const since = daysSinceNf(a, state.now);
  // Encerramento forçado ainda sem confirmação da placa.
  // O próximo status do broker corrige o estado (mergeFromBroker); até lá, avisamos que está pendente.
  const forcedClosePending = isMqttMode && forcedCloseUnconfirmed(a); // só há placa a confirmar nos dados reais
  return (
    <div className="pp">
      <div className="row-between detail-top">
        <Link to={home} className="back"><ArrowLeft size={16} /> Painel</Link>
        <div className="row-gap">
          <button type="button" className="btn btn-secondary" onClick={() => setSharing(true)}><Share2 size={16} /> <span className="lbl-full">Compartilhar acompanhamento</span><span className="lbl-short">Compartilhar</span></button>
          {s && <a className="btn btn-secondary" href={mailto(a, s.email, state.now)}><Mail size={16} /> <span className="lbl-full">E-mail para a oficina</span><span className="lbl-short">E-mail</span></a>}
          {s && <a className="btn btn-secondary" href={`tel:${s.phone.replace(/\D/g, '')}`}><Phone size={16} /> <span className="lbl-full">Ligar para a oficina</span><span className="lbl-short">Ligar</span></a>}
          {a.stage !== 'encerrado' && (
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                // Duas confirmações: o motivo (obrigatório) e o aviso de que o ciclo fecha sem NF de retorno.
                const reason = window.prompt(`Encerrar à força o ciclo de ${a.name}? Ele fecha sem NF de retorno e sem a confirmação da placa. Escreva o motivo:`)?.trim();
                if (!reason) return;
                if (!window.confirm(`Confirmar o encerramento forçado de ${a.name}? O motivo fica no histórico e o Fiscal é avisado.`)) return;
                if (!isMqttMode || !a.tag) return dispatch({ type: 'force_close', id: a.id, reason });
                // Dados reais: encerra também na placa e só fecha no painel depois da confirmação dela.
                setClosing({ state: 'enviando', message: 'Encerrar ciclo: enviando à placa…' });
                void sendForcedClose({ id: a.id, tag: a.tag }, setClosing).then(r => {
                  if (r.state === 'ok') return dispatch({ type: 'force_close', id: a.id, reason: `${reason} (a placa também encerrou)` });
                  // Sem confirmação não dá para afirmar o estado da placa: ela pode ter encerrado e a resposta
                  // ter se perdido. O próximo status confirma; até lá, não afirmar que o ciclo segue aberto.
                  if (window.confirm(`${r.message} Encerrar assim mesmo no painel? O encerramento não foi confirmado pela placa; o estado real será conferido no próximo status dela.`)) dispatch({ type: 'force_close', id: a.id, reason: `${reason} (encerramento não confirmado pela placa; conferir no próximo status)` });
                });
              }}
            >
              <XOctagon size={16} /> <span className="lbl-full">Encerrar ciclo à força</span><span className="lbl-short">Encerrar</span>
            </button>
          )}
        </div>
      </div>
      {sharing && <ShareDialog asset={a} onClose={() => setSharing(false)} />}
      <CmdStatus out={closing} />
      <header className="asset-hero">
        <AssetThumb asset={a} size={112} />
        <div className="asset-hero-main">
          <div className="row-gap">
            <StageLabel stage={a.stage} />
            <span className={`chip crit-${a.criticality}`}>Criticidade {criticalityLabel[a.criticality]}</span>
            {forcedClosePending && <StatusBadge tone="warning">Encerramento aguardando confirmação da placa</StatusBadge>}
          </div>
          <h1>{a.name}</h1>
          <p className="muted mono">{a.id} · {a.om} · {a.tag ?? 'sem TAG'} · {a.area}</p>
          <p className="small">{a.problem}</p>
          <StatusText asset={a} />
          <div className="row-gap">
            <DeskOwner asset={a} />
            {!!a.watchers?.length && <span className="watchers"><Users size={16} /> Acompanham: {a.watchers.join(', ')}</span>}
          </div>
        </div>
      </header>

      <Journey stage={a.stage} dates={[a.createdAt, a.nfRequestedAt, a.remittance?.issuedAt ?? null, a.departedAt, a.arrivedSupplierAt, a.returnStartedAt, a.arrivedPlantAt, a.closedAt]} here={a.stage === 'encerrado' ? 'Fim' : `Com ${personaName[nextAction(a, state.now).persona]}`} />

      <NextActionCard asset={a} />

      <div className="detail-cols">
        <section className="pp-section">
          <h2><Building2 size={18} /> Oficina e combinado</h2>
          {s ? (
            <dl className="facts">
              <div><dt>Oficina</dt><dd><Link className="asset-link" to={`/consulta/oficinas?oficina=${encodeURIComponent(s.id)}`}>{s.name}</Link></dd></div>
              <div><dt>Cidade</dt><dd>{s.city}/{s.uf}</dd></div>
              <div><dt>Contato</dt><dd>{s.contact}</dd></div>
              <div><dt>Orçamento</dt><dd className="mono">{money(a.quote)}</dd></div>
              <div><dt>Prazo combinado</dt><dd>{a.agreedDays ? `${a.agreedDays} dias de reparo` : '—'}</dd></div>
              <div><dt>Data prometida</dt><dd>{dateBr(a.dueAt)}</dd></div>
            </dl>
          ) : <p className="muted">Oficina ainda não definida.</p>}
          {s && (
            <div className="row-gap contact-actions">
              <a className="btn btn-secondary" href={mailto(a, s.email, state.now)}><Mail size={16} /> E-mail para a oficina</a>
              <a className="btn btn-secondary" href={`tel:${s.phone.replace(/\D/g, '')}`}><Phone size={16} /> {s.phone}</a>
            </div>
          )}
          {['ida', 'oficina'].includes(a.stage) && <div className="due-big"><DueBar asset={a} now={state.now} /></div>}
        </section>

        <section className="pp-section">
          <h2><Receipt size={18} /> Fiscal</h2>
          <dl className="facts">
            <div><dt>NF de remessa</dt><dd className="mono">{a.remittance?.number ?? 'Não emitida'}</dd></div>
            <div><dt>Emissão</dt><dd>{dateBr(a.remittance?.issuedAt)}</dd></div>
            <div><dt>CFOP</dt><dd className="mono">{a.remittance?.cfop ?? '—'}</dd></div>
            <div><dt>Valor do bem</dt><dd className="mono">{money(a.remittance?.value)}</dd></div>
            <div><dt>NF de retorno</dt><dd className="mono">{a.returnInvoice?.number ?? 'Não lançada'}</dd></div>
            <div><dt>ICMS suspenso (estim.)</dt><dd className="mono">{money(icmsAtRisk(a))}</dd></div>
          </dl>
          {legal !== null && since !== null && (
            <div className="legal">
              <div className="legal-head">
                <CalendarClock size={16} /> Prazo legal: {since} de {legalLimitDays(s)} dias
                <b className={legal <= 30 ? 'text-danger' : ''}>{legal > 0 ? `restam ${legal}` : 'vencido'}</b>
              </div>
              <span className="legal-bar"><span style={{ width: `${Math.min(100, (since / legalLimitDays(s)) * 100)}%` }} className={legal <= 30 ? 'late' : legal <= 90 ? 'soon' : ''} /></span>
            </div>
          )}
        </section>

        <RepairSimulator asset={a} />

        <section className="pp-section" aria-labelledby="onde-agora">
          <h2 id="onde-agora"><MapPin size={18} /> Última posição válida</h2>
          {(() => {
            const w = whereIs(a, fences, state.suppliers, state.now);
            return (
              <>
                <p className="where-now"><strong>{w.text}</strong></p>
                <dl className="facts">
                  <div><dt>Horário da posição</dt><dd>{formatDate(a.position?.at ?? null)}</dd></div>
                  <div><dt>Coordenadas</dt><dd className="mono">{a.position ? `${a.position.lat.toFixed(5)}, ${a.position.lng.toFixed(5)}` : '—'}</dd></div>
                </dl>
                <Link className="btn btn-secondary" to={`/onde-estao?ativo=${encodeURIComponent(a.id)}`}>Acompanhar no mapa</Link>
                {a.stage !== 'encerrado' && <ExpectationNote asset={a} />}
                {a.position ? <MiniMap lat={a.position.lat} lng={a.position.lng} fences={fences} /> : <p className="muted">Ainda sem posição válida: o mapa aparece na primeira leitura do GNSS.</p>}
              </>
            );
          })()}
        </section>

        <section className="pp-section" id="lacre" aria-labelledby="titulo-lacre">
          <h2 id="titulo-lacre"><Radio size={18} /> TAG e lacre</h2>
          {a.tag ? (
            <dl className="facts">
              <div><dt>TAG</dt><dd className="mono">{a.tag}</dd></div>
              <div><dt>Lacre</dt><dd className={a.seal === 'violado' ? 'text-danger' : ''}>{a.seal === 'violado' ? <ShieldAlert size={14} /> : <ShieldCheck size={14} />} {sealText[a.seal]}</dd></div>
              <div><dt>Bateria</dt><dd><BatteryMedium size={14} /> {a.battery === null ? '—' : `${a.battery}%`}</dd></div>
              <div><dt>Último sinal</dt><dd>{ago(a.lastSignalAt, state.now)}</dd></div>
            </dl>
          ) : <p className="muted">Sem TAG vinculada{a.stage === 'encerrado' ? ': liberada no encerramento.' : '.'}</p>}
          {board?.janelaS ? <p>{rateText(board.janelaS, board.zona)}.</p> : null}
          {board?.janelaS && !board.zona && tripOf(a) && nearBody(a, fences, true) ? <p className="muted">A placa ainda não leu o aviso de viagem: reinicie a placa no carregamento.</p> : null}
          {telemetry && <Link className="small link" to={`/equipamentos/${encodeURIComponent(telemetry.id)}`}>Ver telemetria e comandos de {a.tag}</Link>}
          {a.tag && isMqttMode && !telemetry && <p className="small muted">Telemetria deste vínculo indisponível.</p>}
        </section>

        <section className="pp-section">
          <h2>Histórico</h2>
          <Link className="btn btn-secondary" to={`/consulta/auditoria?${auditParams}`}>Auditar evidências</Link>
          <ol className="history">
            {a.history.map((h, i) => (
              <li key={i} className={`h-${h.tone ?? 'info'}`}>
                <span className="small muted">{dateBr(h.at)} · {h.who}</span>
                <span>{h.text}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}

function mailto(a: PortfolioAsset, email: string, now: string) {
  const r = dueRemaining(a, now);
  const subject = `Andamento do reparo: ${a.name} (${a.id})`;
  const body = [
    'Olá,',
    '',
    `Gostaria de uma atualização sobre o reparo do ${a.name} (${a.id}, ${a.tag ?? 'sem TAG'}), enviado com a NF ${a.remittance?.number ?? '(a informar)'}.`,
    r === null ? '' : r < 0 ? `O prazo combinado venceu em ${dateBr(a.dueAt)} (${-r} dias de atraso).` : `O prazo combinado é ${dateBr(a.dueAt)}.`,
    'Qual a previsão de devolução?',
    '',
    'Obrigado,',
    'Geraldo (PCM)',
  ].join('\n');
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

function NextActionCard({ asset }: { asset: PortfolioAsset }) {
  const { state, dispatch, fences } = usePortfolio();
  const n = nextAction(asset, state.now);
  const [supplierId, setSupplierId] = useState(asset.supplierId ?? '');
  const [quote, setQuote] = useState(asset.quote ? String(asset.quote) : '');
  const [days, setDays] = useState(asset.agreedDays ? String(asset.agreedDays) : '30');
  const [note, setNote] = useState('');
  const s = supplierOf(asset, state.suppliers);
  if (n.key === 'none' && asset.stage === 'encerrado') return null;

  return (
    <section className={`card next-card who-${n.persona}`} aria-labelledby="next">
      <div className="next-head">
        <Avatar p={n.persona} />
        <div>
          <p className="eyebrow">Próxima ação · {personaLabel[n.persona]}</p>
          <h2 id="next">{n.label}</h2>
        </div>
      </div>

      {n.key === 'plan' && (
        <form
          className="gt-form form-grid"
          onSubmit={e => {
            e.preventDefault();
            if (supplierId && Number(quote) > 0 && Number(days) > 0) dispatch({ type: 'plan', id: asset.id, supplierId, quote: Number(quote), agreedDays: Number(days) });
          }}
        >
          <label>
            Oficina
            <select className="input" value={supplierId} onChange={e => setSupplierId(e.target.value)}>
              <option value="">Escolha</option>
              {state.suppliers.map(x => <option key={x.id} value={x.id}>{x.name} · {x.city}/{x.uf}</option>)}
            </select>
          </label>
          <label>Orçamento (R$)<input className="input mono" inputMode="numeric" value={quote} onChange={e => setQuote(e.target.value.replace(/\D/g, ''))} /></label>
          <label>Prazo de reparo (dias)<input className="input mono" inputMode="numeric" value={days} onChange={e => setDays(e.target.value.replace(/\D/g, ''))} /></label>
          <button className="btn btn-primary" type="submit">Salvar combinado</button>
        </form>
      )}

      {n.key === 'request_nf' && (
        <div className="row-gap">
          <button className="btn btn-primary" type="button" onClick={() => dispatch({ type: 'request_nf', id: asset.id })}>Pedir NF de remessa ao Fiscal</button>
          <span className="small muted">A Clarice recebe o pedido com oficina, valor e prazo já preenchidos.</span>
        </div>
      )}

      {n.key === 'issue_nf' && <NfForm asset={asset} kind="remessa" />}

      {n.key === 'pickup' && (
        <div className="row-gap">
          <button className="btn btn-primary" type="button" onClick={() => dispatch({ type: 'pickup', id: asset.id })}>Acionar logística para a coleta</button>
          <button className="btn btn-ghost" type="button" onClick={() => { if (confirmLeaving(asset, fences)) dispatch({ type: 'pickup', id: asset.id, informal: true }); }}>Só avançar (já combinei por fora)</button>
          <span className="small muted">O ativo passa para a mesa do Izidio (Logística), com a NF e o endereço da oficina. "Só avançar" muda a etapa sem avisar a Logística.</span>
        </div>
      )}

      {n.key === 'dispatch' && (
        <div className="row-gap">
          <button className={`btn ${stillAtPlant(asset, fences) ? 'btn-secondary' : 'btn-primary'}`} type="button" onClick={() => { if (confirmLeaving(asset, fences)) dispatch({ type: 'advance', id: asset.id }); }}><PlayCircle size={16} /> {isMqttMode ? 'Registrar coleta (sai da usina)' : 'Simular coleta (TAG sai da usina)'}</button>
          <span className="small muted">{stillAtPlant(asset, fences)
            ? 'O ativo ainda está dentro da cerca da usina. Não precisa clicar: a saída é registrada sozinha quando o GNSS passar da cerca.'
            : 'O prazo legal já corre desde a NF; a TAG registra a saída.'}</span>
        </div>
      )}

      {n.key === 'track' && (
        <div className="row-gap">
          <button className="btn btn-primary" type="button" onClick={() => dispatch({ type: 'advance', id: asset.id })}><PlayCircle size={16} /> {isMqttMode ? 'Registrar chegada na oficina' : 'Simular chegada na oficina'}</button>
          <span className="small muted">Quando a TAG chega à oficina, o ativo volta para a mesa do Geraldo acompanhar o reparo.</span>
        </div>
      )}

      {n.key === 'follow_up' && (
        <div className="follow">
          <div className="row-gap">
            {s && <a className="btn btn-primary" href={mailto(asset, s.email, state.now)}><Mail size={16} /> E-mail para {s.contact.split(' ')[0]}</a>}
            {s && <a className="btn btn-secondary" href={`tel:${s.phone.replace(/\D/g, '')}`}><Phone size={16} /> Ligar</a>}
          </div>
          <form className="row-gap" onSubmit={e => { e.preventDefault(); dispatch({ type: 'follow_up', id: asset.id, note: note ? `Cobrança: ${note}` : '' }); setNote(''); }}>
            <input className="input grow" value={note} onChange={e => setNote(e.target.value)} placeholder="O que a oficina respondeu? Ex.: nova data 30/11" aria-label="Resposta da oficina" />
            <button className="btn btn-secondary" type="submit">Registrar cobrança</button>
          </form>
          <button className="btn btn-ghost small" type="button" onClick={() => dispatch({ type: 'advance', id: asset.id })}><PlayCircle size={16} /> {isMqttMode ? 'Registrar saída da oficina' : 'Simular fim do reparo (TAG sai da oficina)'}</button>
        </div>
      )}

      {n.key === 'confirm_arrival' && (
        <div className="row-gap">
          <button className="btn btn-primary" type="button" onClick={() => dispatch({ type: 'advance', id: asset.id })}><PlayCircle size={16} /> {isMqttMode ? 'Registrar chegada na usina (portaria)' : 'Simular chegada na usina (portaria)'}</button>
          <span className="small muted">Ao chegar, o ativo vai para a mesa da Clarice lançar a NF de retorno.</span>
        </div>
      )}

      {n.key === 'return_nf' && <NfForm asset={asset} kind="retorno" />}
    </section>
  );
}
