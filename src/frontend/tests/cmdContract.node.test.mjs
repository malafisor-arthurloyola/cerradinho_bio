import {test} from 'node:test';
import assert from 'node:assert/strict';
import {expectedResponseId, findCommand, readValue, textValue, validObject} from '../src/services/cmdContract.ts';

const raw = (id, text, status = 'published') => ({id, type: 'raw', status, responseId: expectedResponseId(text)});
const normal = (id, status = 'published') => ({id, type: 'authorize', status});

test('JSON livre: id esperado segue as recusas do firmware', () => {
  assert.equal(expectedResponseId('{"id":"ct86-a","acao":"ciclo_encerrar"'), '');
  assert.equal(expectedResponseId('{"id":"ct86-b","acao":"autorizar","acao":"ciclo_encerrar"}'), '');
  assert.equal(expectedResponseId('{"id":"t2","acao":"autorizar"}'), 't2');
  assert.equal(expectedResponseId('{"id":123,"acao":"autorizar"}'), '123');
  assert.equal(expectedResponseId(`{"id":"${'x'.repeat(40)}","acao":"autorizar"}`), 'x'.repeat(32));
  assert.equal(expectedResponseId(`{"id":"${'y'.repeat(32)}","acao":"autorizar"}`), 'y'.repeat(32));
  assert.equal(expectedResponseId(`{"id":"g","acao":"${'a'.repeat(300)}"}`), '');
  assert.equal(validObject('{"a":{"b":1}}'), false);
  assert.equal(validObject('{"a":"x\\"y"}'), false);
  assert.equal(validObject(' {"a":1, "b":true} \n'), true);
});

test('resposta sem id vai só para o JSON livre que também espera id vazio', () => {
  const invalid = raw('web-a', '{"id":"ct86-a","acao":"ciclo_encerrar"');
  const valid = raw('web-b', '{"id":"t2","acao":"autorizar"}');
  assert.equal(findCommand([valid], ''), undefined);
  assert.equal(findCommand([invalid, valid], ''), invalid);
  assert.equal(findCommand([invalid, valid], 't2'), valid);
});

test('resposta atrasada encontra o comando depois do tempo-limite', () => {
  const late = raw('web-c', '{"id":"ct77x","acao":"autorizar"}', 'timeout');
  const dash = normal('web-d', 'timeout');
  assert.equal(findCommand([late, dash], 'ct77x'), late);
  assert.equal(findCommand([late, dash], 'web-d'), dash);
  assert.equal(findCommand([raw('web-e', '{"acao"', 'timeout')], ''), undefined);
});

test('leitura de valor longo deixa no buffer o trecho copiado, como no firmware', () => {
  const json = `{"acao":"${'a'.repeat(30)}"}`;
  assert.deepEqual(readValue(json, 'acao', 24), {ok: false, buffer: 'a'.repeat(24)});
  assert.equal(textValue(json, 'acao', 24), null);
  assert.deepEqual(readValue('{"id":7}', 'id', 32), {ok: true, buffer: '7'});
});
