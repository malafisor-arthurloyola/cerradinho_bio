import { test } from 'node:test';
import assert from 'node:assert/strict';
import { removeSupplier } from '../src/portfolio/removeSupplier.ts';

// Dublês: registram o que foi chamado, sem banco real.
function deps(over = {}) {
  const calls = { deleted: [], dispatched: [], fencesSet: null };
  const base = {
    remoteEnabled: true,
    isObserver: false,
    deleteSuppliers: async (ids) => { calls.deleted.push(...ids); },
    dispatchRemove: (id) => { calls.dispatched.push(id); },
    setFences: (next) => { calls.fencesSet = next; },
    fences: [{ id: 'C1', supplierId: 'SUP-1' }, { id: 'C2', supplierId: 'SUP-2' }],
  };
  return { d: { ...base, ...over }, calls };
}

test('observador: nada é gravado no banco nem no estado local', async () => {
  const { d, calls } = deps({ isObserver: true });
  const r = await removeSupplier('SUP-1', d);
  assert.deepEqual(r, { done: false, reason: 'observer' });
  assert.equal(calls.deleted.length, 0);
  assert.equal(calls.dispatched.length, 0);
  assert.equal(calls.fencesSet, null);
});

test('modo real: oficina sai do banco antes das cercas e o estado local é atualizado', async () => {
  const order = [];
  const { d, calls } = deps({
    deleteSuppliers: async (ids) => { order.push('delete'); calls.deleted.push(...ids); },
    setFences: (next) => { order.push('fences'); calls.fencesSet = next; },
  });
  const r = await removeSupplier('SUP-1', d);
  assert.deepEqual(r, { done: true });
  assert.deepEqual(calls.deleted, ['SUP-1']);
  assert.deepEqual(calls.dispatched, ['SUP-1']);
  // a cerca da SUP-1 saiu; a da SUP-2 ficou
  assert.deepEqual(calls.fencesSet.map(f => f.id), ['C2']);
  // ordem: banco primeiro, cercas depois
  assert.deepEqual(order, ['delete', 'fences']);
});

test('falha ao apagar a oficina no banco preserva as cercas e o estado local', async () => {
  const { d, calls } = deps({ deleteSuppliers: async () => { throw new Error('banco fora'); } });
  const r = await removeSupplier('SUP-1', d);
  assert.deepEqual(r, { done: false, reason: 'remote_failed' });
  assert.equal(calls.dispatched.length, 0, 'não remove do estado local');
  assert.equal(calls.fencesSet, null, 'não mexe nas cercas');
});

test('sem banco (demo): remove do estado local sem chamar o banco', async () => {
  const { d, calls } = deps({ remoteEnabled: false });
  const r = await removeSupplier('SUP-1', d);
  assert.deepEqual(r, { done: true });
  assert.equal(calls.deleted.length, 0, 'não chama o banco');
  assert.deepEqual(calls.dispatched, ['SUP-1']);
  assert.deepEqual(calls.fencesSet.map(f => f.id), ['C2']);
});

test('oficina sem cercas ligadas: remove só a oficina, sem tocar nas cercas', async () => {
  const { d, calls } = deps({ fences: [{ id: 'C2', supplierId: 'SUP-2' }] });
  const r = await removeSupplier('SUP-1', d);
  assert.deepEqual(r, { done: true });
  assert.deepEqual(calls.deleted, ['SUP-1']);
  assert.equal(calls.fencesSet, null, 'sem cercas ligadas, setFences não é chamado');
});
