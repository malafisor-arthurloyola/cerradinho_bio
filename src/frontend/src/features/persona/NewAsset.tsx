import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Camera, Check, Tag, Search, Plus, Repeat, Package, TriangleAlert, Building2, Handshake, Send, RotateCcw, RotateCw, MapPin, PenTool } from 'lucide-react';
import { isMqttMode } from '@/services/runtime';
import { runOpenFlow, sendDeviceCommand } from '@/portfolio/deviceCommand';
import type { CmdOutcome } from '@/portfolio/deviceCommand';
import { CmdStatus } from '@/portfolio/DeviceCommandBox';
import { usePortfolio } from '@/portfolio/store';
import { legalLimitDays, money, supplierStats, dateBr } from '@/portfolio/logic';
import { AssetThumb, Avatar } from '@/portfolio/ui';
import type { Criticality, PortfolioAsset } from '@/portfolio/types';
import { CONTACTS } from '@/portfolio/ShareDialog';
import { LocationPicker } from '@/portfolio/LocationPicker';
import type { Point } from '@/portfolio/LocationPicker';
import { PENDING_FENCE_KEY } from '@/portfolio/ExpectationNote';
import type { FenceRequest } from '@/portfolio/ExpectationNote';

const DRAFT_KEY = 'guaratracking.novo-envio.rascunho';
/** Recupera o cadastro em andamento, guardado ao sair para desenhar a cerca da oficina no mapa. */
function takeDraft(): { step: number; visited: number; mode: 'novo' | 'existente' | null; f: Record<string, unknown> } | null {
  try {
    const raw = sessionStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    sessionStorage.removeItem(DRAFT_KEY);
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/** Gira a foto 90 graus (sentido horário ou anti-horário). */
function rotate(dataUrl: string, dir: 1 | -1): Promise<string> {
  return new Promise(resolve => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = img.height;
      c.height = img.width;
      const g = c.getContext('2d')!;
      g.translate(c.width / 2, c.height / 2);
      g.rotate((dir * Math.PI) / 2);
      g.drawImage(img, -img.width / 2, -img.height / 2);
      resolve(c.toDataURL('image/jpeg', 0.85));
    };
    img.src = dataUrl;
  });
}

/** Reduz a foto para no máximo 480 px, para caber no armazenamento local. */
function resize(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, 480 / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * scale);
      c.height = Math.round(img.height * scale);
      c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
      resolve(c.toDataURL('image/jpeg', 0.8));
      URL.revokeObjectURL(img.src);
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

const AREAS = ['Extração', 'Caldeira', 'Destilaria', 'Utilidades', 'Fábrica de açúcar', 'Logística interna'];
const STEP_ICONS = [Package, Camera, TriangleAlert, Building2, Handshake, Tag, Send];

/** Centro aproximado de cada UF, para pôr a oficina nova no mapa até ter o endereço exato. */
const UF_CENTER: Record<string, [number, number]> = { GO: [-16.0, -49.6], MG: [-18.5, -44.5], SP: [-22.2, -48.7], MT: [-13.0, -56.0], MS: [-20.5, -54.6], DF: [-15.8, -47.9], PR: [-24.6, -51.6], BA: [-12.5, -41.7], TO: [-10.2, -48.3] };

const STEPS = [
  { id: 'origem', title: 'Qual ativo vai sair?', short: 'Ativo' },
  { id: 'foto', title: 'Tire uma foto do ativo', short: 'Foto' },
  { id: 'defeito', title: 'O que aconteceu e quanto ele faz falta?', short: 'Defeito' },
  { id: 'oficina', title: 'Para qual oficina ele vai?', short: 'Oficina' },
  { id: 'combinado', title: 'O que foi combinado com a oficina?', short: 'Combinado' },
  { id: 'tag', title: 'Prenda uma TAG e aplique o lacre', short: 'TAG e lacre' },
  { id: 'revisar', title: 'Confira e envie para o Fiscal', short: 'Enviar' },
] as const;

/**
 * Novo envio guiado: uma pergunta por tela, com o resumo do envio sempre visível ao lado.
 * Termina com o pedido de NF de remessa, que passa o ativo para a mesa da Clarice (Fiscal).
 */
export function NewAsset() {
  return <NewAssetWizard />;
}

function NewAssetWizard() {
  const { state, dispatch, fences, setFences } = usePortfolio();
  const nav = useNavigate();
  const [draft] = useState(takeDraft);
  const [step, setStep] = useState(draft?.step ?? 0);
  // Dados reais: o ativo é a placa que o broker informa, então só existe a escolha "já cadastrado" e a TAG é a da placa.
  const real = isMqttMode;
  const [mode, setMode] = useState<'novo' | 'existente' | null>(draft?.mode ?? (real ? 'existente' : null));
  const [f, setF] = useState({
    sourceId: '', name: '', code: '', om: '', area: 'Extração', problem: '', criticality: '' as Criticality | '', photo: null as string | null,
    supplierId: '', quote: '', days: '30', tag: '', seal: false,
    ...(draft?.f ?? {}),
  });
  const [q, setQ] = useState('');
  const [notify, setNotify] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [visited, setVisited] = useState(draft?.visited ?? 0);
  const [stamp, setStamp] = useState<number | null>(null);
  const [newSup, setNewSup] = useState<null | { name: string; city: string; uf: string; contact: string; email: string; phone: string; loc: Point | null; fence: boolean; radius: string }>(null);
  const hasFence = (supplierId: string) => fences.some(x => x.kind === 'oficina' && x.supplierId === supplierId);
  // Opcional: leva ao mapa para desenhar a cerca desta oficina e volta ao cadastro com o que já foi preenchido.
  const drawFence = (sup: { id: string; name: string; lat: number; lng: number }) => {
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ step, visited, mode, f }));
      const req: FenceRequest = { kind: 'oficina', supplierId: sup.id, supplierName: sup.name, lat: sup.lat, lng: sup.lng, lockKind: true, returnTo: '/ativos/novo' };
      sessionStorage.setItem(PENDING_FENCE_KEY, JSON.stringify(req));
    } catch {
      return; // sem armazenamento: não dá para voltar, então não sai da tela
    }
    nav('/onde-estao');
  };
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF(x => ({ ...x, [k]: v }));
  const supplier = state.suppliers.find(s => s.id === f.supplierId) ?? null;
  const stats = useMemo(() => supplierStats(state), [state]);
  const promised = f.days ? new Date(Date.now() + (Number(f.days) + 2) * 86400000).toISOString() : null;
  const closedAssets = state.assets.filter(a => a.stage === 'encerrado' && (!real || a.tag) && [a.name, a.id, a.om].some(v => v.toLowerCase().includes(q.toLowerCase())));
  const tagOptions = real ? (f.tag ? [f.tag] : []) : state.freeTags;

  const errorFor = (i: number) => {
    const s = STEPS[i].id;
    if (s === 'origem' && (!mode || (mode === 'existente' && !f.sourceId) || (mode === 'novo' && (!f.name.trim() || !f.om.trim())))) return mode === 'existente' ? 'Escolha o ativo na lista.' : 'Informe o nome do ativo e a OM do SAP.';
    if (s === 'foto' && !f.photo) return 'Sem foto. Dá para seguir e adicionar depois.';
    if (s === 'defeito' && (!f.problem.trim() || !f.criticality)) return 'Descreva o defeito e escolha a criticidade.';
    if (s === 'oficina' && !f.supplierId) return 'Escolha a oficina.';
    if (s === 'combinado' && (!(Number(f.quote) > 0) || !(Number(f.days) > 0))) return 'Informe o valor e o prazo de reparo combinados.';
    if (s === 'tag' && (!f.tag || !f.seal)) return 'Escolha a TAG e confirme o lacre.';
    return '';
  };
  const optional = (i: number) => STEPS[i].id === 'foto';
  /** done = preenchido; missing = já passou e falta dado; now = sendo preenchido; todo = ainda não chegou. */
  const stateOf = (i: number) => (i === step ? 'now' : i > visited ? 'todo' : errorFor(i) ? 'missing' : 'done');
  const goTo = (i: number) => { if (i <= visited) { setError(''); setStep(i); } };
  const next = () => {
    const e = errorFor(step);
    if (e && !optional(step)) return setError(e);
    setError('');
    if (!e) setStamp(step);
    window.setTimeout(() => {
      setStamp(null);
      const n = Math.min(step + 1, STEPS.length - 1);
      setStep(n);
      setVisited(v => Math.max(v, n));
    }, e ? 0 : 700);
  };
  const doneCount = STEPS.filter((_, i) => i < STEPS.length - 1 && i <= visited && !errorFor(i)).length;
  const back = () => { setError(''); setStep(Math.max(0, step - 1)); };

  const [opening, setOpening] = useState(false);
  const [openOut, setOpenOut] = useState<CmdOutcome | null>(null);
  const finish = (requestNf: boolean) => {
    const now = new Date().toISOString();
    const id = real && f.sourceId ? f.sourceId : f.code.trim().toUpperCase() || `AT-${String(Date.now()).slice(-4)}`;
    const asset: PortfolioAsset = {
      id, name: f.name.trim(), om: f.om.trim().toUpperCase(), area: f.area, owner: 'Geraldo (PCM)', criticality: f.criticality || 'media', photo: f.photo, tag: f.tag, sealApplied: true,
      stage: requestNf ? 'aguardando_nf' : 'planejamento', supplierId: f.supplierId, quote: Number(f.quote), agreedDays: Number(f.days), problem: f.problem.trim(),
      createdAt: now, nfRequestedAt: requestNf ? now : null, remittance: null, pickupRequestedAt: null, departedAt: null, arrivedSupplierAt: null, dueAt: null, returnStartedAt: null,
      arrivedPlantAt: null, returnInvoice: null, closedAt: null, seal: 'integro', battery: 100, lastSignalAt: now, position: null, lastFollowUpAt: null,
      watchers: notify.length ? notify : undefined,
      history: [
        ...(notify.length ? [{ at: now, who: 'Geraldo (PCM)', text: `Acompanhamento compartilhado com ${notify.join(', ')}.` }] : []),
        ...(requestNf ? [{ at: now, who: 'Geraldo (PCM)', text: 'NF de remessa solicitada ao Fiscal.' }] : []),
        { at: now, who: 'Geraldo (PCM)', text: `Envio cadastrado: ${supplier?.name}, ${money(Number(f.quote))}, ${f.days} dias. ${f.tag} vinculada e lacre aplicado.` },
      ],
    };
    if (!real) {
      dispatch({ type: 'create', asset, requestNf });
      nav(`/ativos/${id}`);
      return;
    }
    // Dados reais: o envio só é criado depois que a placa confirmar o ciclo aberto (ou disser que já tem um ativo).
    // Recusa, placa desligada ou sem resposta: nada é criado, a mensagem fica na tela e o mesmo botão tenta de novo.
    setOpening(true);
    void runOpenFlow(type => sendDeviceCommand(type, { id, tag: f.tag || null }, undefined, setOpenOut)).then(r => {
      setOpening(false);
      setOpenOut(r.outcome);
      if (!r.ok) return;
      dispatch({ type: 'create', asset, requestNf });
      nav(`/ativos/${id}`);
    });
  };

  const s = STEPS[step];
  return (
    <div className="pp wizard">
      <div className="row-between">
        <Link to="/" className="back"><ArrowLeft size={18} /> Painel</Link>
      </div>
      <div className="wz-progress" aria-label={`${doneCount} de ${STEPS.length - 1} passos preenchidos`}><span style={{ width: `${(doneCount / (STEPS.length - 1)) * 100}%` }} /></div>
      <div className="wz top">
        <aside className="wz-steps" aria-label="Passos do envio">
          <p className="eyebrow">Novo envio</p>
          <ol>
            {STEPS.map((x, i) => {
              const st = stateOf(i);
              const Icon = STEP_ICONS[i];
              return (
                <li key={x.id} className={`ws ${st} ${stamp === i ? 'stamping' : ''}`}>
                  <button type="button" onClick={() => goTo(i)} disabled={i > visited} aria-current={st === 'now' ? 'step' : undefined}>
                    <span className="wz-dot">{st === 'done' ? <Check size={28} strokeWidth={3} /> : st === 'missing' ? <TriangleAlert size={26} /> : <Icon size={26} />}</span>
                    <span className="ws-text"><span>{x.short}</span><small>{st === 'done' ? 'Preenchido' : st === 'missing' ? 'Falta dado' : st === 'now' ? 'Preenchendo' : ''}</small></span>
                  </button>
                </li>
              );
            })}
          </ol>
          <div className="wz-after">
            <p className="eyebrow">Depois do envio</p>
            <p><Avatar p="fiscal" size="sm" /> Clarice emite a NF</p>
            <p><Avatar p="pcm" size="sm" /> Você aciona a coleta</p>
            <p><Avatar p="logistica" size="sm" /> Izidio acompanha o transporte</p>
          </div>
        </aside>

        <section className="wz-main" aria-labelledby="wz-title" key={step}>
          {stamp !== null && <div className="stamp" aria-hidden="true"><span><Check size={28} strokeWidth={3} /> Preenchido</span></div>}
          <p className="muted">Passo {step + 1} de {STEPS.length}</p>
          <h1 id="wz-title">{s.title}</h1>

          {s.id === 'origem' && (
            <div className="wz-body">
              <div className="choice-row">
                {!real && <button type="button" className={`choice ${mode === 'novo' ? 'on' : ''}`} onClick={() => setMode('novo')}>
                  <Plus size={26} /><b>Ativo novo</b><span>Primeira vez que ele sai para manutenção.</span>
                </button>}
                <button type="button" className={`choice ${mode === 'existente' ? 'on' : ''}`} onClick={() => setMode('existente')}>
                  <Repeat size={26} /><b>{real ? 'Placa sem ciclo ativo' : 'Já foi cadastrado'}</b><span>{real ? 'O ativo é a placa ligada ao broker. Os dados dela vêm prontos.' : 'Ele já teve um ciclo encerrado. Os dados vêm prontos.'}</span>
                </button>
              </div>
              {mode === 'novo' && (
                <div className="form-grid">
                  <label>Nome do ativo<input className="input" autoFocus value={f.name} onChange={e => set('name', e.target.value)} placeholder="Ex.: Bomba centrífuga da moenda" /></label>
                  <label>OM no SAP<input className="input mono" value={f.om} onChange={e => set('om', e.target.value.toUpperCase())} placeholder="OM-0000000" /></label>
                  <label>Patrimônio ou código (opcional)<input className="input mono" value={f.code} onChange={e => set('code', e.target.value.toUpperCase())} placeholder="AT-0000" /></label>
                  <label>Área requisitante<select className="input" value={f.area} onChange={e => set('area', e.target.value)}>{AREAS.map(x => <option key={x}>{x}</option>)}</select></label>
                </div>
              )}
              {mode === 'existente' && (
                <div className="pick-existing">
                  <label className="search-line"><Search size={18} /><input className="input" value={q} onChange={e => setQ(e.target.value)} placeholder="Buscar por nome, código ou OM" aria-label="Buscar ativo cadastrado" /></label>
                  <ul>
                    {closedAssets.slice(0, 6).map(a => (
                      <li key={a.id}>
                        <button type="button" className={f.sourceId === a.id ? 'on' : ''} onClick={() => setF(x => ({ ...x, sourceId: a.id, name: a.name, om: a.om === '—' || a.om === 'Sem ciclo' || a.om === 'Aguardando status' ? '' : a.om, area: a.area === '—' ? x.area : a.area, code: '', photo: a.photo, ...(real ? { tag: a.tag ?? '' } : {}) }))}>
                          <AssetThumb asset={a} size={40} />
                          <span className="grow"><b>{a.name}</b><span className="muted mono">{real ? `${a.id} · TAG ${a.tag} · sem ciclo ativo` : `${a.id} · ${a.area} · último retorno ${dateBr(a.closedAt)}`}</span></span>
                          {f.sourceId === a.id && <Check size={20} />}
                        </button>
                      </li>
                    ))}
                  </ul>
                  {real && !closedAssets.length && <p className="muted">Nenhuma placa sem ciclo ativo. Ligue a placa e espere o primeiro sinal, ou encerre o ciclo atual.</p>}
                  {f.sourceId && <label>Nova OM no SAP<input className="input mono" value={f.om} onChange={e => set('om', e.target.value.toUpperCase())} /></label>}
                </div>
              )}
            </div>
          )}

          {s.id === 'foto' && (
            <div className="wz-body">
              <p className="lead">A foto ajuda a conferir, na volta, se é o mesmo ativo. No celular, abre a câmera.</p>
              <label className="photo-drop big">
                {f.photo ? <img src={f.photo} alt="Foto do ativo" /> : <><Camera size={40} /><b>Tirar ou escolher foto</b><span className="muted">JPG ou PNG</span></>}
                <input type="file" accept="image/*" capture="environment" onChange={async e => { const file = e.target.files?.[0]; if (file) set('photo', await resize(file)); }} />
              </label>
              {f.photo && (
                <div className="row-gap">
                  <button type="button" className="btn btn-secondary" onClick={async () => set('photo', await rotate(f.photo!, -1))}><RotateCcw size={18} /> Girar para a esquerda</button>
                  <button type="button" className="btn btn-secondary" onClick={async () => set('photo', await rotate(f.photo!, 1))}><RotateCw size={18} /> Girar para a direita</button>
                  <button type="button" className="btn btn-ghost" onClick={() => set('photo', null)}>Trocar foto</button>
                </div>
              )}
              <p className="muted">Pode pular este passo e adicionar a foto depois.</p>
            </div>
          )}

          {s.id === 'defeito' && (
            <div className="wz-body">
              <label className="big-label">Defeito relatado<textarea className="input" rows={3} autoFocus value={f.problem} onChange={e => set('problem', e.target.value)} placeholder="Ex.: rolamento travado, vibração excessiva" /></label>
              <fieldset className="choice-row">
                <legend className="big-label">Quanto ele faz falta para a operação?</legend>
                {([['alta', 'Alta', 'Para a moagem ou não tem reserva.'], ['media', 'Média', 'Tem reserva, mas por pouco tempo.'], ['baixa', 'Baixa', 'Pode esperar sem impacto.']] as const).map(([v, l, d]) => (
                  <label key={v} className={`choice ${f.criticality === v ? 'on' : ''}`}>
                    <input type="radio" name="crit" checked={f.criticality === v} onChange={() => set('criticality', v)} />
                    <b>{l}</b><span>{d}</span>
                  </label>
                ))}
              </fieldset>
            </div>
          )}

          {s.id === 'oficina' && (
            <div className="wz-body">
              <div className="row-between">
                <p className="lead">Compare o histórico de cada oficina antes de escolher.</p>
                {!newSup && <button type="button" className="btn btn-secondary" onClick={() => setNewSup({ name: '', city: '', uf: 'GO', contact: '', email: '', phone: '', loc: null, fence: false, radius: '300' })}><Plus size={16} /> Cadastrar nova oficina</button>}
              </div>
              {newSup && (
                <form
                  className="new-sup"
                  onSubmit={e => {
                    e.preventDefault();
                    if (!newSup.name.trim() || !newSup.city.trim()) return setError('Informe pelo menos o nome e a cidade da oficina.');
                    const [ufLat, ufLng] = UF_CENTER[newSup.uf] ?? UF_CENTER.GO;
                    const lat = newSup.loc?.lat ?? ufLat;
                    const lng = newSup.loc?.lng ?? ufLng;
                    const id = `SUP-${Date.now().toString(36)}`;
                    const { loc, fence, radius, ...data } = newSup;
                    dispatch({ type: 'add_supplier', supplier: { id, ...data, name: newSup.name.trim(), city: newSup.city.trim(), lat, lng } });
                    // Cerca opcional em volta do local marcado, já ligada à oficina nova.
                    if (fence && loc) setFences([...fences, { id: `cerca-${Date.now().toString(36)}`, name: `Oficina ${newSup.name.trim()}`, kind: 'oficina', supplierId: id, shape: { type: 'circle', center: loc, radiusM: Math.max(50, Number(radius) || 300) } }]);
                    set('supplierId', id);
                    setNewSup(null);
                    setError('');
                  }}
                >
                  <h3><Building2 size={20} /> Nova oficina</h3>
                  <div className="form-grid">
                    <label>Nome<input className="input" autoFocus value={newSup.name} onChange={e => setNewSup({ ...newSup, name: e.target.value })} placeholder="Ex.: Oficina São José" /></label>
                    <label>Cidade<input className="input" value={newSup.city} onChange={e => setNewSup({ ...newSup, city: e.target.value })} /></label>
                    <label>UF<select className="input" value={newSup.uf} onChange={e => setNewSup({ ...newSup, uf: e.target.value })}>{Object.keys(UF_CENTER).map(u => <option key={u}>{u}</option>)}</select></label>
                    <label>Contato<input className="input" value={newSup.contact} onChange={e => setNewSup({ ...newSup, contact: e.target.value })} /></label>
                    <label>E-mail<input className="input" type="email" value={newSup.email} onChange={e => setNewSup({ ...newSup, email: e.target.value })} /></label>
                    <label>Telefone<input className="input" inputMode="tel" value={newSup.phone} onChange={e => setNewSup({ ...newSup, phone: e.target.value })} /></label>
                  </div>
                  <p className="muted">Prazo fiscal: {newSup.uf === 'GO' ? '270 dias (dentro de GO)' : '360 dias (fora de GO)'}.</p>
                  <h4>Onde fica a oficina?</h4>
                  <LocationPicker value={newSup.loc} onChange={loc => setNewSup(x => (x ? { ...x, loc } : x))} center={{ lat: (UF_CENTER[newSup.uf] ?? UF_CENTER.GO)[0], lng: (UF_CENTER[newSup.uf] ?? UF_CENTER.GO)[1] }} />
                  {!newSup.loc && <p className="muted">Sem local marcado, a oficina fica no centro de {newSup.uf} no mapa. Dá para marcar depois.</p>}
                  <label className="check-field"><input type="checkbox" checked={newSup.fence} disabled={!newSup.loc} onChange={e => setNewSup({ ...newSup, fence: e.target.checked })} /> Criar também a cerca virtual em volta da oficina (opcional)</label>
                  {newSup.fence && newSup.loc && <label>Raio da cerca (metros)<input className="input" type="number" min={50} max={5000} value={newSup.radius} onChange={e => setNewSup({ ...newSup, radius: e.target.value })} /></label>}
                  <div className="row-gap">
                    <button type="submit" className="btn btn-primary">Salvar e escolher esta oficina</button>
                    <button type="button" className="btn btn-ghost" onClick={() => setNewSup(null)}>Cancelar</button>
                  </div>
                </form>
              )}
              <ul className="supplier-pick">
                {state.suppliers.map(x => {
                  const st = stats.find(y => y.supplier.id === x.id);
                  return (
                    <li key={x.id}>
                      <button type="button" className={f.supplierId === x.id ? 'on' : ''} onClick={() => set('supplierId', x.id)}>
                        <span className="grow"><b>{x.name}</b><span className="muted">{x.city}/{x.uf} · prazo fiscal {legalLimitDays(x)} dias</span></span>
                        <span className="sp-stat"><b className="mono">{st?.avgRepairDays ?? '—'}{st?.avgRepairDays ? ' d' : ''}</b><span className="muted">reparo médio</span></span>
                        <span className="sp-stat"><b className={`mono t-${st?.onTimeRate == null ? 'none' : st.onTimeRate >= 80 ? 'ok' : st.onTimeRate >= 60 ? 'warn' : 'alert'}`}>{st?.onTimeRate ?? '—'}{st?.onTimeRate != null ? '%' : ''}</b><span className="muted">no prazo</span></span>
                        <span className="sp-stat"><b className="mono">{st?.open ?? 0}</b><span className="muted">lá agora</span></span>
                        <span className={`sp-fence ${hasFence(x.id) ? 'ok' : ''}`}><MapPin size={16} aria-hidden /> {hasFence(x.id) ? 'Cerca definida' : 'Sem cerca'}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
              {supplier && (
                <div className="sup-fence-box">
                  <p><MapPin size={18} aria-hidden /> <b>{supplier.name}</b>: {hasFence(supplier.id) ? 'cerca definida. O status do ativo muda sozinho ao entrar e sair dela.' : 'sem cerca desenhada. Vale o raio de 300 m em volta da oficina, e você pode seguir sem desenhar.'}</p>
                  {!hasFence(supplier.id) && <button type="button" className="btn btn-secondary" onClick={() => drawFence(supplier)}><PenTool size={18} aria-hidden /> Desenhar cerca agora (opcional)</button>}
                </div>
              )}
            </div>
          )}

          {s.id === 'combinado' && (
            <div className="wz-body">
              <div className="form-grid">
                <label className="big-label">Valor do reparo (R$)<input className="input mono big" inputMode="numeric" autoFocus value={f.quote} onChange={e => set('quote', e.target.value.replace(/\D/g, ''))} placeholder="0" /></label>
                <label className="big-label">Prazo de reparo (dias)<input className="input mono big" inputMode="numeric" value={f.days} onChange={e => set('days', e.target.value.replace(/\D/g, ''))} /></label>
              </div>
              {supplier && promised && (
                <p className="lead">Com a coleta em até 2 dias, a {supplier.name} deve devolver por volta de <b>{dateBr(promised)}</b>. O alerta de "perto do prazo" aparece 7 dias antes.</p>
              )}
              {supplier && <p className="muted">Contato: {supplier.contact} · {supplier.email} · {supplier.phone}</p>}
            </div>
          )}

          {s.id === 'tag' && (
            <div className="wz-body">
              <p className="lead">Escolha uma TAG livre, prenda no ativo e feche o lacre. A TAG passa a contar o tempo fora e avisa se o lacre abrir.</p>
              <div className="tag-grid">
                {tagOptions.map(t => (
                  <button key={t} type="button" className={`tag-option ${f.tag === t ? 'on' : ''}`} onClick={() => set('tag', t)} aria-pressed={f.tag === t}>
                    <Tag size={18} /> <span className="mono">{t}</span>
                  </button>
                ))}
                {!tagOptions.length && <p className="muted">{real ? 'Escolha primeiro o ativo: a TAG é a da placa.' : 'Nenhuma TAG livre. Encerre um ciclo para liberar uma.'}</p>}
              </div>
              <label className="check big"><input type="checkbox" checked={f.seal} onChange={e => set('seal', e.target.checked)} /> Lacre aplicado e fechado</label>
            </div>
          )}

          {s.id === 'revisar' && (
            <div className="wz-body">
              <p className="lead">Ao enviar, o ativo sai da sua mesa e vai para a da <b>Clarice (Fiscal)</b> emitir a NF de remessa. Quando a NF sair, ele volta para você acionar a coleta.</p>
              <fieldset className="notify">
                <legend className="big-label">Quem mais deve acompanhar este ativo?</legend>
                <p className="muted">Essas pessoas recebem o link da trajetória e veem cada mudança de etapa.</p>
                <ul className="share-people">
                  {CONTACTS.filter(c => c.id !== 'c1').map(c => (
                    <li key={c.id}>
                      <label>
                        <input type="checkbox" checked={notify.includes(c.name)} onChange={e => setNotify(e.target.checked ? [...notify, c.name] : notify.filter(x => x !== c.name))} />
                        <span className="avatar-p">{c.name[0]}</span>
                        <span className="grow"><b>{c.name}</b><span className="muted">{c.role}</span></span>
                      </label>
                    </li>
                  ))}
                </ul>
              </fieldset>
            </div>
          )}

          {error && <p role="alert" className="form-error">{error}</p>}
          <div className="wz-nav">
            {step > 0 && <button type="button" className="btn btn-secondary btn-lg" onClick={back}><ArrowLeft size={18} /> Voltar</button>}
            {s.id !== 'revisar' && <button type="button" className="btn btn-primary btn-lg" onClick={next}>{s.id === 'foto' && !f.photo ? 'Pular por agora' : 'Continuar'} <ArrowRight size={18} /></button>}
            {s.id === 'revisar' && (
              <>
                <button type="button" className="btn btn-primary btn-lg" disabled={opening} onClick={() => finish(true)}>{opening ? 'Aguardando a placa abrir o ciclo…' : 'Enviar para a Clarice emitir a NF'}</button>
                <button type="button" className="btn btn-ghost" disabled={opening} onClick={() => finish(false)}>Salvar sem pedir NF</button>
                {real && <CmdStatus out={openOut} />}
              </>
            )}
          </div>
        </section>

        <aside className="wz-summary" aria-label="Resumo do envio">
          <p className="eyebrow">Resumo do envio</p>
          <div className="ticket">
            {f.photo ? <img src={f.photo} alt="" className="ticket-photo" /> : <div className="ticket-photo empty"><Camera size={28} /></div>}
            <dl>
              <div><dt>Ativo</dt><dd>{f.name || '—'}</dd></div>
              <div><dt>OM</dt><dd className="mono">{f.om || '—'}</dd></div>
              <div><dt>Criticidade</dt><dd>{f.criticality ? { alta: 'Alta', media: 'Média', baixa: 'Baixa' }[f.criticality] : '—'}</dd></div>
              <div><dt>Oficina</dt><dd>{supplier ? `${supplier.name}, ${supplier.city}/${supplier.uf}` : '—'}</dd></div>
              <div><dt>Combinado</dt><dd>{f.quote ? `${money(Number(f.quote))} · ${f.days} dias` : '—'}</dd></div>
              <div><dt>TAG</dt><dd className="mono">{f.tag ? `${f.tag}${f.seal ? ' · lacrada' : ''}` : '—'}</dd></div>
              <div><dt>NF de remessa</dt><dd>Será emitida pelo Fiscal</dd></div>
              <div><dt>Acompanham</dt><dd>{notify.length ? notify.join(', ') : '—'}</dd></div>
            </dl>
          </div>
        </aside>
      </div>
    </div>
  );
}
