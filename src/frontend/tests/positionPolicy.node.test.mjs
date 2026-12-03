import { test } from 'node:test';
import assert from 'node:assert/strict';
import { shouldAskPosition } from '../src/portfolio/positionPolicy.ts';

const base = { observer: false, fastOn: true, connection: 'connected', gnss: 'fix', now: 100000, lastAsk: 0, everyMs: 10000 };

test('pede a posição com fix, online e fora do intervalo', () => {
  assert.equal(shouldAskPosition(base), true);
  assert.equal(shouldAskPosition({ ...base, gnss: 'unknown' }), true); // ainda sem informação: tenta
});

test('não pede sem fix (último status com gnss_fix false)', () => {
  assert.equal(shouldAskPosition({ ...base, gnss: 'no_fix' }), false);
  // quando o fix volta (status com fix ou GNSS_RECUPERADO), volta a pedir
  assert.equal(shouldAskPosition({ ...base, gnss: 'fix' }), true);
});

test('respeita o intervalo, o dispositivo offline, a leitura rápida desligada e o modo observador', () => {
  assert.equal(shouldAskPosition({ ...base, lastAsk: 95000 }), false);
  assert.equal(shouldAskPosition({ ...base, lastAsk: 90000 }), false); // exatamente no intervalo ainda não
  assert.equal(shouldAskPosition({ ...base, connection: 'disconnected' }), false);
  assert.equal(shouldAskPosition({ ...base, fastOn: false }), false);
  assert.equal(shouldAskPosition({ ...base, observer: true }), false);
});
