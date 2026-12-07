import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createPortfolio } from '../src/portfolio/seed.ts';
import { applyPosition } from '../src/portfolio/geoAutomation.ts';

const NOW = '2026-11-18T15:00:00Z';
const s = createPortfolio(NOW);
const mLat = m => m / 111195;
const P0 = { lat: -18.42, lng: -52.6 };
const at = (east, north = 0) => ({ lat: P0.lat + mLat(north), lng: P0.lng + mLat(east) / Math.cos((P0.lat * Math.PI) / 180) });
const sq = (c, h) => ({ type: 'polygon', points: [at(c - h, -h), at(c + h, -h), at(c + h, h), at(c - h, h)] });
const [sup1, sup2] = s.suppliers;
const fences = [
  { id: 'u', name: 'Usina', kind: 'usina', shape: sq(0, 150) },
  { id: 'o1', name: 'Oficina 1', kind: 'oficina', supplierId: sup1.id, shape: { type: 'circle', center: at(3000), radiusM: 100 } },
  { id: 'o2', name: 'Oficina 2', kind: 'oficina', supplierId: sup2.id, shape: { type: 'circle', center: at(0, 3000), radiusM: 100 } },
];
const base = stage => ({ ...s.assets.find(a => a.stage === stage), stage });
const feed = (asset, pos, n = 3) => {
  let cur = asset; const notices = []; const alarms = [];
  for (let i = 0; i < n; i++) { const r = applyPosition(cur, pos, fences, s.suppliers, NOW); cur = r.asset; notices.push(...r.notices); alarms.push(...r.alarms); }
  return { asset: cur, notices, alarms };
};

test('viagem completa muda a etapa sozinha e registra o histórico', () => {
  let a = { ...base('aguardando_coleta'), supplierId: sup1.id, fenceState: undefined, geoAlerts: [], seal: 'integro' };
  a = feed(a, at(0)).asset; // fixa o lado inicial: dentro da usina
  assert.equal(a.stage, 'aguardando_coleta');
  a = feed(a, at(1000)).asset;
  assert.equal(a.stage, 'ida');
  assert.ok(a.departedAt);
  a = feed(a, at(3000)).asset;
  assert.equal(a.stage, 'oficina');
  assert.ok(a.arrivedSupplierAt && a.dueAt);
  a = feed(a, at(2000)).asset;
  assert.equal(a.stage, 'retorno');
  const last = feed(a, at(0));
  assert.equal(last.asset.stage, 'na_usina');
  assert.ok(last.notices.some(n => n.to === 'fiscal'));
  assert.ok(last.asset.history[0].who === 'Sistema (cerca)' || last.asset.history.some(h => h.who === 'Sistema (cerca)'));
});

test('duas leituras não bastam; a terceira confirma', () => {
  let a = { ...base('aguardando_coleta'), supplierId: sup1.id, fenceState: undefined, geoAlerts: [] };
  a = feed(a, at(0)).asset;
  a = feed(a, at(1000), 2).asset;
  assert.equal(a.stage, 'aguardando_coleta');
  a = feed(a, at(1000), 1).asset;
  assert.equal(a.stage, 'ida');
});

test('saída da usina sem NF avisa Fiscal e PCM e pede alarme, uma vez só', () => {
  let a = { ...base('aguardando_nf'), remittance: null, supplierId: sup1.id, fenceState: undefined, geoAlerts: [] };
  a = feed(a, at(0)).asset;
  const r = feed(a, at(1000));
  assert.equal(r.asset.stage, 'aguardando_nf');
  assert.ok(r.notices.some(n => n.to === 'fiscal' && n.text.startsWith('ALTA PRIORIDADE')));
  assert.equal(r.alarms.length, 1);
  const again = feed(r.asset, at(1200));
  assert.equal(again.alarms.length, 0);
});

test('entrar em oficina diferente da do envio é desvio e não muda a etapa', () => {
  let a = { ...base('ida'), supplierId: sup1.id, fenceState: undefined, geoAlerts: [] };
  a = feed(a, at(1000)).asset;
  const r = feed(a, at(0, 3000));
  assert.equal(r.asset.stage, 'ida');
  assert.ok(r.notices.some(n => n.text.includes('desvio de rota')));
  assert.equal(r.alarms.length, 1);
});

test('lacre violado fora de área autorizada gera alta prioridade; dentro da usina não', () => {
  let a = { ...base('ida'), supplierId: sup1.id, seal: 'violado', fenceState: undefined, geoAlerts: [] };
  const inside = feed(a, at(0));
  assert.ok(!inside.alarms.length);
  const out = feed(inside.asset, at(1500));
  assert.ok(out.notices.some(n => n.text.startsWith('ALTA PRIORIDADE') && n.text.includes('lacre violado')));
  assert.equal(out.alarms.length, 1);
});

test('ativo em oficina sem cerca de oficina: sair do raio do fornecedor vira retorno', async () => {
  const { expectation } = await import('../src/portfolio/geoAutomation.ts');
  const onlyUsina = [fences[0]];
  const sup = s.suppliers.find(x => x.id === base('oficina').supplierId);
  const a0 = { ...base('oficina'), fenceState: undefined, geoAlerts: [], position: null };
  const ex = expectation(a0, onlyUsina, s.suppliers);
  assert.equal(ex.to, 'retorno');
  assert.deepEqual([ex.missing.kind, ex.missing.supplierId], ['oficina', sup.id]);
  assert.ok(ex.text.includes('As cercas atuais são só de usina'));
  // leituras longe do fornecedor (2 km): a primeira já parte do lado "dentro" presumido pela etapa
  const far = { lat: sup.lat + 0.02, lng: sup.lng };
  let a = a0;
  for (let i = 0; i < 3; i++) a = applyPosition(a, far, onlyUsina, s.suppliers, NOW).asset;
  assert.equal(a.stage, 'retorno');
  assert.ok(a.history[0].text.includes('Saiu da oficina'));
});

test('cruzar uma cerca sem mudança de etapa registra o motivo no histórico', () => {
  const sup = s.suppliers.find(x => x.id === base('oficina').supplierId);
  let a = { ...base('oficina'), fenceState: undefined, geoAlerts: [], position: null };
  const inUsina = at(0), outUsina = at(1000);
  const farSup = { lat: sup.lat, lng: sup.lng }; // dentro do raio do fornecedor: continua em oficina
  // leva o ativo para a usina (3 leituras) e depois para fora dela, ainda "em oficina" pela etapa
  for (let i = 0; i < 3; i++) a = applyPosition(a, inUsina, [fences[0]], s.suppliers, NOW).asset;
  for (let i = 0; i < 3; i++) a = applyPosition(a, outUsina, [fences[0]], s.suppliers, NOW).asset;
  // (desde 07/12 a volta já dentro da usina vira "Na usina sem baixa"; o registro do motivo continua no cruzamento anterior)
  const noted = a.history.filter(h => h.text.includes('sem mudança de etapa'));
  assert.ok(noted.length, 'registra "sem mudança de etapa"');
  assert.ok(noted.some(h => h.text.includes('Para mudar para')));
  void farSup;
});

test('rótulo da posição diz a origem (simulador ou dispositivo)', () => {
  const a = { ...base('ida'), fenceState: undefined, geoAlerts: [] };
  assert.equal(applyPosition(a, at(0), fences, s.suppliers, NOW, 'Posição simulada').asset.position.label, 'Posição simulada');
  assert.equal(applyPosition(a, at(0), fences, s.suppliers, NOW).asset.position.label, 'Posição do dispositivo');
});

test('entrar em cerca de outra oficina fora de ida/retorno registra o motivo e não muda a etapa', () => {
  // ativo ainda em planejamento (a etapa não muda ao sair da usina) entrando na cerca de oficina de outro fornecedor
  const sup1b = s.suppliers[2];
  const other = { id: 'o3', name: 'Outra oficina', kind: 'oficina', supplierId: sup1b.id, shape: sq(8000, 150) };
  let a = { ...base('planejamento'), supplierId: sup1.id, fenceState: undefined, geoAlerts: [] };
  const all = [...fences, other];
  for (let i = 0; i < 3; i++) a = applyPosition(a, at(0), all, s.suppliers, NOW).asset;
  for (let i = 0; i < 6; i++) a = applyPosition(a, at(8000), all, s.suppliers, NOW).asset;
  assert.ok(a.history.some(h => h.text.includes('é de outra oficina') && h.text.includes('Sem mudança de etapa')));
  assert.ok(!['oficina'].includes(a.stage));
});

test('saída sem NF: aviso e alarme uma vez por saída, rearmados ao voltar para a usina', () => {
  let a = { ...base('aguardando_nf'), remittance: null, supplierId: sup1.id, fenceState: undefined, geoAlerts: [], seal: 'integro' };
  a = feed(a, at(0)).asset;
  let r = feed(a, at(1000));
  assert.equal(r.alarms.length, 1);
  assert.equal(r.notices.filter(n => n.text.includes('sem NF de remessa')).length, 2); // fiscal e PCM
  r = feed(r.asset, at(1100));
  assert.equal(r.alarms.length, 0, 'continuar fora não repete');
  a = feed(r.asset, at(0)).asset; // voltou para a usina
  assert.ok(!(a.geoAlerts ?? []).includes('sem_nf'));
  r = feed(a, at(1000));
  assert.equal(r.alarms.length, 1, 'nova saída, novo alarme');
});

test('lacre aberto na oficina: com NF de remessa é permitido; sem NF gera alta prioridade', () => {
  const comNf = { ...base('oficina'), supplierId: sup1.id, seal: 'violado', remittance: s.assets.find(a => a.remittance)?.remittance ?? { number: '1' }, fenceState: undefined, geoAlerts: [] };
  const semNf = { ...comNf, remittance: null, geoAlerts: [] };
  const ok = feed(comNf, at(3000));
  assert.ok(!ok.alarms.length && !ok.notices.some(n => n.text.includes('lacre violado')));
  const bad = feed(semNf, at(3000));
  assert.ok(bad.notices.some(n => n.text.startsWith('ALTA PRIORIDADE') && n.text.includes('lacre violado')));
  assert.equal(bad.alarms.length, 1);
});

test('já dentro da cerca da oficina quando vira "ida": passa para "Em reparo" sem precisar cruzar a borda', () => {
  // parado na oficina antes de liberar a coleta: a cerca confirma "dentro", mas a etapa não muda
  const parado = feed({ ...base('aguardando_nf'), supplierId: sup1.id, fenceState: undefined, geoAlerts: [] }, at(3000));
  assert.equal(parado.asset.stage, 'aguardando_nf');
  assert.equal(parado.asset.fenceState.o1.confirmed, 'dentro');
  // "Só avançar" lá dentro: a próxima leitura, ainda dentro, registra a chegada
  const r = feed({ ...parado.asset, stage: 'ida' }, at(3000), 1);
  assert.equal(r.asset.stage, 'oficina');
  assert.ok(r.asset.history.some(h => h.text.includes('já estava dentro da cerca')));
  // em ida, fora da oficina, nada muda
  const longe = feed({ ...base('ida'), supplierId: sup1.id, fenceState: undefined, geoAlerts: [] }, at(1500));
  assert.equal(longe.asset.stage, 'ida');
});

test('já dentro da cerca da usina quando está "Voltando": passa para "Na usina sem baixa"', () => {
  const parado = feed({ ...base('aguardando_nf'), supplierId: sup1.id, fenceState: undefined, geoAlerts: [] }, at(0));
  assert.equal(parado.asset.fenceState.u.confirmed, 'dentro');
  const r = feed({ ...parado.asset, stage: 'retorno' }, at(0), 1);
  assert.equal(r.asset.stage, 'na_usina');
  assert.ok(r.notices.some(n => n.to === 'fiscal' && n.text.includes('sem NF de retorno')));
});

test('a chegada à usina registra qual usina recebeu o ativo', () => {
  let a = { ...base('retorno'), supplierId: sup1.id, fenceState: undefined, geoAlerts: [] };
  a = feed(a, at(1500)).asset; // fora de tudo, a caminho
  const r = feed(a, at(0)); // cruza a borda da Usina
  assert.equal(r.asset.stage, 'na_usina');
  assert.ok(r.asset.history.some(h => h.text.includes('Chegou na usina (Usina)')));
  assert.ok(r.notices.some(n => n.to === 'fiscal' && n.text.includes('chegou na usina Usina')));
});
