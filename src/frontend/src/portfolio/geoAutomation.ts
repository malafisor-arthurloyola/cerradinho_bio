// Automação por cerca virtual: dada uma posição nova de um ativo, decide a etapa, os alertas e os
// pedidos de alarme. Sem React nem rede, para testar e reaproveitar no store.
import { applyEvents, centerOf, distanceM, evaluateFences, newConfirm, zoneOf } from './geofence.ts';
import type { Confirm, Fence, FenceKind, LatLng, Trackers } from './geofence.ts';
import { dueRemaining, legalRemaining, stageLabel } from './logic.ts';
import type { HistoryEntry, Persona, PortfolioAsset, Stage, Supplier } from './types.ts';

export type GeoNotice = { to: Persona; text: string };
/** Raio da cerca "virtual" em volta da oficina do cadastro, usada quando não há cerca de oficina desenhada. */
export const SUPPLIER_RADIUS_M = 300;
const PRE_PLANT: Stage[] = ['planejamento', 'aguardando_nf', 'aguardando_coleta', 'na_usina'];

const hasWorkshopFence = (a: PortfolioAsset, fences: Fence[]) => fences.some(f => f.kind === 'oficina' && (f.supplierId === a.supplierId || !f.supplierId));

/** Cercas efetivas do ativo: as desenhadas mais, se faltar a da oficina, um círculo de 300 m em torno do fornecedor. */
export function effectiveFences(a: PortfolioAsset, fences: Fence[], suppliers: Supplier[]): Fence[] {
  const sup = suppliers.find(s => s.id === a.supplierId);
  if (!sup || (a.stage !== 'ida' && a.stage !== 'oficina') || hasWorkshopFence(a, fences)) return fences;
  return [...fences, { id: `forn-${sup.id}`, name: `Oficina ${sup.name} (raio de ${SUPPLIER_RADIUS_M} m)`, kind: 'oficina', supplierId: sup.id, shape: { type: 'circle', center: { lat: sup.lat, lng: sup.lng }, radiusM: SUPPLIER_RADIUS_M } }];
}

/** Lado inicial presumido de cada cerca, pela etapa do ativo, enquanto o motor ainda não leu nenhuma posição. */
export function seedTrackers(a: PortfolioAsset, fences: Fence[], pos?: LatLng): Trackers {
  const out: Trackers = { ...(a.fenceState ?? {}) };
  const put = (id: string, side: Confirm['confirmed']) => {
    if (!out[id]) out[id] = { ...newConfirm(), confirmed: side };
  };
  // Só a usina mais próxima da posição é presumida como "origem"; as demais usinas começam do lado de fora.
  const usinas = fences.filter(f => f.kind === 'usina');
  const nearest = pos && usinas.length ? usinas.reduce((best, f) => (distanceM(pos, centerOf(f.shape)) < distanceM(pos, centerOf(best.shape)) ? f : best), usinas[0]) : null;
  for (const f of fences) {
    if (f.kind === 'usina') put(f.id, PRE_PLANT.includes(a.stage) && (!nearest || f.id === nearest.id) ? 'dentro' : 'fora');
    else if (f.kind === 'oficina' && (f.supplierId === a.supplierId || (!f.supplierId && f.id.startsWith('forn-')))) {
      if (a.stage === 'oficina') put(f.id, 'dentro');
      else if (a.stage === 'ida') put(f.id, 'fora');
    }
  }
  return out;
}

export type Expectation = { to: Stage | null; text: string; missing: { kind: 'usina' | 'oficina'; supplierId?: string; supplierName?: string } | null };

/** O que precisa acontecer para a etapa mudar sozinha, e o que falta (cerca) para isso. */
export function expectation(a: PortfolioAsset, fences: Fence[], suppliers: Supplier[]): Expectation {
  const sup = suppliers.find(s => s.id === a.supplierId);
  const hasUsina = fences.some(f => f.kind === 'usina');
  const real = hasWorkshopFence(a, fences);
  const kinds = [...new Set(fences.map(f => f.kind === 'usina' ? 'usina' : f.kind === 'oficina' ? 'oficina' : 'área autorizada'))];
  const have = kinds.length ? `As cercas atuais são só de ${kinds.join(' e ')}.` : 'Ainda não há cercas desenhadas.';
  const to = (t: Stage) => `Para mudar para "${stageLabel(t)}": `;
  if (a.stage === 'aguardando_coleta') return { to: 'ida', text: `${to('ida')}o ativo precisa sair de uma cerca de usina.${hasUsina ? '' : ' ' + have}`, missing: hasUsina ? null : { kind: 'usina' } };
  if (a.stage === 'ida') {
    const need = real ? `o ativo precisa entrar na cerca da oficina${sup ? ` ${sup.name}` : ''}.` : `entre numa cerca de oficina ligada a ${sup?.name ?? 'o fornecedor'}. Sem ela vale o raio de ${SUPPLIER_RADIUS_M} m em torno da oficina. ${have}`;
    return { to: 'oficina', text: `${to('oficina')}${need}`, missing: real ? null : { kind: 'oficina', supplierId: sup?.id, supplierName: sup?.name } };
  }
  if (a.stage === 'oficina') {
    const need = real ? `o ativo precisa sair da cerca da oficina${sup ? ` ${sup.name}` : ''}.` : `é preciso sair de uma cerca de oficina ligada a ${sup?.name ?? 'o fornecedor'}. Sem ela vale sair do raio de ${SUPPLIER_RADIUS_M} m em torno da oficina. ${have}`;
    return { to: 'retorno', text: `${to('retorno')}${need}`, missing: real ? null : { kind: 'oficina', supplierId: sup?.id, supplierName: sup?.name } };
  }
  if (a.stage === 'retorno') return { to: 'na_usina', text: `${to('na_usina')}o ativo precisa entrar numa cerca de usina.${hasUsina ? '' : ' ' + have}`, missing: hasUsina ? null : { kind: 'usina' } };
  if (a.stage === 'planejamento' || a.stage === 'aguardando_nf') return { to: null, text: 'A etapa só passa a mudar sozinha depois da NF de remessa e do pedido de coleta.', missing: null };
  if (a.stage === 'na_usina') return { to: null, text: 'Na usina: falta a NF de retorno (Fiscal) para encerrar.', missing: null };
  return { to: null, text: 'Ciclo encerrado.', missing: null };
}

export type GeoResult = { asset: PortfolioAsset; notices: GeoNotice[]; alarms: string[] };

const PRE_SHIPMENT: Stage[] = ['planejamento', 'aguardando_nf', 'aguardando_coleta'];
const ALARM_FENCES: FenceKind[] = ['usina', 'autorizada'];

/** Cercas em que o lacre pode estar aberto: usina, áreas autorizadas e, só com a NF de remessa emitida, a oficina do ativo.
 *  Sem NF de remessa, o lacre não pode abrir nem na oficina: abrir lá conta como fora de área autorizada. */
const authorized = (a: PortfolioAsset, fences: Fence[]) =>
  fences.filter(f => ALARM_FENCES.includes(f.kind) || (f.kind === 'oficina' && !!a.remittance && (!f.supplierId || f.supplierId === a.supplierId)));

export function applyPosition(asset: PortfolioAsset, pos: LatLng, drawn: Fence[], suppliers: Supplier[], now: string, label = 'Posição do dispositivo', capturedAt?: string | null): GeoResult {
  const fences = effectiveFences(asset, drawn, suppliers);
  const r = evaluateFences(seedTrackers(asset, fences, pos), pos, fences);
  let a: PortfolioAsset = { ...asset, position: { lat: pos.lat, lng: pos.lng, label, at: capturedAt === undefined ? now : (capturedAt ?? '') }, lastSignalAt: now, fenceState: r.trackers };
  const flags = new Set(a.geoAlerts ?? []);
  const notices: GeoNotice[] = [];
  const alarms: string[] = [];
  const log = (text: string, tone?: HistoryEntry['tone']) => {
    a = { ...a, history: [{ at: now, who: 'Sistema (cerca)', text, tone }, ...a.history] };
  };
  const raise = (flag: string, to: Persona[], text: string, opts: { alarm?: boolean; high?: boolean } = {}) => {
    if (flags.has(flag)) return;
    flags.add(flag);
    log(text, 'critical');
    const full = `${opts.high ? 'ALTA PRIORIDADE: ' : ''}${a.name} (${a.id}) ${text}`;
    to.forEach(p => notices.push({ to: p, text: full }));
    if (opts.alarm) alarms.push(text);
  };

  for (const e of r.events) {
    const fence = fences.find(f => f.id === e.fenceId);
    const wrongWorkshop = e.kind === 'oficina' && !!fence?.supplierId && !!a.supplierId && fence.supplierId !== a.supplierId;
    if (e.kind === 'usina' && e.change === 'saiu' && !a.remittance && !['oficina', 'retorno', 'na_usina', 'encerrado'].includes(a.stage)) {
      raise('sem_nf', ['fiscal', 'pcm'], 'saiu da usina sem NF de remessa.', { alarm: true, high: true });
    }
    // Uma vez por saída: voltar para dentro da usina rearma o aviso e o alarme para a próxima saída sem NF.
    if (e.kind === 'usina' && e.change === 'entrou') flags.delete('sem_nf');
    if (wrongWorkshop && e.change === 'entrou' && (a.stage === 'ida' || a.stage === 'retorno')) {
      raise(`desvio:${e.fenceId}`, ['pcm', 'logistica'], `entrou em ${fence!.name}, que não é a oficina do envio (desvio de rota).`, { alarm: true });
    }
    if (wrongWorkshop && e.change === 'saiu') flags.delete(`desvio:${e.fenceId}`);
    if (wrongWorkshop && e.change === 'entrou' && a.stage !== 'ida' && a.stage !== 'retorno') {
      const mine = suppliers.find(s => s.id === a.supplierId)?.name ?? 'outra';
      log(`Entrou na cerca ${fence!.name}, que é de outra oficina (a deste ativo é ${mine}). Sem mudança de etapa.`, 'info');
    }
    if (wrongWorkshop) continue; // oficina errada não muda a etapa
    const to = applyEvents(a.stage, [e]).stage;
    if (to === a.stage) {
      // Cruzou a cerca, mas a etapa não muda: registra e explica o motivo uma vez.
      const why = expectation(a, drawn, suppliers).text;
      log(`${e.change === 'saiu' ? 'Saiu da' : 'Entrou na'} cerca ${fence?.name ?? e.fenceId} (sem mudança de etapa). ${why}`, 'info');
      continue;
    }
    a = { ...a, stage: to };
    if (to === 'ida') {
      a = { ...a, departedAt: now, pickupRequestedAt: a.pickupRequestedAt ?? now };
      log('Saiu da usina (cerca). Prazo correndo.');
    } else if (to === 'oficina') {
      a = { ...a, arrivedSupplierAt: now, dueAt: new Date(Date.parse(now) + (a.agreedDays ?? 30) * 86400000).toISOString() };
      log(`Entrou na oficina${fence ? ` (${fence.name})` : ''}.`);
    } else if (to === 'retorno') {
      a = { ...a, returnStartedAt: now };
      log('Saiu da oficina a caminho da usina.');
    } else if (to === 'na_usina') {
      a = { ...a, arrivedPlantAt: now };
      log(`Chegou na usina${fence ? ` (${fence.name})` : ''}. Aguardando NF de retorno.`, 'warning');
      notices.push({ to: 'fiscal', text: `${a.name} (${a.id}) chegou na usina${fence ? ` ${fence.name}` : ''} sem NF de retorno.` });
    }
  }

  // Já dentro da oficina quando a etapa virou "Indo para a oficina" (por exemplo, "Só avançar" feito lá dentro): sem cruzar
  // a borda não há evento, então a posição confirmada dentro de uma cerca de oficina do envio basta para registrar a chegada.
  if (a.stage === 'ida') {
    const here = fences.find(f => f.kind === 'oficina' && !(f.supplierId && a.supplierId && f.supplierId !== a.supplierId)
      && r.trackers[f.id]?.confirmed === 'dentro' && zoneOf(pos, f.shape) === 'dentro');
    if (here) {
      a = { ...a, stage: 'oficina', arrivedSupplierAt: now, dueAt: new Date(Date.parse(now) + (a.agreedDays ?? 30) * 86400000).toISOString() };
      log(`Entrou na oficina (${here.name}): a posição já estava dentro da cerca.`);
    }
  }

  // Mesmo caso na volta: em "Voltando" e já dentro de uma cerca de usina (por exemplo, cerca desenhada onde a placa está).
  if (a.stage === 'retorno') {
    const plant = fences.find(f => f.kind === 'usina' && r.trackers[f.id]?.confirmed === 'dentro' && zoneOf(pos, f.shape) === 'dentro');
    if (plant) {
      a = { ...a, stage: 'na_usina', arrivedPlantAt: now };
      log(`Chegou na usina (${plant.name}): a posição já estava dentro da cerca. Aguardando NF de retorno.`, 'warning');
      notices.push({ to: 'fiscal', text: `${a.name} (${a.id}) chegou na usina sem NF de retorno.` });
    }
  }

  // Lacre violado fora de qualquer área autorizada.
  const auth = authorized(a, fences);
  // Fora só vale com o lado confirmado e a leitura atual também fora (o estado presumido não basta).
  const outside = auth.length > 0 && auth.every(f => r.trackers[f.id]?.confirmed === 'fora' && zoneOf(pos, f.shape) === 'fora');
  if (a.seal === 'violado' && outside) raise('lacre_fora', ['pcm', 'logistica', 'fiscal'], 'está com o lacre violado fora de área autorizada.', { alarm: true, high: true });
  else if (flags.has('lacre_fora') && (a.seal !== 'violado' || !outside)) flags.delete('lacre_fora');

  // Prazos: legal (30 e 15 dias) e o combinado com a oficina.
  const legal = legalRemaining(a, now, suppliers);
  if (legal !== null && legal <= 15) raise('prazo_legal_15', ['pcm', 'fiscal'], `tem ${Math.max(legal, 0)} dia(s) para o prazo legal da suspensão do ICMS.`, { high: true });
  else if (legal !== null && legal <= 30) raise('prazo_legal_30', ['pcm', 'fiscal'], `tem ${legal} dias para o prazo legal da suspensão do ICMS.`);
  const due = dueRemaining(a, now);
  if ((a.stage === 'ida' || a.stage === 'oficina') && due !== null && due < 0) raise('prazo_oficina', ['pcm', 'logistica'], `passou do prazo combinado com a oficina (${Math.abs(due)} dia(s) de atraso).`);

  a = { ...a, geoAlerts: [...flags] };
  return { asset: a, notices, alarms };
}

/** Confere só os prazos (legal em 30 e 15 dias, e o combinado com a oficina), sem posição. Usado ao avançar o tempo da simulação. */
export function checkDeadlines(asset: PortfolioAsset, suppliers: Supplier[], now: string): { asset: PortfolioAsset; notices: GeoNotice[] } {
  const flags = new Set(asset.geoAlerts ?? []);
  const notices: GeoNotice[] = [];
  let a = asset;
  const raise = (flag: string, to: Persona[], text: string, high = false) => {
    if (flags.has(flag)) return;
    flags.add(flag);
    a = { ...a, history: [{ at: now, who: 'Sistema (prazo)', text, tone: 'warning' as const }, ...a.history] };
    to.forEach(p => notices.push({ to: p, text: `${high ? 'ALTA PRIORIDADE: ' : ''}${a.name} (${a.id}) ${text}` }));
  };
  const legal = legalRemaining(a, now, suppliers);
  if (legal !== null && legal <= 15) raise('prazo_legal_15', ['pcm', 'fiscal'], `tem ${Math.max(legal, 0)} dia(s) para o prazo legal da suspensão do ICMS.`, true);
  else if (legal !== null && legal <= 30) raise('prazo_legal_30', ['pcm', 'fiscal'], `tem ${legal} dias para o prazo legal da suspensão do ICMS.`);
  const due = dueRemaining(a, now);
  if ((a.stage === 'ida' || a.stage === 'oficina') && due !== null && due < 0) raise('prazo_oficina', ['pcm', 'logistica'], `passou do prazo combinado com a oficina (${Math.abs(due)} dia(s) de atraso).`);
  return { asset: { ...a, geoAlerts: [...flags] }, notices };
}
