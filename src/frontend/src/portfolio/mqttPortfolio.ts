// No modo MQTT a carteira vem do status do dispositivo, sem a base fictícia (seed.ts).
import type { Asset, Event, Snapshot } from '@/services/types';
import type { HistoryEntry, PortfolioAsset, PortfolioState, SealState, Stage } from './types';

const SEAL: Record<Asset['seal'], SealState> = {
  intact: 'integro',
  violated: 'violado',
  authorized: 'autorizado',
  reapply: 'integro',
  unknown: 'sem_lacre',
};
const TONE: Record<Event['kind'], HistoryEntry['tone']> = { critical: 'critical', warning: 'warning', success: 'success', info: 'info' };

function stageOf(a: Asset): Stage {
  if (a.closedAt) return 'encerrado';
  if (a.returnedAt) return 'na_usina';
  if (a.departedAt) return 'oficina';
  return 'planejamento';
}

function toPortfolioAsset(a: Asset, events: Event[]): PortfolioAsset {
  return {
    id: a.id,
    name: a.name,
    om: a.cycleId ?? '—',
    area: '—',
    owner: a.owner || '—',
    criticality: 'media',
    photo: null,
    tag: a.tag || null,
    sealApplied: a.seal !== 'unknown',
    stage: stageOf(a),
    supplierId: null,
    quote: null,
    agreedDays: null,
    problem: a.description ?? '',
    createdAt: a.monitoringStartedAt ?? a.departedAt ?? '',
    nfRequestedAt: null,
    remittance: null,
    pickupRequestedAt: null,
    departedAt: a.departedAt || null,
    arrivedSupplierAt: null,
    dueAt: a.dueAt || null,
    returnStartedAt: null,
    arrivedPlantAt: a.returnedAt,
    returnInvoice: null,
    closedAt: a.closedAt,
    seal: SEAL[a.seal],
    battery: a.battery,
    lastSignalAt: a.lastContact,
    position: a.position && a.position.at ? { lat: a.position.lat, lng: a.position.lng, label: a.position.label, at: a.position.at } : null,
    lastFollowUpAt: null,
    history: events
      .filter(e => e.assetId === a.id)
      .map(e => ({ at: e.occurredAt, who: 'Dispositivo', text: e.title, tone: TONE[e.kind] })),
  };
}

export function portfolioFromSnapshot(s: Snapshot | undefined): PortfolioState {
  return {
    now: s?.asOf ?? new Date().toISOString(),
    assets: (s?.assets ?? []).map(a => toPortfolioAsset(a, s?.events ?? [])),
    suppliers: [],
    notices: [],
    freeTags: [],
  };
}
