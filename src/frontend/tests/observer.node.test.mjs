import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isObserver, isUrgent, newAlerts, observePosition } from '../src/portfolio/observer.ts';

const asset = { id: 'AT-TESTE-2', name: 'Ativo de teste (sem NF)', stage: 'aguardando_nf', history: [], geoAlerts: [], fenceState: { u: { count: 0, candidate: null, confirmed: 'dentro' } }, position: null, lastSignalAt: null };
const n = (id, to, text, at = '2026-12-03T19:04:14.000Z') => ({ id, to, at, assetId: 'AT-TESTE-2', text, read: false });
const SEM_NF = 'ALTA PRIORIDADE: Ativo de teste (sem NF) (AT-TESTE-2) saiu da usina sem NF de remessa.';

test('sem a variável o painel não é observador', () => {
  assert.equal(isObserver, false);
});

test('observePosition só move o ponto: etapa, cercas, histórico e alertas ficam iguais', () => {
  const a = observePosition(asset, { lat: -23.5547, lng: -46.7324 }, '2026-12-03T19:05:00Z', 'Posição do dispositivo', '2026-12-03T19:04:59Z');
  assert.deepEqual(a.position, { lat: -23.5547, lng: -46.7324, label: 'Posição do dispositivo', at: '2026-12-03T19:04:59Z' });
  assert.equal(a.lastSignalAt, '2026-12-03T19:05:00Z');
  assert.equal(a.stage, asset.stage);
  assert.equal(a.fenceState, asset.fenceState);
  assert.equal(a.history, asset.history);
  assert.equal(a.geoAlerts, asset.geoAlerts);
});

test('o mesmo aviso para PCM e Fiscal vira um alerta só, com hora e posição', () => {
  const state = { assets: [{ ...asset, position: { lat: -23.55475, lng: -46.7324, label: 'x', at: null } }] };
  const seen = new Set();
  const out = newAlerts([n('NT-1', 'pcm', SEM_NF), n('NT-2', 'fiscal', SEM_NF)], state, seen);
  assert.equal(out.length, 1);
  assert.equal(out[0].title, 'Ativo de teste (sem NF) (AT-TESTE-2) saiu da usina sem NF de remessa.');
  assert.deepEqual(out[0].position, { lat: -23.55475, lng: -46.7324 });
  assert.equal(newAlerts([n('NT-1', 'pcm', SEM_NF)], state, seen).length, 0, 'o mesmo aviso não toca de novo');
});

test('uma nova saída (outro minuto) toca de novo; aviso comum não toca', () => {
  const seen = new Set();
  newAlerts([n('NT-1', 'pcm', SEM_NF)], { assets: [asset] }, seen);
  assert.equal(newAlerts([n('NT-3', 'pcm', SEM_NF, '2026-12-03T19:20:05.000Z')], { assets: [asset] }, seen).length, 1);
  assert.equal(isUrgent(n('NT-4', 'pcm', 'PCM pediu a NF de remessa de X.')), false);
  assert.equal(newAlerts([n('NT-4', 'pcm', 'PCM pediu a NF de remessa de X.')], { assets: [asset] }, seen).length, 0);
});
