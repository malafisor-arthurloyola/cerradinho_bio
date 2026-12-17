import { deleteSuppliers, remoteEnabled, upsertSuppliers } from './remote';
import { isObserver } from './observer';
import { removeSupplier } from './removeSupplier';
import { defaultFenceStore } from './fenceStore';
import { usePortfolio } from './store';
import { isOpen } from './logic';

/**
 * Remover uma oficina (e as cercas ligadas a ela) a partir de qualquer tela: lista de oficinas ou ponto no mapa.
 * No modo observador a ação é bloqueada; no modo real a oficina sai do banco antes das cercas, para não deixar
 * cerca órfã se a gravação falhar (ver removeSupplier).
 */
export function useRemoveSupplier() {
  const { state, dispatch, fences, setFences } = usePortfolio();
  const busyOf = (id: string) => state.assets.filter(a => isOpen(a) && a.supplierId === id).length;
  /** Devolve true quando a oficina saiu (banco e tela); false se foi recusada, cancelada ou falhou. */
  const remove = async (id: string): Promise<boolean> => {
    const supplier = state.suppliers.find(s => s.id === id);
    if (!supplier || isObserver || busyOf(id) > 0) return false;
    const linked = fences.filter(f => f.supplierId === id);
    const extra = linked.length ? ` e ${linked.length === 1 ? 'a cerca ligada a ela' : `as ${linked.length} cercas ligadas a ela`}` : '';
    if (!window.confirm(`Remover a oficina ${supplier.name}${extra}? Isso não pode ser desfeito.`)) return false;
    return removeSupplier(id, {
      remoteEnabled, isObserver, deleteSuppliers, restoreSuppliers: upsertSuppliers,
      deleteFencesRemote: ids => defaultFenceStore.save(fences.filter(f => !ids.includes(f.id)), fences),
      supplier, dispatchRemove: i => dispatch({ type: 'remove_supplier', id: i }),
      setFencesLocal: setFences, fences,
    }).then(r => {
      if (r.done) return true;
      if (r.reason === 'remote_failed') window.alert('Não foi possível remover a oficina no banco. Nada foi alterado; tente de novo.');
      else if (r.reason === 'fences_failed_recovered') window.alert('A oficina não saiu: falhou ao remover as cercas e a oficina foi restaurada. Tente de novo.');
      else if (r.reason === 'fences_failed_orphan') window.alert('Falha ao remover as cercas e ao restaurar a oficina. Recarregue e confira o cadastro antes de repetir.');
      return false;
    });
  };
  return { remove, busyOf };
}
