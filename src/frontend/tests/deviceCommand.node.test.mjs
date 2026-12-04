import { test } from 'node:test';
import assert from 'node:assert/strict';
import { describeCommand } from '../src/portfolio/deviceCommand.ts';

test('executado vira confirmação', () => assert.equal(describeCommand('open', { status: 'executed' }).state, 'ok'));
test('NF de remessa confirmada diz NF registrada', () => assert.match(describeCommand('remittance', { status: 'executed' }).message, /NF registrada/));
test('recusa traz o motivo da placa', () => {
  const o = describeCommand('open', { status: 'refused', responseText: '{"ok":false,"erro":"ciclo_ativo"}' });
  assert.equal(o.state, 'recusado');
  assert.match(o.message, /já existe um ciclo ativo/);
});
test('encerramento recusado usa o motivo', () => assert.match(describeCommand('close', { status: 'refused', responseText: '{"ok":false,"erro":"encerramento_recusado","motivo":"nf_retorno_ausente"}' }).message, /falta a NF de retorno/));
test('timeout vira sem resposta', () => assert.equal(describeCommand('remittance', { status: 'timeout' }).state, 'sem_resposta'));
test('publicado ainda está enviando', () => assert.equal(describeCommand('open', { status: 'published' }).state, 'enviando'));
