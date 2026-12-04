import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sealNotices } from '../src/portfolio/mqttPortfolio.ts';

const asset = (seal) => ({ id: 'A1', name: 'Bomba', seal, history: [] });
const st = (seal, notices = []) => ({ now: '', assets: [asset(seal)], suppliers: [], notices, freeTags: [] });

test('lacre que passa a violado avisa as três personas e registra no histórico', () => {
  const out = sealNotices(st('integro'), st('violado'));
  assert.equal(out.notices.length, 3);
  assert.ok(out.notices.every(n => n.text.startsWith('ALTA PRIORIDADE') && !n.read));
  assert.equal(out.assets[0].history[0].tone, 'critical');
});
test('já violado antes não avisa de novo', () => assert.equal(sealNotices(st('violado'), st('violado')).notices.length, 0));
test('painel aberto com o lacre já violado também avisa (primeiro status)', () => {
  const out = sealNotices({ ...st('integro'), assets: [] }, st('violado'));
  assert.equal(out.notices.length, 3);
});
test('não repete o aviso que ainda não foi lido', () => {
  const first = sealNotices({ ...st('integro'), assets: [] }, st('violado'));
  const again = sealNotices({ ...st('integro'), assets: [] }, st('violado', first.notices));
  assert.equal(again.notices.length, 3);
});
test('lacre íntegro não avisa', () => assert.equal(sealNotices(st('integro'), st('integro')).notices.length, 0));

test('lacre fechado de novo registra no histórico e avisa que voltou ao normal', () => {
  const out = sealNotices(st('violado'), st('integro'));
  assert.equal(out.notices.length, 3);
  assert.ok(out.notices.every(n => n.text.includes('lacre íntegro de novo') && !n.text.startsWith('ALTA PRIORIDADE')));
  assert.equal(out.assets[0].history[0].tone, 'success');
});
test('segunda violação depois de fechar cria um aviso novo mesmo com o anterior não lido', () => {
  const first = sealNotices(st('integro'), st('violado'));
  const again = sealNotices(st('integro', first.notices), st('violado', first.notices));
  assert.equal(again.notices.length, 6);
});
