// Remoção de oficina: consistente entre o banco (oficina e cercas) e o estado local.
// Extraída para ser testada com dublês. Regras (issue #243, revisão do !179):
// - No modo observador, a ação é bloqueada por inteiro: nada é gravado no banco nem no estado local.
// - No modo real, a oficina sai do banco PRIMEIRO; só depois as cercas ligadas.
//   Se a oficina falhar, nada mais é tocado (sem cadastro inconsistente).
//   Se a oficina sair mas as cercas falharem, a oficina é reinserida (recuperação) e a ação volta ao início.
// - O estado local (dispatch/setFences) só muda depois de a persistência remota concluir por inteiro.

import type { Fence } from './geofence';
import type { Supplier } from './types';

export type RemoveSupplierDeps = {
  remoteEnabled: boolean;
  isObserver: boolean;
  /** Apaga a oficina no banco. Lança em caso de falha. */
  deleteSuppliers: (ids: string[]) => Promise<void>;
  /** Reinsere a oficina no banco para recuperar uma falha parcial. Lança em caso de falha. */
  restoreSuppliers: (list: Supplier[]) => Promise<void>;
  /** Apaga no banco as cercas indicadas. Lança em caso de falha. */
  deleteFencesRemote: (ids: string[]) => Promise<void>;
  /** A oficina que está sendo removida, para eventual recuperação. */
  supplier: Supplier;
  /** Remove a oficina do estado local (reducer). */
  dispatchRemove: (id: string) => void;
  /** Atualiza as cercas no estado local (sem persistir; a persistência já foi feita aqui). */
  setFencesLocal: (next: Fence[]) => void;
  /** Lista atual de cercas. */
  fences: Fence[];
};

export type RemoveSupplierResult =
  | { done: true }
  | { done: false; reason: 'observer' | 'remote_failed' | 'fences_failed_recovered' | 'fences_failed_orphan' };

/**
 * Remove uma oficina e as cercas ligadas a ela, mantendo banco e estado local coerentes.
 * As duas exclusões remotas concluem juntas: se a das cercas falhar depois de a oficina sair,
 * a oficina é reinserida para não deixar cercas órfãs. Retorna o resultado para a UI avisar o usuário.
 */
export async function removeSupplier(id: string, deps: RemoveSupplierDeps): Promise<RemoveSupplierResult> {
  // Observador não grava nada, nem no banco nem localmente.
  if (deps.isObserver) return { done: false, reason: 'observer' };

  const linked = deps.fences.filter(f => f.supplierId === id);
  const linkedIds = linked.map(f => f.id);

  if (deps.remoteEnabled) {
    // 1. Oficina sai do banco. Se falhar, nada mais é tocado.
    try {
      await deps.deleteSuppliers([id]);
    } catch {
      return { done: false, reason: 'remote_failed' };
    }
    // 2. Cercas ligadas saem do banco. Se falhar, recupera a oficina para não deixar cerca órfã.
    if (linkedIds.length) {
      try {
        await deps.deleteFencesRemote(linkedIds);
      } catch {
        try {
          await deps.restoreSuppliers([deps.supplier]);
          return { done: false, reason: 'fences_failed_recovered' };
        } catch {
          // Não deu para reinserir a oficina: o banco ficou sem a oficina e ainda com as cercas.
          return { done: false, reason: 'fences_failed_orphan' };
        }
      }
    }
  }

  // Só depois de o banco concluir por inteiro o estado local muda.
  deps.dispatchRemove(id);
  if (linked.length) deps.setFencesLocal(deps.fences.filter(f => f.supplierId !== id));
  return { done: true };
}
