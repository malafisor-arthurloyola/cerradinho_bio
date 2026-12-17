import { test } from 'node:test';
import assert from 'node:assert/strict';
import { describeCommand, runNfFlow, runOpenFlow } from '../src/portfolio/deviceCommand.ts';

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

// Fluxos com confirmação da placa: o painel só avança com `ok`.
const ok = { state: 'ok', message: 'ok' };
const scripted = list => { const calls = []; const send = async (type, nf) => { calls.push(type); return list.shift(); }; return { calls, send }; };

test('NF de remessa: confirmada avança; recusada, sem resposta ou erro não avança', async () => {
  assert.equal((await runNfFlow('remessa', 'NF-1', scripted([ok]).send)).ok, true);
  for (const bad of [{ state: 'recusado', message: 'recusou' }, { state: 'sem_resposta', message: 'sem resposta' }, { state: 'erro', message: 'desconectado' }]) {
    const r = await runNfFlow('remessa', 'NF-1', scripted([bad]).send);
    assert.equal(r.ok, false);
    assert.equal(r.outcome.message, bad.message);
  }
});

test('NF de retorno: só encerra no painel se a placa confirmar a NF e o encerramento', async () => {
  const s = scripted([ok, ok]);
  assert.equal((await runNfFlow('retorno', 'NR-1', s.send)).ok, true);
  assert.deepEqual(s.calls, ['return_nf', 'close']);
  const recusada = scripted([{ state: 'recusado', message: 'lacre aberto' }]);
  const r1 = await runNfFlow('retorno', 'NR-1', recusada.send);
  assert.equal(r1.ok, false);
  assert.deepEqual(recusada.calls, ['return_nf']); // não tenta encerrar sem a NF confirmada
  const r2 = await runNfFlow('retorno', 'NR-1', scripted([ok, { state: 'sem_resposta', message: 'a placa não respondeu' }]).send);
  assert.equal(r2.ok, false);
  assert.equal(r2.partial, 'nf_retorno_registrada');
});

test('nova tentativa depois de reconectar: a mesma chamada passa quando a placa volta a confirmar', async () => {
  const s = scripted([{ state: 'sem_resposta', message: 'sem resposta' }, ok]);
  assert.equal((await runNfFlow('remessa', 'NF-1', s.send)).ok, false);
  assert.equal((await runNfFlow('remessa', 'NF-1', s.send)).ok, true);
});

test('abrir ciclo: confirmado ou "já existe um ciclo ativo" criam o envio; outras recusas não', async () => {
  assert.equal((await runOpenFlow(scripted([ok]).send)).ok, true);
  assert.equal((await runOpenFlow(scripted([{ state: 'recusado', message: 'Abrir ciclo: a placa recusou (já existe um ciclo ativo na placa).' }]).send)).ok, true);
  assert.equal((await runOpenFlow(scripted([{ state: 'recusado', message: 'Abrir ciclo: a placa recusou (a placa está desligada).' }]).send)).ok, false);
  assert.equal((await runOpenFlow(scripted([{ state: 'sem_resposta', message: 'x' }]).send)).ok, false);
});
