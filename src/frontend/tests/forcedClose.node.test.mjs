import { test } from 'node:test';
import assert from 'node:assert/strict';
import { forcedCloseUnconfirmed } from '../src/portfolio/forcedClose.ts';

test('sem encerramento forçado não há pendência', () => {
  assert.equal(forcedCloseUnconfirmed({}), false);
  assert.equal(forcedCloseUnconfirmed({ lastSignalAt: '2026-12-15T10:00:00Z' }), false);
});

test('encerrado à força e sem nenhum sinal da placa: pendente', () => {
  assert.equal(forcedCloseUnconfirmed({ forcedCloseAt: '2026-12-15T10:00:00Z', lastSignalAt: null }), true);
  assert.equal(forcedCloseUnconfirmed({ forcedCloseAt: '2026-12-15T10:00:00Z' }), true);
});

test('último sinal anterior ao encerramento: ainda pendente (placa não confirmou)', () => {
  assert.equal(forcedCloseUnconfirmed({ forcedCloseAt: '2026-12-15T10:00:00Z', lastSignalAt: '2026-12-15T09:59:00Z' }), true);
});

test('status da placa após o encerramento: confirmado, sem pendência', () => {
  assert.equal(forcedCloseUnconfirmed({ forcedCloseAt: '2026-12-15T10:00:00Z', lastSignalAt: '2026-12-15T10:00:05Z' }), false);
});
