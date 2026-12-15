// Remoção de oficina: consistente entre o banco (oficina e cercas) e o estado local.
// Extraída para ser testada com dublês. Regras (issue #243, revisão do !179):
// - No modo observador, a ação é bloqueada por inteiro: nada é gravado no banco nem no estado local.
// - No modo real, a oficina sai do banco PRIMEIRO; só depois as cercas ligadas são removidas.
//   Se a remoção da oficina falhar, as cercas são preservadas (sem cadastro inconsistente).
// - O estado local (dispatch/setFences) só muda depois de a persistência remota ter sucesso.

import type { Fence } from './geofence';

export type RemoveSupplierDeps = {
  remoteEnabled: boolean;
  isObserver: boolean;
  /** Apaga a oficina no banco. Lança em caso de falha. */
  deleteSuppliers: (ids: string[]) => Promise<void>;
  /** Remove a oficina do estado local (reducer). */
  dispatchRemove: (id: string) => void;
  /** Grava a nova lista de cercas (banco + estado local). */
  setFences: (next: Fence[]) => void;
  /** Lista atual de cercas. */
  fences: Fence[];
};

export type RemoveSupplierResult =
  | { done: true }
  | { done: false; reason: 'observer' | 'remote_failed' };

/**
 * Executa a remoção de uma oficina e das cercas ligadas a ela, mantendo banco e estado local coerentes.
 * Retorna o resultado para a UI avisar o usuário quando a ação não se concluiu.
 */
export async function removeSupplier(id: string, deps: RemoveSupplierDeps): Promise<RemoveSupplierResult> {
  // Observador não grava nada, nem no banco nem localmente.
  if (deps.isObserver) return { done: false, reason: 'observer' };

  const linked = deps.fences.filter(f => f.supplierId === id);

  // Modo real: a oficina sai do banco primeiro. Se falhar, nada mais é tocado.
  if (deps.remoteEnabled) {
    try {
      await deps.deleteSuppliers([id]);
    } catch {
      return { done: false, reason: 'remote_failed' };
    }
  }

  // Só depois do banco (ou quando não há banco) o estado local e as cercas mudam.
  deps.dispatchRemove(id);
  if (linked.length) deps.setFences(deps.fences.filter(f => f.supplierId !== id));
  return { done: true };
}
