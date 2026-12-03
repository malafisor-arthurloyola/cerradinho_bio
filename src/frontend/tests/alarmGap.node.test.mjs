import { test } from 'node:test';
import assert from 'node:assert/strict';
import { canSendAlarm } from '../src/portfolio/alarmGap.ts';

test('primeiro alarme sai', () => assert.equal(canSendAlarm(1000, 0), true));
test('dentro do intervalo não sai', () => assert.equal(canSendAlarm(60_000, 1000), false));
test('depois do intervalo sai', () => assert.equal(canSendAlarm(130_000, 1000), true));
