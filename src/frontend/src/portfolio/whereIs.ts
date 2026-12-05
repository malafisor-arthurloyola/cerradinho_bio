// "Onde está": traduz a posição de cada ativo em texto e em lista por cerca ou oficina. Sem React.
import { centerOf, distanceM, zoneOf } from './geofence.ts';
import type { Fence } from './geofence.ts';
import { isNoSignal } from './logic.ts';
import type { PortfolioAsset, Stage, Supplier } from './types.ts';

export type PlaceKind = 'cerca' | 'oficina' | 'usina' | 'transito' | 'sem_sinal' | 'sem_posicao';
export type Where = {
  kind: PlaceKind;
  text: string; // frase pronta para a tela
  fenceId?: string;
  supplierId?: string;
  since: string | null; // desde quando está ali (ISO), quando se sabe
};

const AT_PLANT: Stage[] = ['planejamento', 'aguardando_nf', 'aguardando_coleta', 'na_usina'];
const PLANT_FALLBACK = { lat: -18.42, lng: -52.6 };
const hoursBetween = (from: string, to: string) => Math.max(0, (Date.parse(to) - Date.parse(from)) / 3600000);

/** Texto curto de duração: "há 20 min", "há 5 h", "há 3 dias". */
export function ago(from: string | null, now: string): string {
  if (!from) return 'sem horário';
  const h = hoursBetween(from, now);
  if (h < 1) return `há ${Math.max(1, Math.round(h * 60))} min`;
  if (h < 48) return `há ${Math.round(h)} h`;
  return `há ${Math.round(h / 24)} dias`;
}

/** Desde quando o ativo está no lugar atual, pelas datas já registradas na carteira. */
export function sinceOf(a: PortfolioAsset): string | null {
  if (a.stage === 'oficina') return a.arrivedSupplierAt ?? a.lastSignalAt;
  if (a.stage === 'na_usina') return a.arrivedPlantAt ?? a.lastSignalAt;
  if (a.stage === 'ida') return a.departedAt ?? a.lastSignalAt;
  if (a.stage === 'retorno') return a.returnStartedAt ?? a.lastSignalAt;
  return a.lastSignalAt;
}

export function whereIs(a: PortfolioAsset, fences: Fence[], suppliers: Supplier[], now: string): Where {
  const sup = suppliers.find(s => s.id === a.supplierId);
  if (a.stage === 'encerrado') return { kind: 'usina', text: 'Ciclo encerrado, na usina', since: a.closedAt };
  if (a.tag && isNoSignal(a, now)) {
    return { kind: 'sem_sinal', text: `Sem sinal ${ago(a.lastSignalAt, now)}`, since: a.lastSignalAt };
  }
  if (a.position) {
    const inside = fences.find(f => zoneOf(a.position!, f.shape) === 'dentro');
    if (inside) {
      const other = inside.kind === 'oficina' && !!inside.supplierId && !!a.supplierId && inside.supplierId !== a.supplierId;
      const kind = other ? 'cerca' : inside.kind === 'oficina' ? 'oficina' : inside.kind === 'usina' ? 'usina' : 'cerca';
      return { kind, text: other ? `Na cerca ${inside.name} (outra oficina)` : `Dentro da cerca ${inside.name}`, fenceId: inside.id, supplierId: inside.supplierId, since: sinceOf(a) };
    }
    // Sem cerca por perto: a etapa diz onde ele está; só ida e retorno contam como estrada.
    if (a.stage === 'oficina' && sup) return { kind: 'oficina', text: `Na oficina ${sup.name}`, supplierId: sup.id, since: sinceOf(a) };
    // Com cerca de usina desenhada, a posição conta: antes da saída, estar longe dela é "fora da usina" (não "na usina").
    const hasUsina = fences.some(f => f.kind === 'usina');
    if (a.stage === 'na_usina' || (AT_PLANT.includes(a.stage) && !hasUsina)) return { kind: 'usina', text: 'Na usina', since: sinceOf(a) };
    // A distância é até a usina mais próxima (pode haver mais de uma cerca de usina).
    const usinas = fences.filter(f => f.kind === 'usina');
    const origin = usinas.length ? centerOf(usinas.reduce((best, f) => (distanceM(a.position!, centerOf(f.shape)) < distanceM(a.position!, centerOf(best.shape)) ? f : best), usinas[0]).shape) : PLANT_FALLBACK;
    const meters = distanceM(a.position, origin);
    const dist = meters < 1000 ? `${Math.round(meters / 10) * 10} m` : `${Math.round(meters / 1000)} km`;
    return { kind: 'transito', text: `${AT_PLANT.includes(a.stage) ? 'Fora da usina' : 'Em trânsito'}, a ${dist} da usina`, since: sinceOf(a) };
  }
  if (a.stage === 'oficina' && sup) return { kind: 'oficina', text: `Na oficina ${sup.name}`, supplierId: sup.id, since: sinceOf(a) };
  if (AT_PLANT.includes(a.stage)) return { kind: 'usina', text: 'Na usina', since: sinceOf(a) };
  if (a.stage === 'ida' || a.stage === 'retorno') return { kind: 'transito', text: a.stage === 'ida' ? 'Em trânsito para a oficina' : 'Em trânsito de volta à usina', since: sinceOf(a) };
  return { kind: 'sem_posicao', text: 'Ainda sem posição', since: null };
}

export type InPlace = { asset: PortfolioAsset; where: Where };

/** Ativos que estão dentro de uma cerca (pela posição) ou, nas oficinas sem cerca, na etapa "oficina". */
export function assetsInFence(fence: Fence, assets: PortfolioAsset[], fences: Fence[], suppliers: Supplier[], now: string): InPlace[] {
  return assets
    .filter(a => a.stage !== 'encerrado')
    .map(asset => ({ asset, where: whereIs(asset, fences, suppliers, now) }))
    .filter(x => x.where.fenceId === fence.id);
}

/** Ativos em reparo no fornecedor, tenham ou não cerca desenhada. */
export function assetsAtSupplier(supplierId: string, assets: PortfolioAsset[]): PortfolioAsset[] {
  return assets.filter(a => a.stage === 'oficina' && a.supplierId === supplierId);
}
