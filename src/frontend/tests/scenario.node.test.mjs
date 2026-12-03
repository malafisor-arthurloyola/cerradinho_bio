import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildScenario, INTELI, USP, SCENARIO, isScenarioAsset } from '../src/portfolio/scenario.ts';
import { applyPosition, checkDeadlines } from '../src/portfolio/geoAutomation.ts';
import { distanceM } from '../src/portfolio/geofence.ts';

const NOW = '2026-12-03T15:00:00Z';
const plan = buildScenario(NOW, []);
const suppliers = [plan.supplier];
const lerp = t => ({ lat: INTELI.lat + (USP.lat - INTELI.lat) * t, lng: INTELI.lng + (USP.lng - INTELI.lng) * t });
const walk = (asset, from, to, steps) => {
  let a = asset; const notices = []; const alarms = [];
  for (let i = 0; i <= steps; i++) { const r = applyPosition(a, lerp(from + ((to - from) * i) / steps), plan.fences, suppliers, NOW); a = r.asset; notices.push(...r.notices); alarms.push(...r.alarms); }
  return { a, notices, alarms };
};

test('a USP de teste fica a ~500 m do Inteli e as cercas não se sobrepõem', () => {
  const d = distanceM(INTELI, USP);
  assert.ok(d > 400 && d < 650, String(d));
  assert.deepEqual(plan.fences.map(f => f.kind), ['usina', 'oficina']);
  assert.equal(plan.fences[1].supplierId, SCENARIO.supplierId);
  assert.ok(plan.assets.every(a => isScenarioAsset(a.id)));
});

test('fluxo completo a pé: Inteli → USP → reparo → Inteli', () => {
  let a = plan.assets[0];
  a = walk(a, 0, 0, 3).a; // parado no Inteli
  assert.equal(a.stage, 'aguardando_coleta');
  a = walk(a, 0, 0.5, 20).a; // saindo: já fora da cerca do Inteli no meio do caminho
  assert.equal(a.stage, 'ida');
  a = walk(a, 0.5, 1, 20).a; // chegando na USP
  assert.equal(a.stage, 'oficina');
  assert.ok(a.dueAt);
  a = walk(a, 1, 0.5, 20).a; // saiu da USP
  assert.equal(a.stage, 'retorno');
  a = walk(a, 0.5, 0, 20).a;
  assert.equal(a.stage, 'na_usina');
  const kinds = a.history.map(h => h.who);
  assert.ok(kinds.includes('Sistema (cerca)'));
});

test('sem NF: sair do Inteli avisa o Fiscal e pede o alarme', () => {
  const a = walk(plan.assets[1], 0, 0, 3).a;
  const r = walk(a, 0, 0.5, 20);
  assert.equal(r.a.stage, 'aguardando_nf');
  assert.ok(r.notices.some(n => n.to === 'fiscal' && n.text.startsWith('ALTA PRIORIDADE')));
  assert.equal(r.alarms.length, 1);
});

test('avançar os dias empurra as datas e dispara os alertas de prazo', () => {
  let a = { ...plan.assets[0], stage: 'oficina', arrivedSupplierAt: NOW, dueAt: new Date(Date.parse(NOW) + 10 * 86400000).toISOString(), departedAt: NOW };
  const shift = (v, d) => new Date(Date.parse(v) - d * 86400000).toISOString();
  const later = d => ({ ...a, arrivedSupplierAt: shift(a.arrivedSupplierAt, d), dueAt: shift(a.dueAt, d), departedAt: shift(a.departedAt, d), remittance: { ...a.remittance, issuedAt: shift(a.remittance.issuedAt, d) } });
  const noRisk = checkDeadlines(later(1), suppliers, NOW);
  assert.equal(noRisk.notices.length, 0);
  const late = checkDeadlines(later(15), suppliers, NOW); // 10 dias combinados: 5 dias de atraso
  assert.ok(late.notices.some(n => n.text.includes('prazo combinado')));
  const legal = checkDeadlines(later(260), suppliers, NOW); // SP: 360 dias; faltam 100 -> sem alerta legal; 340 -> alerta
  assert.ok(!legal.notices.some(n => n.text.includes('prazo legal')));
  const legal2 = checkDeadlines(later(335), suppliers, NOW);
  assert.ok(legal2.notices.some(n => n.text.includes('prazo legal')));
});

test('a volta: da oficina até o Inteli muda para retorno e depois na usina, com aviso ao Fiscal', () => {
  // ida completa
  let a = walk(plan.assets[0], 0, 0, 3).a;
  a = walk(a, 0, 1, 40).a;
  assert.equal(a.stage, 'oficina');
  // reparo simulado concluído e volta pelo mesmo caminho ao contrário
  a = { ...a, repairSim: 'concluido' };
  const back = walk(a, 1, 0, 40);
  assert.equal(back.a.stage, 'na_usina');
  const stages = back.a.history.filter(h => h.who === 'Sistema (cerca)').map(h => h.text);
  assert.ok(stages.some(t => t.includes('Saiu da oficina')) && stages.some(t => t.includes('Chegou na usina')));
  assert.ok(back.notices.some(n => n.to === 'fiscal' && n.text.includes('NF de retorno')));
});

test('volta do ativo sem NF: sem mudança de etapa e sem alarme repetido', () => {
  let a = walk(plan.assets[1], 0, 0, 3).a;
  const out = walk(a, 0, 1, 40); // ida: alarme uma vez
  assert.equal(out.alarms.length, 1);
  const back = walk(out.a, 1, 0, 40);
  assert.equal(back.alarms.length, 0);
  assert.equal(back.a.stage, 'aguardando_nf');
});
