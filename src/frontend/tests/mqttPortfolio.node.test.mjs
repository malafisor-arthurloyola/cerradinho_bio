import { test } from 'node:test';
import assert from 'node:assert/strict';
import { portfolioFromSnapshot } from '../src/portfolio/mqttPortfolio.ts';

// Dois dispositivos no broker, como o snapshot do gateway MQTT os entrega (um ativo por dispositivo).
const device = (id, over = {}) => ({
  id: `DEVICE-${id.toUpperCase()}`, name: `Dispositivo ${id}`, tag: id, supplier: '', owner: '', nf: '', returnNf: null, departedAt: '', dueAt: '', returnedAt: null, closedAt: null,
  seal: 'intact', battery: 80, batteryFault: false, connection: 'connected', lastContact: '2026-12-03T14:00:00Z', queue: 0, queueReportedAt: null, position: null,
  intervalDays: 7, permanenceLimit: 30, cycleId: 'Ciclo 1', ...over,
});
const event = (assetId, title, at, kind = 'info') => ({ id: `${assetId}-${at}`, assetId, title, occurredAt: at, receivedAt: at, kind });

const snapshot = {
  asOf: '2026-12-03T14:00:05Z',
  assets: [
    device('prototipo-001', { departedAt: '2026-12-01T10:00:00Z', position: { lat: -23.55585, lng: -46.73395, at: '2026-12-03T13:59:00Z', label: 'Última posição válida do ESP32' } }),
    device('prototipo-002', { seal: 'violated', battery: 12 }),
  ],
  alerts: [],
  events: [event('DEVICE-PROTOTIPO-001', 'Posição válida registrada', '2026-12-03T13:59:00Z'), event('DEVICE-PROTOTIPO-002', 'Violação do lacre', '2026-12-03T13:50:00Z', 'critical')],
};

test('dois dispositivos do broker viram dois ativos e nenhum ativo fictício sobra', () => {
  const p = portfolioFromSnapshot(snapshot);
  assert.deepEqual(p.assets.map(a => a.id), ['DEVICE-PROTOTIPO-001', 'DEVICE-PROTOTIPO-002']);
  assert.equal(p.assets.some(a => /^AT-\d+/.test(a.id)), false); // o seed usa AT-xxxx
  assert.deepEqual([p.suppliers.length, p.notices.length, p.freeTags.length], [0, 0, 0]);
  assert.equal(p.now, snapshot.asOf);
});

test('cada ativo leva só o próprio lacre, a posição e o histórico do seu dispositivo', () => {
  const [a, b] = portfolioFromSnapshot(snapshot).assets;
  assert.equal(a.seal, 'integro');
  assert.equal(b.seal, 'violado');
  assert.equal(a.position?.lat, -23.55585);
  assert.equal(b.position, null);
  assert.deepEqual(a.history.map(h => h.text), ['Posição válida registrada']);
  assert.deepEqual(b.history.map(h => [h.text, h.tone]), [['Violação do lacre', 'critical']]);
  assert.equal(a.stage, 'oficina'); // já saiu (departedAt) e ainda não voltou
  assert.equal(b.stage, 'planejamento');
});

test('sem snapshot a carteira fica vazia, sem cair no seed', () => {
  const p = portfolioFromSnapshot(undefined);
  assert.equal(p.assets.length, 0);
  assert.equal(p.suppliers.length, 0);
});
