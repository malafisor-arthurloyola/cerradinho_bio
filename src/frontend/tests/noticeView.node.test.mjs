import { test } from 'node:test';
import assert from 'node:assert/strict';
import { noticePriority, noticeText } from '../src/portfolio/noticeView.ts';

test('lacre violado é alta prioridade', () => assert.equal(noticePriority('ALTA PRIORIDADE: Bomba (AT-1) está com o lacre violado.'), 'alta'));
test('saída sem NF é alta prioridade', () => assert.equal(noticePriority('Bomba saiu da usina sem NF de remessa.'), 'alta'));
test('aviso comum é normal', () => assert.equal(noticePriority('Reparo concluído.'), 'normal'));
test('o prefixo sai do texto', () => assert.equal(noticeText('ALTA PRIORIDADE: Bomba está com o lacre violado.'), 'Bomba está com o lacre violado.'));
