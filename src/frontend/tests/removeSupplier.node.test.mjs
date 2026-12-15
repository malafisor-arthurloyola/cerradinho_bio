import { test } from 'node:test';
import assert from 'node:assert/strict';
import { removeSupplier } from '../src/portfolio/removeSupplier.ts';

const supplier = { id: 'SUP-1', name: 'Oficina Alfa', city: 'Rio Verde', uf: 'GO' };

// Dublês: registram chamadas e permitem forçar falhas. Sem banco real.
function deps(over = {}) {
  const calls = { deleted: [], restored: [], fencesDeleted: null, dispatched: [], fencesSet: null, order: [] };
  const base = {
    remoteEnabled: true,
    isObserver: false,
    supplier,
    deleteSuppliers: async (ids) => { calls.order.push('delSup'); calls.deleted.push(...ids); },
    restoreSuppliers: async (list) => { calls.order.push('restore'); calls.restored.push(...list.map(s => s.id)); },
    deleteFencesRemote: async (ids) => { calls.order.push('delFence'); calls.fencesDeleted = ids; },
    dispatchRemove: (id) => { calls.dispatched.push(id); },
    setFencesLocal: (next) => { calls.fencesSet = next; },
    fences: [{ id: 'C1', supplierId: 'SUP-1' }, { id: 'C2', supplierId: 'SUP-2' }],
  };
  return { d: { ...base, ...over }, calls };
}

test('observador: nada é gravado no banco nem no estado local', async () => {
  const { d, calls } = deps({ isObserver: true });
  const r = await removeSupplier('SUP-1', d);
  assert.deepEqual(r, { done: false, reason: 'observer' });
  assert.deepEqual(calls.order, []);
  assert.equal(calls.dispatched.length, 0);
  assert.equal(calls.fencesSet, null);
});

test('modo real: oficina sai antes das cercas e o estado local é atualizado ao fim', async () => {
  const { d, calls } = deps();
  const r = await removeSupplier('SUP-1', d);
  assert.deepEqual(r, { done: true });
  assert.deepEqual(calls.order, ['delSup', 'delFence']);
  assert.deepEqual(calls.deleted, ['SUP-1']);
  assert.deepEqual(calls.fencesDeleted, ['C1']);
  assert.deepEqual(calls.dispatched, ['SUP-1']);
  assert.deepEqual(calls.fencesSet.map(f => f.id), ['C2']);
});

test('falha ao apagar a oficina: nada mais é tocado', async () => {
  const { d, calls } = deps({ deleteSuppliers: async () => { calls.order.push('delSup'); throw new Error('banco fora'); } });
  const r = await removeSupplier('SUP-1', d);
  assert.deepEqual(r, { done: false, reason: 'remote_failed' });
  assert.deepEqual(calls.order, ['delSup']);
  assert.equal(calls.fencesDeleted, null);
  assert.equal(calls.dispatched.length, 0);
  assert.equal(calls.fencesSet, null);
});

test('falha ao apagar as cercas depois da oficina: reinsere a oficina e não altera o estado local', async () => {
  const { d, calls } = deps({ deleteFencesRemote: async () => { calls.order.push('delFence'); throw new Error('cerca fora'); } });
  const r = await removeSupplier('SUP-1', d);
  assert.deepEqual(r, { done: false, reason: 'fences_failed_recovered' });
  assert.deepEqual(calls.order, ['delSup', 'delFence', 'restore']);
  assert.deepEqual(calls.restored, ['SUP-1'], 'a oficina foi reinserida');
  assert.equal(calls.dispatched.length, 0, 'estado local intacto');
  assert.equal(calls.fencesSet, null);
});

test('falha nas cercas e também ao reinserir a oficina: sinaliza órfão', async () => {
  const { d, calls } = deps({
    deleteFencesRemote: async () => { calls.order.push('delFence'); throw new Error('cerca fora'); },
    restoreSuppliers: async () => { calls.order.push('restore'); throw new Error('restore fora'); },
  });
  const r = await removeSupplier('SUP-1', d);
  assert.deepEqual(r, { done: false, reason: 'fences_failed_orphan' });
  assert.equal(calls.dispatched.length, 0);
});

test('sem banco (demo): remove do estado local sem chamar o banco', async () => {
  const { d, calls } = deps({ remoteEnabled: false });
  const r = await removeSupplier('SUP-1', d);
  assert.deepEqual(r, { done: true });
  assert.deepEqual(calls.order, []);
  assert.deepEqual(calls.dispatched, ['SUP-1']);
  assert.deepEqual(calls.fencesSet.map(f => f.id), ['C2']);
});

test('oficina sem cercas ligadas: remove só a oficina, sem tocar nas cercas', async () => {
  const { d, calls } = deps({ fences: [{ id: 'C2', supplierId: 'SUP-2' }] });
  const r = await removeSupplier('SUP-1', d);
  assert.deepEqual(r, { done: true });
  assert.deepEqual(calls.order, ['delSup']);
  assert.equal(calls.fencesDeleted, null);
  assert.equal(calls.fencesSet, null);
});
