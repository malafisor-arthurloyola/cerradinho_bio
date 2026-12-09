import { test } from 'node:test';
import assert from 'node:assert/strict';
import { canSendAlarm } from '../src/portfolio/alarmGap.ts';

test('primeiro alarme sai', () => assert.equal(canSendAlarm(1000, 0), true));
test('dentro do intervalo não sai', () => assert.equal(canSendAlarm(60_000, 1000), false));
test('depois do intervalo sai', () => assert.equal(canSendAlarm(130_000, 1000), true));

import { pastStartupGrace } from '../src/portfolio/alarmGap.ts';
test('painel recém-aberto não envia', () => assert.equal(pastStartupGrace(30_000, 0), false));
test('depois da carência envia', () => assert.equal(pastStartupGrace(61_000, 0), true));

test('chave do alarme: igual em todos os painéis para o mesmo ativo e motivo, diferente se mudar', async () => {
  const { alarmKey } = await import('../src/portfolio/alarmGap.ts');
  const k = alarmKey('DEVICE-PROTOTIPO-001-LUIZ', 'saiu da usina sem NF de remessa.');
  assert.match(k, /^[0-9a-f]{8}$/); // cabe no limite de 24 caracteres do firmware
  assert.equal(alarmKey('DEVICE-PROTOTIPO-001-LUIZ', 'saiu da usina sem NF de remessa.'), k);
  assert.notEqual(alarmKey('DEVICE-PROTOTIPO-001-LUIZ', 'está com o lacre violado fora de área autorizada.'), k);
  assert.notEqual(alarmKey('DEVICE-PROTOTIPO-001-ARTHUR', 'saiu da usina sem NF de remessa.'), k);
});

test('intervalo por placa: alarmes simultâneos de placas diferentes saem os dois; a mesma placa espera 2 min', async () => {
  const { deliverAlarm } = await import('../src/portfolio/alarmGap.ts');
  let t = 1_000_000;
  const last = new Map();
  const sent = [];
  const deps = dev => ({ now: () => t, wait: async ms => { t += ms; }, send: async () => { sent.push(dev); return 'ok'; } });
  const [a, b] = await Promise.all([deliverAlarm('placa-a', last, deps('placa-a')), deliverAlarm('placa-b', last, deps('placa-b'))]);
  assert.deepEqual([a, b], ['enviado', 'enviado']);
  assert.deepEqual(sent.sort(), ['placa-a', 'placa-b']);
  t += 30_000;
  assert.equal(await deliverAlarm('placa-a', last, deps('placa-a')), 'registrado'); // mesma placa dentro de 2 min
  assert.equal(await deliverAlarm('placa-c', last, deps('placa-c')), 'enviado'); // outra placa sai na hora
  t += 120_000;
  assert.equal(await deliverAlarm('placa-a', last, deps('placa-a')), 'enviado'); // passou a janela
});

test('falha no envio: tenta de novo e só marca a placa depois do envio confirmado', async () => {
  const { deliverAlarm } = await import('../src/portfolio/alarmGap.ts');
  let t = 5_000_000;
  const last = new Map();
  const results = ['falhou', 'ok'];
  const waits = [];
  const r = await deliverAlarm('placa-a', last, { now: () => t, wait: async ms => { waits.push(ms); t += ms; }, send: async () => results.shift() });
  assert.equal(r, 'enviado');
  assert.deepEqual(waits, [5000]);
  assert.equal(last.get('placa-a'), t);
  // todas as tentativas falham: devolve "falhou" e não marca a placa, então o próximo alarme dela pode sair
  const last2 = new Map();
  const r2 = await deliverAlarm('placa-b', last2, { now: () => t, wait: async ms => { t += ms; }, send: async () => 'falhou' });
  assert.equal(r2, 'falhou');
  assert.equal(last2.has('placa-b'), false);
  assert.equal(await deliverAlarm('placa-b', last2, { now: () => t, wait: async () => {}, send: async () => 'ok' }), 'enviado');
});
