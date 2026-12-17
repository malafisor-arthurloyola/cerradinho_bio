import { test } from 'node:test';
import assert from 'node:assert/strict';
import { handleCommand, initialState, move, simDeviceId, statusPayload, toggleSeal } from '../src/simulador/protocolo.ts';
import { commandMessage, screenLines, sealMessage, SCREEN_COUNT } from '../src/simulador/lcd.ts';

const run = (state, cmd, position = null) => handleCommand(state, JSON.stringify({ id: 'c1', ...cmd }), position, 10_000);

test('ciclo completo pelo celular: abrir, remessa, retorno e encerrar', () => {
  let r = run(initialState(), { acao: 'ciclo_iniciar' });
  assert.equal(r.state.cycleActive, true);
  assert.equal(run(r.state, { acao: 'ciclo_iniciar' }).response.erro, 'ciclo_ativo');
  r = run(r.state, { acao: 'remessa', valor: 'nf-1' });
  assert.equal(r.state.nf, 'NF-1');
  assert.equal(run(r.state, { acao: 'ciclo_encerrar' }).response.motivo, 'nf_retorno_ausente');
  r = run(r.state, { acao: 'nf_retorno' });
  r = run(r.state, { acao: 'ciclo_encerrar' });
  assert.deepEqual([r.response.ok, r.state.cycleActive, r.state.nf], [true, false, '']);
});

test('lacre aberto recusa o encerramento, e o forçado encerra', () => {
  const open = run(initialState(), { acao: 'vincular' }).state;
  const violated = toggleSeal(open);
  assert.equal(violated.event, 'VIOLACAO_LACRE');
  assert.equal(run(violated.state, { acao: 'ciclo_encerrar' }).response.motivo, 'lacre_aberto');
  assert.equal(run(violated.state, { acao: 'ciclo_encerrar', valor: 'forcado' }).state.cycleActive, false);
});

test('posição na resposta e no status, com os nomes que o painel lê', () => {
  const p = { lat: -23.5, lng: -46.7, at: 8_000 };
  assert.deepEqual(run(initialState(), { acao: 'posicao' }, p).response, { id: 'c1', acao: 'posicao', ok: true, posicao: 'atual', latitude: -23.5, longitude: -46.7, idade_s: 2 });
  const s = statusPayload(initialState(), 'celular-a', p, 10_000);
  assert.deepEqual([s.device_id, s.lat, s.lon, s.gnss_fix, s.gnss_idade_s], ['celular-a', -23.5, -46.7, true, 2]);
});

test('o identificador nunca vira o de uma placa real e o passo manual anda 100 m', () => {
  assert.equal(simDeviceId('prototipo-001-arthur'), 'celular-prototipo-001-arthur');
  assert.equal(simDeviceId('Celular-Meu #1'), 'celular-meu1');
  assert.ok(Math.abs(move({ lat: 0, lng: 0 }, 100, 0).lat - 100 / 111_320) < 1e-9);
});

test('LCD: as telas cabem em 16 colunas e as mensagens são as da placa', () => {
  const view = { state: initialState(), deviceId: 'celular-prototipo-001-arthur', linkUp: true, positionAgeS: 75, queued: 0 };
  const screens = Array.from({ length: SCREEN_COUNT }, (_, i) => screenLines(i, view));
  assert.ok(screens.flat().every(line => line.length <= 16));
  assert.deepEqual(screens[2], ['Ultima posicao', 'ha 1 min']);
  assert.deepEqual(screens[6], ['celular-', 'prototipo-001-ar']);
  const open = run(initialState(), { acao: 'ciclo_iniciar' });
  assert.deepEqual(commandMessage(open.state, open.response), ['Ciclo iniciado', 'aguardando NF']);
  const refused = run(open.state, { acao: 'ciclo_encerrar' });
  assert.deepEqual(commandMessage(refused.state, refused.response), ['Nao encerrado', 'falta NF retorno']);
  assert.deepEqual(sealMessage(toggleSeal(open.state).event), ['VIOLACAO', 'registrada']);
});
