import { test } from 'node:test';
import assert from 'node:assert/strict';
import { forcedCloseUnconfirmed } from '../src/portfolio/forcedClose.ts';

test('sem encerramento forçado não há pendência', () => {
  assert.equal(forcedCloseUnconfirmed({}), false);
});

test('encerrado à força e ainda não confirmado pela placa: pendente, mesmo com sinal recente', () => {
  // A placa continua mandando status com o ciclo ativo; só o encerramento confirmado limpa o forcedCloseAt (mergeFromBroker).
  assert.equal(forcedCloseUnconfirmed({ forcedCloseAt: '2026-12-15T10:00:00Z' }), true);
  assert.equal(forcedCloseUnconfirmed({ forcedCloseAt: '2026-12-15T10:00:00Z', lastSignalAt: '2026-12-15T10:05:00Z' }), true);
});
