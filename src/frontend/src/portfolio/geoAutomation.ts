// Automação por cerca virtual: dada uma posição nova de um ativo, decide a etapa, os alertas e os
// pedidos de alarme. Sem React nem rede, para testar e reaproveitar no store.
import { applyEvents, evaluateFences } from './geofence.ts';
import type { Fence, FenceKind, LatLng } from './geofence.ts';
import { dueRemaining, legalRemaining } from './logic.ts';
import type { HistoryEntry, Persona, PortfolioAsset, Stage, Supplier } from './types.ts';

export type GeoNotice = { to: Persona; text: string };
export type GeoResult = { asset: PortfolioAsset; notices: GeoNotice[]; alarms: string[] };

const PRE_SHIPMENT: Stage[] = ['planejamento', 'aguardando_nf', 'aguardando_coleta'];
const ALARM_FENCES: FenceKind[] = ['usina', 'autorizada'];

/** Cercas em que o lacre pode estar aberto: usina, áreas autorizadas e a oficina do ativo. */
const authorized = (a: PortfolioAsset, fences: Fence[]) =>
  fences.filter(f => ALARM_FENCES.includes(f.kind) || (f.kind === 'oficina' && (!f.supplierId || f.supplierId === a.supplierId)));

export function applyPosition(asset: PortfolioAsset, pos: LatLng, fences: Fence[], suppliers: Supplier[], now: string): GeoResult {
  const r = evaluateFences(asset.fenceState ?? {}, pos, fences);
  let a: PortfolioAsset = { ...asset, position: { lat: pos.lat, lng: pos.lng, label: 'Posição do dispositivo', at: now }, lastSignalAt: now, fenceState: r.trackers };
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
    if (wrongWorkshop && e.change === 'entrou' && (a.stage === 'ida' || a.stage === 'retorno')) {
      raise(`desvio:${e.fenceId}`, ['pcm', 'logistica'], `entrou em ${fence!.name}, que não é a oficina do envio (desvio de rota).`, { alarm: true });
    }
    if (wrongWorkshop && e.change === 'saiu') flags.delete(`desvio:${e.fenceId}`);
    if (wrongWorkshop) continue; // oficina errada não muda a etapa
    const to = applyEvents(a.stage, [e]).stage;
    if (to === a.stage) continue;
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
      log('Chegou na usina. Aguardando NF de retorno.', 'warning');
      notices.push({ to: 'fiscal', text: `${a.name} (${a.id}) chegou na usina sem NF de retorno.` });
    }
  }

  // Lacre violado fora de qualquer área autorizada.
  const auth = authorized(a, fences);
  const outside = auth.length > 0 && auth.every(f => r.trackers[f.id]?.confirmed === 'fora');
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
