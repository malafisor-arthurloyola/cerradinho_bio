// Cenário de teste de campo: sai do Inteli (usina), vai à USP (oficina de teste) e volta.
// Tudo que ele cria tem identificador próprio, para o botão "Limpar cenário" apagar sem tocar nos dados reais.
import { centerOf, distanceM } from './geofence.ts';
import type { Fence } from './geofence.ts';
import type { PortfolioAsset, Supplier } from './types.ts';

// Inteli: Av. Prof. Almeida Prado, 520 (Nominatim: -23.55585, -46.73395; bate com a cerca "Inteli" desenhada).
export const INTELI = { lat: -23.55585, lng: -46.73395 };
// USP, Rua do Matão (Cidade Universitária), a cerca de 500 m do Inteli (Nominatim: -23.56004, -46.73235).
export const USP = { lat: -23.56004, lng: -46.73235 };

export const SCENARIO = {
  supplierId: 'SUP-TESTE-USP',
  withNfId: 'AT-TESTE-1',
  noNfId: 'AT-TESTE-2',
  fenceInteliId: 'cerca-teste-inteli',
  fenceUspId: 'cerca-teste-usp',
} as const;

export const isScenarioAsset = (id: string) => id.startsWith('AT-TESTE');
export const scenarioFence = (id: string) => id.startsWith('cerca-teste-');

export type ScenarioPlan = { supplier: Supplier; assets: PortfolioAsset[]; fences: Fence[]; reusedInteli: Fence | null };

function blankAsset(now: string): Omit<PortfolioAsset, 'id' | 'name' | 'om' | 'stage' | 'tag' | 'remittance' | 'history'> {
  return {
    area: 'Utilidades', owner: 'Geraldo (PCM)', criticality: 'media', photo: null, sealApplied: true, supplierId: SCENARIO.supplierId,
    quote: 5000, agreedDays: 10, problem: 'Ativo de teste do cenário Inteli → USP (dados fictícios).', createdAt: now, nfRequestedAt: now,
    pickupRequestedAt: null, departedAt: null, arrivedSupplierAt: null, dueAt: null, returnStartedAt: null, arrivedPlantAt: null,
    returnInvoice: null, closedAt: null, seal: 'integro', battery: 90, lastSignalAt: now, position: null, lastFollowUpAt: null,
    fenceState: undefined, geoAlerts: [],
  };
}

/** Monta o cenário: oficina "USP (teste)", cercas (reaproveita a do Inteli se já existir) e dois ativos, com e sem NF. */
/** `supplierId` troca a oficina de destino dos ativos de teste (por padrão, a "USP (teste)"). */
export function buildScenario(now: string, fences: Fence[], supplierId: string = SCENARIO.supplierId): ScenarioPlan {
  const supplier: Supplier = {
    id: SCENARIO.supplierId, name: 'USP (teste)', city: 'São Paulo', uf: 'SP', contact: 'Teste de campo', email: 'teste@example.com', phone: '(11) 0000-0000',
    lat: USP.lat, lng: USP.lng,
  };
  const reusedInteli = fences.find(f => f.kind === 'usina' && distanceM(centerOf(f.shape), INTELI) < 300) ?? null;
  const plan: Fence[] = [];
  if (!reusedInteli) plan.push({ id: SCENARIO.fenceInteliId, name: 'Inteli (teste)', kind: 'usina', shape: { type: 'circle', center: INTELI, radiusM: 100 } });
  plan.push({ id: SCENARIO.fenceUspId, name: 'USP (teste)', kind: 'oficina', supplierId: SCENARIO.supplierId, shape: { type: 'circle', center: USP, radiusM: 120 } });
  const note = (text: string) => [{ at: now, who: 'Sistema (cenário)', text }];
  const withNf: PortfolioAsset = {
    ...blankAsset(now), id: SCENARIO.withNfId, name: 'Ativo de teste (com NF)', om: 'OM-TESTE-1', stage: 'aguardando_coleta', tag: 'GT-TESTE1',
    remittance: { number: 'NF-TESTE-1', series: '1', issuedAt: now, cfop: '6.915', value: 5000 },
    history: note('Cenário de teste criado: NF de remessa emitida, aguardando a saída do Inteli.'),
  };
  const noNf: PortfolioAsset = {
    ...blankAsset(now), id: SCENARIO.noNfId, name: 'Ativo de teste (sem NF)', om: 'OM-TESTE-2', stage: 'aguardando_nf', tag: 'GT-TESTE2', remittance: null,
    history: note('Cenário de teste criado: sem NF de remessa, para testar o alarme de saída sem NF.'),
  };
  return { supplier, assets: [withNf, noNf].map(a => ({ ...a, supplierId })), fences: plan, reusedInteli };
}
