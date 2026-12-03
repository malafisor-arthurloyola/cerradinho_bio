// Modo observador (VITE_GEOFENCE_OBSERVADOR=1 no .env.local): o painel assina o broker e o banco, mostra a posição e a
// trilha do dispositivo e avisa (toast, som e notificação do navegador) quando o painel motor grava um aviso de alta
// prioridade, mas não roda o motor de cercas, não publica `alarme` nem `posicao` e não grava nada no banco.
// Sem React nem rede, para testar no Node.
import type { Notice, PortfolioAsset, PortfolioState } from './types.ts';

const env = (import.meta as { env?: Record<string, string | undefined> }).env ?? {};
export const isObserver = env.VITE_GEOFENCE_OBSERVADOR === '1';

/** Posição lida pelo observador: só atualiza o ponto e o último sinal, sem cercas, etapa, histórico ou alertas. */
export function observePosition(asset: PortfolioAsset, pos: { lat: number; lng: number }, now: string, label: string, capturedAt?: string | null): PortfolioAsset {
  return { ...asset, position: { lat: pos.lat, lng: pos.lng, label, at: capturedAt === undefined ? now : (capturedAt ?? '') }, lastSignalAt: now };
}

/** Avisos que o observador mostra na hora: os de alta prioridade (saída sem NF, lacre violado, desvio com alarme). */
export const isUrgent = (n: Notice) => n.text.startsWith('ALTA PRIORIDADE') || n.text.includes('sem NF de remessa');

export type ObserverAlert = { key: string; assetId: string; title: string; at: string; position: { lat: number; lng: number } | null };

/**
 * Avisos novos que viram alerta no observador. O motor grava o mesmo texto para várias personas (PCM e Fiscal), então
 * cada ativo e texto vira um alerta só; `seen` guarda as chaves já mostradas e é atualizado aqui.
 */
export function newAlerts(notices: Notice[], state: Pick<PortfolioState, 'assets'>, seen: Set<string>): ObserverAlert[] {
  const out: ObserverAlert[] = [];
  for (const n of notices) {
    if (seen.has(n.id)) continue;
    seen.add(n.id);
    if (!isUrgent(n)) continue;
    const key = `${n.assetId}|${n.text}|${n.at.slice(0, 16)}`; // mesmo minuto = mesma saída
    if (seen.has(key)) continue;
    seen.add(key);
    const a = state.assets.find(x => x.id === n.assetId);
    out.push({ key, assetId: n.assetId, title: n.text.replace(/^ALTA PRIORIDADE: /, ''), at: n.at, position: a?.position ? { lat: a.position.lat, lng: a.position.lng } : null });
  }
  return out;
}
