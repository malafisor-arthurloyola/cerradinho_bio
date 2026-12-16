import { test } from 'node:test';
import assert from 'node:assert/strict';
import { enclosingCircle, nearBody, rateText, shouldPublish, tripOf } from '../src/portfolio/nearCommand.ts';
import { distanceM } from '../src/portfolio/geofence.ts';

const plant = { id: 'u', name: 'Usina', kind: 'usina', shape: { type: 'circle', center: { lat: -23.5557, lng: -46.7293 }, radiusM: 500 } };
const points = [{ lat: -23.556, lng: -46.731 }, { lat: -23.556, lng: -46.73 }, { lat: -23.557, lng: -46.73 }, { lat: -23.557, lng: -46.731 }];
const shop = { id: 'o', name: 'Oficina', kind: 'oficina', supplierId: 'F1', shape: { type: 'polygon', points } };

test('polígono vira um círculo que cobre todos os vértices', () => {
  const { center, radiusM } = enclosingCircle(shop.shape);
  assert.ok(Math.abs(center.lat + 23.5565) < 1e-9 && Math.abs(center.lng + 46.7305) < 1e-9);
  assert.ok(points.every(p => distanceM(center, p) <= radiusM + 1e-6));
});

test('viagem só na estrada; chegada e fim de ciclo desligam; antes da coleta não avisa', () => {
  const of = stage => tripOf({ stage, supplierId: null });
  assert.deepEqual(['ida', 'retorno'].map(of), [true, true]);
  assert.deepEqual(['oficina', 'na_usina', 'encerrado'].map(of), [false, false, false]);
  assert.deepEqual(['planejamento', 'aguardando_nf', 'aguardando_coleta'].map(of), [null, null, null]);
  assert.equal(tripOf({ stage: 'ida', supplierId: null, forcedCloseAt: '2026-12-16T12:00:00Z' }), false);
});

test('comando leva a usina e a cerca da oficina do envio, no formato lat,lon,raio_m', () => {
  const body = nearBody({ stage: 'ida', supplierId: 'F1' }, [plant, shop], true);
  assert.equal(body.usina, '-23.555700,-46.729300,500');
  assert.match(body.oficina, /^-23\.556500,-46\.730500,\d+$/);
  assert.equal(body.viagem, true);
  assert.equal(nearBody({ stage: 'ida', supplierId: 'F2' }, [plant, shop], true).oficina, undefined);
  assert.equal(nearBody({ stage: 'ida', supplierId: 'F1' }, [], true), null);
  assert.ok(JSON.stringify({ id: 'ce-'.padEnd(32, 'x'), acao: 'cercas', ...body }).length <= 256);
});

test('texto da ficha', () => {
  assert.equal(rateText(300, 'perto'), 'Placa enviando a cada 5 min (perto da cerca)');
  assert.equal(rateText(3600, 'transito'), 'Placa enviando a cada 60 min (em trânsito)');
  assert.equal(rateText(86400), 'Placa enviando a cada 24 h (modo economia)');
});

test('o fim da viagem sai também de um navegador que não registrou o começo, uma vez só', () => {
  const end = '{"usina":"x","viagem":false}';
  assert.equal(shouldPublish(false, end, undefined, true, false), true); // a placa ainda diz estar em viagem
  assert.equal(shouldPublish(false, end, end, true, false), true); // corpo igual ao de um ciclo anterior
  assert.equal(shouldPublish(false, end, end, true, true), false); // já mandado; a placa só está dormindo
  assert.equal(shouldPublish(false, end, undefined, false, false), false);
  assert.equal(shouldPublish(false, end, '{"viagem":true}', false, false), true);
  assert.equal(shouldPublish(true, '{"viagem":true}', '{"viagem":true}', true, false), false);
});
