import { test } from 'node:test';
import assert from 'node:assert/strict';
import { positionsToApply } from '../src/portfolio/devicePositions.ts';

const assets = [{ id: 'DEVICE-PROTOTIPO-001-ARTHUR', tag: 'prototipo-001-arthur' }, { id: 'DEVICE-PROTOTIPO-001-LUIZ', tag: 'prototipo-001-luiz' }];
const dev = (tag, lat, at = '2026-12-07T21:00:00Z', lastContact = at) => ({ tag, lastContact, position: { lat, lng: -46.73, at } });

test('a placa do Luiz passa pelo motor mesmo com o .env.local apontando para a do Arthur', () => {
  const seen = new Map();
  const r = positionsToApply([dev('prototipo-001-arthur', -23.55), dev('prototipo-001-luiz', -23.56)], assets, seen, 'prototipo-001-arthur');
  assert.deepEqual(r.map(x => x.id), ['DEVICE-PROTOTIPO-001-LUIZ']);
});

test('a mesma posição não é aplicada duas vezes; uma leitura nova é', () => {
  const seen = new Map();
  const [a] = positionsToApply([dev('prototipo-001-luiz', -23.56)], assets, seen, null);
  seen.set(a.id, a.stamp);
  assert.equal(positionsToApply([dev('prototipo-001-luiz', -23.56)], assets, seen, null).length, 0);
  assert.equal(positionsToApply([dev('prototipo-001-luiz', -23.56, '2026-12-07T21:00:15Z')], assets, seen, null).length, 1);
});

test('placa sem contato, sem posição ou sem ativo fica de fora', () => {
  const seen = new Map();
  const semContato = { tag: 'prototipo-001-luiz', lastContact: null, position: { lat: -23.5, lng: -46.7, at: null } };
  const semPos = { tag: 'prototipo-001-luiz', lastContact: '2026-12-07T21:00:00Z', position: null };
  assert.equal(positionsToApply([semContato, semPos, dev('outra-placa', -23.5)], assets, seen, null).length, 0);
});
