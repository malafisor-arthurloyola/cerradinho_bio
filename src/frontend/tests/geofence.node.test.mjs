import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  applyEvents, confirmStep, distanceM, evaluateFences, newConfirm, pointInPolygon, signedDistanceM, stageAfter, zoneOf,
} from '../src/portfolio/geofence.ts';

const C = { lat: -16.68, lng: -49.25 };
// metros -> graus perto de C
const mLat = m => m / 111195;
const at = (east, north) => ({ lat: C.lat + mLat(north), lng: C.lng + mLat(east) / Math.cos((C.lat * Math.PI) / 180) });
// quadrado de 200 m de lado centrado em C
const square = { type: 'polygon', points: [at(-100, -100), at(100, -100), at(100, 100), at(-100, 100)] };
// polígono em L (côncavo)
const L = { type: 'polygon', points: [at(0, 0), at(200, 0), at(200, 100), at(100, 100), at(100, 200), at(0, 200)] };

test('distância haversine: 1 grau de latitude tem cerca de 111,2 km', () => {
  assert.ok(Math.abs(distanceM({ lat: 0, lng: 0 }, { lat: 1, lng: 0 }) - 111195) < 100);
  assert.equal(distanceM(C, C), 0);
});

test('ponto em polígono convexo e côncavo', () => {
  assert.ok(pointInPolygon(C, square.points));
  assert.ok(!pointInPolygon(at(150, 0), square.points));
  assert.ok(pointInPolygon(at(50, 150), L.points));
  assert.ok(!pointInPolygon(at(150, 150), L.points)); // vão do L
  assert.ok(!pointInPolygon(C, [C, at(1, 1)])); // menos de 3 pontos
});

test('distância assinada: positiva dentro, negativa fora, em metros', () => {
  assert.ok(Math.abs(signedDistanceM(C, square) - 100) < 1);
  assert.ok(Math.abs(signedDistanceM(at(130, 0), square) + 30) < 1);
  const circle = { type: 'circle', center: C, radiusM: 150 };
  assert.ok(Math.abs(signedDistanceM(at(100, 0), circle) - 50) < 1);
  assert.ok(Math.abs(signedDistanceM(at(200, 0), circle) + 50) < 1);
});

test('margem de 20 m: perto da borda é indefinido', () => {
  assert.equal(zoneOf(at(70, 0), square), 'dentro'); // 30 m para dentro
  assert.equal(zoneOf(at(85, 0), square), 'borda'); // 15 m para dentro
  assert.equal(zoneOf(at(110, 0), square), 'borda'); // 10 m para fora
  assert.equal(zoneOf(at(130, 0), square), 'fora'); // 30 m para fora
});

test('confirmação: 3 leituras seguidas, borda zera a contagem e a primeira só fixa o lado', () => {
  let st = newConfirm();
  for (const z of ['dentro', 'dentro']) {
    const r = confirmStep(st, z);
    assert.equal(r.change, null);
    st = r.state;
  }
  let r = confirmStep(st, 'dentro');
  assert.equal(r.change, null); // fixa o lado inicial sem evento
  st = r.state;
  assert.equal(st.confirmed, 'dentro');
  // 2 fora, borda, 2 fora: não confirma
  for (const z of ['fora', 'fora', 'borda', 'fora', 'fora']) {
    r = confirmStep(st, z);
    assert.equal(r.change, null);
    st = r.state;
  }
  // volta a dentro no meio: zera
  st = confirmStep(st, 'dentro').state;
  assert.equal(st.count, 0);
  const seq = ['fora', 'fora', 'fora'].map(z => (r = confirmStep(st, z), st = r.state, r.change));
  assert.deepEqual(seq, [null, null, 'saiu']);
  const back = ['dentro', 'dentro', 'dentro'].map(z => (r = confirmStep(st, z), st = r.state, r.change));
  assert.deepEqual(back, [null, null, 'entrou']);
});

test('transições de etapa: usina -> oficina -> usina', () => {
  assert.equal(stageAfter('aguardando_coleta', { kind: 'usina', change: 'saiu' }), 'ida');
  assert.equal(stageAfter('ida', { kind: 'oficina', change: 'entrou' }), 'oficina');
  assert.equal(stageAfter('oficina', { kind: 'oficina', change: 'saiu' }), 'retorno');
  assert.equal(stageAfter('retorno', { kind: 'usina', change: 'entrou' }), 'na_usina');
  assert.equal(stageAfter('planejamento', { kind: 'usina', change: 'saiu' }), null);
  assert.equal(stageAfter('oficina', { kind: 'usina', change: 'saiu' }), null);
  assert.equal(stageAfter('na_usina', { kind: 'oficina', change: 'entrou' }), null);
  const r = applyEvents('aguardando_coleta', [
    { kind: 'usina', change: 'saiu' }, { kind: 'oficina', change: 'entrou' }, { kind: 'oficina', change: 'saiu' }, { kind: 'usina', change: 'entrou' },
  ]);
  assert.equal(r.stage, 'na_usina');
  assert.equal(r.moves.length, 4);
});

test('viagem completa pelo evaluateFences', () => {
  const fences = [
    { id: 'u', name: 'Usina', kind: 'usina', shape: square },
    { id: 'o', name: 'Oficina', kind: 'oficina', shape: { type: 'circle', center: at(2000, 0), radiusM: 100 } },
  ];
  const route = [at(0, 0), at(0, 0), at(0, 0), at(500, 0), at(500, 0), at(500, 0), at(2000, 0), at(2000, 0), at(2000, 0),
    at(1000, 0), at(1000, 0), at(1000, 0), at(0, 0), at(0, 0), at(0, 0)];
  let trackers = {};
  let stage = 'aguardando_coleta';
  const seen = [];
  for (const pos of route) {
    const r = evaluateFences(trackers, pos, fences);
    trackers = r.trackers;
    const a = applyEvents(stage, r.events);
    stage = a.stage;
    seen.push(...a.moves.map(m => m.to));
  }
  assert.deepEqual(seen, ['ida', 'oficina', 'retorno', 'na_usina']);
});

test('circleRing, simplifyPath e validShape', async () => {
  const { circleRing, simplifyPath, validShape } = await import('../src/portfolio/geofence.ts');
  const ring = circleRing(C, 100);
  assert.equal(ring.length, 64);
  for (const p of ring) assert.ok(Math.abs(distanceM(C, p) - 100) < 0.5);
  const line = Array.from({ length: 50 }, (_, i) => at(i * 4, i % 2 ? 1 : 0)); // ruído de 1 m
  assert.equal(simplifyPath(line, 5).length, 2);
  const corner = [at(0, 0), at(100, 0), at(200, 0), at(200, 100), at(200, 200)];
  assert.equal(simplifyPath(corner, 5).length, 3);
  assert.ok(validShape(square) && !validShape({ type: 'polygon', points: [C, at(1, 1)] }));
  assert.ok(validShape({ type: 'circle', center: C, radiusM: 10 }) && !validShape({ type: 'circle', center: C, radiusM: 5 }));
});

test('confirmação configurável: 2 leituras no teste de campo, 3 por padrão', async () => {
  const { setFenceConfirmations, getFenceConfirmations, confirmStep, newConfirm } = await import('../src/portfolio/geofence.ts');
  assert.equal(getFenceConfirmations(), 3);
  setFenceConfirmations(2);
  try {
    let st = confirmStep(newConfirm(), 'dentro').state; st = confirmStep(st, 'dentro').state; // fixa o lado
    assert.equal(st.confirmed, 'dentro');
    const a = confirmStep(st, 'fora'); const b = confirmStep(a.state, 'fora');
    assert.deepEqual([a.change, b.change], [null, 'saiu']);
    setFenceConfirmations(9); // fora da faixa: vale no máximo 3
    assert.equal(getFenceConfirmations(), 3);
  } finally { setFenceConfirmations(3); }
});

test('cerca pequena: a margem de 20 m encolhe para ainda existir "dentro"', async () => {
  const { effectiveMargin, inradiusM } = await import('../src/portfolio/geofence.ts');
  const tiny = { type: 'circle', center: C, radiusM: 14 };
  assert.equal(inradiusM(tiny), 14);
  assert.equal(effectiveMargin(tiny), 7);
  assert.equal(zoneOf(C, tiny), 'dentro'); // antes: o centro ficava a 14 m < 20 m e nunca era "dentro"
  assert.equal(zoneOf(at(100, 0), tiny), 'fora');
  assert.equal(effectiveMargin(square), 20); // cerca normal mantém os 20 m
});

test('dentro da cerca da usina: só a usina conta, e sem posição não há o que conferir', async () => {
  const { insidePlant } = await import('../src/portfolio/geofence.ts');
  const circle = { type: 'circle', center: { lat: -23.5556, lng: -46.7346 }, radiusM: 100 };
  const here = { lat: -23.5556, lng: -46.7346 };
  assert.equal(insidePlant(here, [{ id: 'u', name: 'Usina', kind: 'usina', shape: circle }]), true);
  assert.equal(insidePlant(here, [{ id: 'o', name: 'Oficina', kind: 'oficina', shape: circle }]), false);
  assert.equal(insidePlant({ lat: -23.57, lng: -46.7 }, [{ id: 'u', name: 'Usina', kind: 'usina', shape: circle }]), false);
  assert.equal(insidePlant(null, []), false);
});

