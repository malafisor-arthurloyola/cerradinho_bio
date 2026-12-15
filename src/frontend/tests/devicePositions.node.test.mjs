import { test } from 'node:test';
import assert from 'node:assert/strict';
import { positionsToApply } from '../src/portfolio/devicePositions.ts';

const assets = [{ id: 'DEVICE-PROTOTIPO-001-ARTHUR', tag: 'prototipo-001-arthur' }, { id: 'DEVICE-PROTOTIPO-001-LUIZ', tag: 'prototipo-001-luiz' }];
const NOW = Date.parse('2026-12-07T21:00:30Z');
const dev = (tag, lat, at = '2026-12-07T21:00:00Z', lastContact = at) => ({ tag, lastContact, position: { lat, lng: -46.73, at } });

test('a placa do Luiz passa pelo motor mesmo com o .env.local apontando para a do Arthur', () => {
  const seen = new Map();
  const r = positionsToApply([dev('prototipo-001-arthur', -23.55), dev('prototipo-001-luiz', -23.56)], assets, seen, 'prototipo-001-arthur', NOW);
  assert.deepEqual(r.map(x => x.id), ['DEVICE-PROTOTIPO-001-LUIZ']);
});

test('a mesma posição não é aplicada duas vezes; uma leitura nova é', () => {
  const seen = new Map();
  const [a] = positionsToApply([dev('prototipo-001-luiz', -23.56)], assets, seen, null, NOW);
  seen.set(a.id, a.stamp);
  assert.equal(positionsToApply([dev('prototipo-001-luiz', -23.56)], assets, seen, null, NOW).length, 0);
  assert.equal(positionsToApply([dev('prototipo-001-luiz', -23.56, '2026-12-07T21:00:15Z')], assets, seen, null, NOW).length, 1);
});

test('placa sem posição ou sem ativo fica de fora; sem lastContact mas com posição entra (caso real do Luiz em 07/12)', () => {
  const seen = new Map();
  const semPos = { tag: 'prototipo-001-luiz', lastContact: '2026-12-07T21:00:00Z', position: null };
  assert.equal(positionsToApply([semPos, dev('outra-placa', -23.5)], assets, seen, null, NOW).length, 0);
  const semContato = { tag: 'prototipo-001-luiz', lastContact: null, position: { lat: -23.555431, lng: -46.734268, at: '2026-12-07T21:05:33.149Z' } };
  assert.deepEqual(positionsToApply([semContato], assets, seen, null, NOW).map(x => x.id), ['DEVICE-PROTOTIPO-001-LUIZ']);
});

test('posição sem fix atual não passa pelo motor: sem idade conhecida ou velha demais', () => {
  const seen = new Map();
  const old = dev('prototipo-001-luiz', -23.56, '2026-12-07T20:55:00Z'); // última posição válida de 5 min atrás
  const historic = { tag: 'prototipo-001-luiz', lastContact: '2026-12-07T21:00:00Z', position: { lat: -23.56, lng: -46.73, at: null } };
  assert.equal(positionsToApply([old], assets, seen, null, NOW).length, 0);
  assert.equal(positionsToApply([historic], assets, seen, null, NOW).length, 0);
  assert.equal(positionsToApply([dev('prototipo-001-luiz', -23.56, '2026-12-07T20:59:00Z')], assets, seen, null, NOW).length, 1);
});
