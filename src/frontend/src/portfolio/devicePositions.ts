// Qual posição de cada placa ainda não passou pelo motor da cerca. Função pura, para testar no Node.
import type { PortfolioAsset } from './types.ts';

/** Idade máxima de uma posição para o motor da cerca tratá-la como leitura nova. */
export const FRESH_FIX_MS = 120_000;
/**
 * Sem fix, a placa repete a última posição válida (ou só a referência guardada na NVS, sem idade). Isso não é uma leitura
 * nova: contar essa posição como leitura confirmava "saiu da usina" com a placa parada dentro de casa.
 */
export const isFreshFix = (at: string | null | undefined, now: number) => !!at && now - Date.parse(at) <= FRESH_FIX_MS;

export type DeviceReading = { tag?: string | null; lastContact?: string | null; position?: { lat: number; lng: number; at?: string | null } | null };
export type PositionToApply = { id: string; lat: number; lng: number; at: string | null; stamp: string };

/**
 * Todas as placas com posição e ativo na carteira (o status pode chegar sem `lastContact`, então ele não é exigido) (mesma TAG), menos a acompanhada (`skipTag`, tratada à parte com
 * a leitura rápida). Só entra a posição que mudou desde a última aplicada (`seen`, por ativo).
 */
export function positionsToApply(devices: DeviceReading[], assets: Pick<PortfolioAsset, 'id' | 'tag'>[], seen: Map<string, string>, skipTag?: string | null, now = Date.now()): PositionToApply[] {
  const out: PositionToApply[] = [];
  for (const d of devices) {
    const p = d.position;
    if (!d.tag || d.tag === skipTag || !p || !Number.isFinite(p.lat) || !Number.isFinite(p.lng) || !isFreshFix(p.at, now)) continue;
    const asset = assets.find(a => a.tag === d.tag);
    if (!asset) continue;
    const stamp = `${asset.id}|${p.lat},${p.lng},${p.at ?? ''}`;
    if (seen.get(asset.id) === stamp) continue;
    out.push({ id: asset.id, lat: p.lat, lng: p.lng, at: p.at ?? null, stamp });
  }
  return out;
}
