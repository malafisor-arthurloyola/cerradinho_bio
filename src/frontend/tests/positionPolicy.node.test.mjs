import { test } from 'node:test';
import assert from 'node:assert/strict';
import { shouldAskPosition } from '../src/portfolio/positionPolicy.ts';

const base = { observer: false, fastOn: true, connection: 'connected', gnss: 'fix', now: 200000, lastAsk: 0, fastMs: 15000, slowMs: 60000 };

test('com fix pede a cada 15 s', () => {
  assert.equal(shouldAskPosition(base), true);
  assert.equal(shouldAskPosition({ ...base, lastAsk: 190000 }), false); // 10 s: cedo
  assert.equal(shouldAskPosition({ ...base, lastAsk: 184000 }), true); // 16 s
  assert.equal(shouldAskPosition({ ...base, gnss: 'unknown', lastAsk: 184000 }), true);
});

test('sem fix pede devagar, a cada 60 s, e não para de vez', () => {
  const no = { ...base, gnss: 'no_fix' };
  assert.equal(shouldAskPosition({ ...no, lastAsk: 184000 }), false); // 16 s: ainda cedo para o ritmo lento
  assert.equal(shouldAskPosition({ ...no, lastAsk: 150000 }), false); // 50 s
  assert.equal(shouldAskPosition({ ...no, lastAsk: 139000 }), true); // 61 s: sonda para ver se o fix voltou
});

test('volta ao ritmo de 15 s quando o fix volta (status, GNSS_RECUPERADO ou resposta com idade pequena)', () => {
  assert.equal(shouldAskPosition({ ...base, gnss: 'fix', lastAsk: 184000 }), true); // status ou evento viraram gnss = fix
  // o status ainda diz sem fix, mas a sonda lenta recebeu uma posição atual há pouco
  assert.equal(shouldAskPosition({ ...base, gnss: 'no_fix', lastAsk: 184000, lastFreshReplyAt: 190000 }), true);
  // a resposta fresca é antiga demais (mais de 2 intervalos): volta ao ritmo lento
  assert.equal(shouldAskPosition({ ...base, gnss: 'no_fix', lastAsk: 184000, lastFreshReplyAt: 100000 }), false);
});

test('respeita o dispositivo offline, a leitura rápida desligada e o modo observador', () => {
  assert.equal(shouldAskPosition({ ...base, connection: 'disconnected' }), false);
  assert.equal(shouldAskPosition({ ...base, fastOn: false }), false);
  assert.equal(shouldAskPosition({ ...base, observer: true }), false);
});
