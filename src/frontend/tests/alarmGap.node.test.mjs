import { test } from 'node:test';
import assert from 'node:assert/strict';
import { canSendAlarm } from '../src/portfolio/alarmGap.ts';

test('primeiro alarme sai', () => assert.equal(canSendAlarm(1000, 0), true));
test('dentro do intervalo não sai', () => assert.equal(canSendAlarm(60_000, 1000), false));
test('depois do intervalo sai', () => assert.equal(canSendAlarm(130_000, 1000), true));

import { pastStartupGrace } from '../src/portfolio/alarmGap.ts';
test('painel recém-aberto não envia', () => assert.equal(pastStartupGrace(30_000, 0), false));
test('depois da carência envia', () => assert.equal(pastStartupGrace(61_000, 0), true));

test('dois painéis: o mesmo alarme registrado por outro painel há pouco não é repetido', async () => {
  const { canSendShared } = await import('../src/portfolio/alarmGap.ts');
  const now = 1_000_000;
  assert.equal(canSendShared(null, 'A|saiu sem NF', now), true);
  assert.equal(canSendShared({ key: 'A|saiu sem NF', at: now - 5_000, painel: 'p2' }, 'A|saiu sem NF', now), false);
  // outro motivo ou outro ativo: é outro alarme
  assert.equal(canSendShared({ key: 'A|saiu sem NF', at: now - 5_000, painel: 'p2' }, 'A|lacre fora', now), true);
  assert.equal(canSendShared({ key: 'B|saiu sem NF', at: now - 5_000, painel: 'p2' }, 'A|saiu sem NF', now), true);
  // passado o intervalo mínimo, o mesmo alarme pode voltar
  assert.equal(canSendShared({ key: 'A|saiu sem NF', at: now - 130_000, painel: 'p2' }, 'A|saiu sem NF', now), true);
});
