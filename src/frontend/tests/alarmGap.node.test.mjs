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
