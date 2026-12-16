// Comando `cercas` (card #269): diz à placa onde ficam a usina e a oficina e se há viagem em andamento, para ela
// enviar mais vezes perto delas. Funções puras, sem rede nem React.
import { distanceM, type Fence, type LatLng } from './geofence.ts';
import type { Stage } from './types.ts';

// Limites do raio aceitos pelo firmware (include/power_rules.h).
const MIN_RADIUS_M = 10;
const MAX_RADIUS_M = 50000;

/** Círculo que envolve a cerca: o próprio círculo ou, no polígono, a média dos vértices com o vértice mais distante. */
export function enclosingCircle(shape: Fence['shape']): { center: LatLng; radiusM: number } {
  if (shape.type === 'circle') return { center: shape.center, radiusM: shape.radiusM };
  const n = shape.points.length;
  const center = { lat: shape.points.reduce((s, p) => s + p.lat, 0) / n, lng: shape.points.reduce((s, p) => s + p.lng, 0) / n };
  return { center, radiusM: Math.max(...shape.points.map(p => distanceM(center, p))) };
}

const field = (fence: Fence): string => {
  const { center, radiusM } = enclosingCircle(fence.shape);
  const radius = Math.min(MAX_RADIUS_M, Math.max(MIN_RADIUS_M, Math.ceil(radiusM)));
  return `${center.lat.toFixed(6)},${center.lng.toFixed(6)},${radius}`;
};

export type TripAsset = { stage: Stage; supplierId: string | null; forcedCloseAt?: string };

/**
 * `true` com o ativo na estrada, `false` quando chegou ou o ciclo acabou, `null` quando ainda não há o que avisar
 * (antes da coleta a placa segue como está).
 */
export function tripOf(asset: TripAsset): boolean | null {
  if (asset.forcedCloseAt) return false;
  if (asset.stage === 'ida' || asset.stage === 'retorno') return true;
  return asset.stage === 'oficina' || asset.stage === 'na_usina' || asset.stage === 'encerrado' ? false : null;
}

/** Corpo do comando sem o `id`. `null` sem cerca de usina nem de oficina: não há o que mandar. */
export function nearBody(asset: TripAsset, fences: Fence[], trip: boolean): { usina?: string; oficina?: string; viagem: boolean } | null {
  const plant = fences.find(f => f.kind === 'usina');
  const shops = fences.filter(f => f.kind === 'oficina');
  // A cerca da oficina deste envio; sem vínculo, só vale quando existe uma única oficina sem dono.
  const unlinked = shops.filter(f => !f.supplierId);
  const shop = shops.find(f => asset.supplierId && f.supplierId === asset.supplierId) ?? (unlinked.length === 1 ? unlinked[0] : undefined);
  if (!plant && !shop) return null;
  return { ...(plant ? { usina: field(plant) } : {}), ...(shop ? { oficina: field(shop) } : {}), viagem: trip };
}

/**
 * Se o comando deve sair. `last` é o último corpo publicado por este navegador; `boardOnTrip`, se o status da placa traz
 * `zona` (viagem ligada nela): assim a chegada registrada em outro computador também desliga a viagem. `repeated` evita
 * publicar de novo enquanto a placa dorme e o status antigo continua no broker.
 */
export function shouldPublish(trip: boolean, signature: string, last: string | undefined, boardOnTrip: boolean, repeated: boolean): boolean {
  if (trip) return signature !== last;
  if (boardOnTrip && !repeated) return true;
  return signature !== last && !!last?.includes('"viagem":true');
}

const every = (s: number) => (s < 90 ? `${s} s` : s < 5400 ? `${Math.round(s / 60)} min` : `${Math.round(s / 3600)} h`);
const WHY: Record<string, string> = { perto: 'perto da cerca', transito: 'em trânsito', longe: 'longe das cercas' };

/** "Placa enviando a cada 5 min (perto da cerca)". */
export const rateText = (janelaS: number, zona?: string) => `Placa enviando a cada ${every(janelaS)} (${(zona && WHY[zona]) || 'modo economia'})`;
