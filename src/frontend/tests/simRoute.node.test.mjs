import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildRoute, fetchRoute, metersToLeave, pointAt, sliceFrom, sliceTo, straightLine } from '../src/portfolio/simRoute.ts';
import { distanceM } from '../src/portfolio/geofence.ts';

const A = { lat: -18.42, lng: -52.6 };
const mLng = m => m / (111195 * Math.cos((A.lat * Math.PI) / 180));
const east = m => ({ lat: A.lat, lng: A.lng + mLng(m) });

test('rota reta tem o comprimento da distância e pointAt interpola', () => {
  const r = buildRoute(straightLine(A, east(5000)), 'reta');
  assert.ok(Math.abs(r.total - 5000) < 5);
  assert.ok(Math.abs(distanceM(pointAt(r, 2500), east(2500))) < 5);
  assert.deepEqual(pointAt(r, 0), r.points[0]);
  assert.deepEqual(pointAt(r, 99999), r.points.at(-1));
});

test('cortes do traçado mantêm as pontas', () => {
  const r = buildRoute(straightLine(A, east(5000)), 'reta');
  const tail = sliceFrom(r, 3000);
  assert.ok(Math.abs(tail.total - 2000) < 5);
  assert.ok(distanceM(tail.points.at(-1), east(5000)) < 1);
  const head = sliceTo(r, 1000);
  assert.ok(Math.abs(head.total - 1000) < 5);
});

test('metersToLeave: sai da cerca com folga e anda mais um trecho', () => {
  const r = buildRoute(straightLine(A, east(5000)), 'reta');
  const shape = { type: 'circle', center: A, radiusM: 300 };
  const m = metersToLeave(r, shape, 400);
  assert.ok(m >= 300 + 20 + 400 - 30 && m <= 300 + 20 + 400 + 30, String(m));
});

test('fetchRoute usa as ruas quando o OSRM responde e a reta quando falha', async () => {
  const ok = async () => ({ ok: true, json: async () => ({ routes: [{ geometry: { coordinates: [[A.lng, A.lat], [A.lng + 0.01, A.lat + 0.01], [A.lng + 0.02, A.lat]] } }] }) });
  const r1 = await fetchRoute(A, east(2000), 1000, ok);
  assert.equal(r1.source, 'ruas');
  const bad = async () => { throw new Error('offline'); };
  const r2 = await fetchRoute(A, east(2000), 1000, bad);
  assert.equal(r2.source, 'reta');
  assert.ok(Math.abs(r2.total - 2000) < 5);
  const http = async () => ({ ok: false, status: 500 });
  assert.equal((await fetchRoute(A, east(2000), 1000, http)).source, 'reta');
});
