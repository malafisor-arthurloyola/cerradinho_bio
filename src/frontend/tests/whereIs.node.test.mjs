import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createPortfolio } from '../src/portfolio/seed.ts';
import { ago, assetsAtSupplier, assetsInFence, whereIs } from '../src/portfolio/whereIs.ts';

const NOW = '2026-11-18T15:00:00Z';
const s = createPortfolio(NOW);
const mLat = m => m / 111195;
const P0 = { lat: -18.42, lng: -52.6 };
const at = (east, north = 0) => ({ lat: P0.lat + mLat(north), lng: P0.lng + mLat(east) / Math.cos((P0.lat * Math.PI) / 180) });
const sq = (c, h) => ({ type: 'polygon', points: [at(c - h, -h), at(c + h, -h), at(c + h, h), at(c - h, h)] });
const fences = [{ id: 'u', name: 'Usina', kind: 'usina', shape: sq(0, 150) }, { id: 'o', name: 'Alfa', kind: 'oficina', shape: sq(5000, 150) }];
const asset = (over = {}) => ({ ...s.assets.find(a => a.stage === 'ida'), lastSignalAt: NOW, ...over });
const pos = p => ({ ...p, label: 'x', at: NOW });

test('duração em texto', () => {
  assert.equal(ago('2026-11-18T14:40:00Z', NOW), 'há 20 min');
  assert.equal(ago('2026-11-18T10:00:00Z', NOW), 'há 5 h');
  assert.equal(ago('2026-11-15T15:00:00Z', NOW), 'há 3 dias');
});

test('dentro da cerca, em trânsito com distância e sem sinal', () => {
  const inside = whereIs(asset({ position: pos(at(5000)) }), fences, s.suppliers, NOW);
  assert.equal(inside.kind, 'oficina');
  assert.equal(inside.text, 'Dentro da cerca Alfa');
  assert.equal(inside.fenceId, 'o');
  const road = whereIs(asset({ position: pos(at(2500)) }), fences, s.suppliers, NOW);
  assert.equal(road.kind, 'transito');
  assert.equal(road.text, 'Em trânsito, a 3 km da usina');
  const silent = whereIs(asset({ position: pos(at(2500)), lastSignalAt: '2026-11-08T15:00:00Z' }), fences, s.suppliers, NOW);
  assert.equal(silent.kind, 'sem_sinal');
  assert.equal(silent.text, 'Sem sinal há 10 dias');
});

test('oficina sem cerca cai no fornecedor da etapa', () => {
  const a = { ...s.assets.find(x => x.stage === 'oficina'), position: null, lastSignalAt: NOW };
  const w = whereIs(a, [], s.suppliers, NOW);
  assert.equal(w.kind, 'oficina');
  assert.ok(w.text.startsWith('Na oficina '));
});

test('lista por cerca e por fornecedor', () => {
  const a = asset({ id: 'T-1', position: pos(at(5000)) });
  const b = asset({ id: 'T-2', position: pos(at(2500)) });
  const list = assetsInFence(fences[1], [a, b], fences, s.suppliers, NOW);
  assert.deepEqual(list.map(x => x.asset.id), ['T-1']);
  const sup = s.assets.find(x => x.stage === 'oficina').supplierId;
  assert.ok(assetsAtSupplier(sup, s.assets).every(x => x.stage === 'oficina' && x.supplierId === sup));
});

test('dentro da cerca de outra oficina aparece como "(outra oficina)"', () => {
  const sups = s.suppliers;
  const other = { id: 'ox', name: 'Perímetro Poli', kind: 'oficina', supplierId: sups[3].id, shape: sq(5000, 150) };
  const a = asset({ position: pos(at(5000)), supplierId: sups[1].id });
  const w = whereIs(a, [other], sups, NOW);
  assert.equal(w.text, 'Na cerca Perímetro Poli (outra oficina)');
  assert.equal(w.kind, 'cerca');
  const mine = whereIs({ ...a, supplierId: sups[3].id }, [other], sups, NOW);
  assert.equal(mine.text, 'Dentro da cerca Perímetro Poli');
});
