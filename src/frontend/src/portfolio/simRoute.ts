// Trajetos para o simulador de movimento: rota por ruas (OSRM público) com plano B em linha reta,
// e as contas de distância ao longo do traçado. Funções puras, sem React.
import { distanceM, zoneOf } from './geofence.ts';
import type { FenceShape, LatLng } from './geofence.ts';

export type Route = { points: LatLng[]; cum: number[]; total: number; source: 'ruas' | 'reta' };

export function buildRoute(points: LatLng[], source: Route['source']): Route {
  const cum = [0];
  for (let i = 1; i < points.length; i++) cum.push(cum[i - 1] + distanceM(points[i - 1], points[i]));
  return { points, cum, total: cum[cum.length - 1] ?? 0, source };
}

/** Linha reta entre dois pontos, com um ponto a cada `stepM` metros. */
export function straightLine(a: LatLng, b: LatLng, stepM = 200): LatLng[] {
  const n = Math.max(1, Math.ceil(distanceM(a, b) / stepM));
  return Array.from({ length: n + 1 }, (_, i) => ({ lat: a.lat + ((b.lat - a.lat) * i) / n, lng: a.lng + ((b.lng - a.lng) * i) / n }));
}

/** Ponto do traçado a `d` metros do início (interpolado). */
export function pointAt(r: Route, d: number): LatLng {
  if (d <= 0) return r.points[0];
  if (d >= r.total) return r.points[r.points.length - 1];
  let i = 1;
  while (i < r.cum.length - 1 && r.cum[i] < d) i++;
  const seg = r.cum[i] - r.cum[i - 1] || 1;
  const t = (d - r.cum[i - 1]) / seg;
  const a = r.points[i - 1];
  const b = r.points[i];
  return { lat: a.lat + (b.lat - a.lat) * t, lng: a.lng + (b.lng - a.lng) * t };
}

/** Corta o traçado em `fromM` metros do início. */
export function sliceFrom(r: Route, fromM: number): Route {
  if (fromM <= 0) return r;
  const start = Math.min(fromM, r.total);
  const keep = r.points.filter((_, i) => r.cum[i] > start);
  return buildRoute([pointAt(r, start), ...keep], r.source);
}

/** Corta o traçado em `toM` metros do início. */
export function sliceTo(r: Route, toM: number): Route {
  if (toM >= r.total) return r;
  const keep = r.points.filter((_, i) => r.cum[i] < toM);
  return buildRoute([...keep, pointAt(r, toM)], r.source);
}

/** Até onde (em metros) é preciso andar para sair da cerca com folga (zona "fora") mais `extraM`. */
export function metersToLeave(r: Route, shape: FenceShape, extraM = 400): number {
  for (let d = 0; d <= r.total; d += 25) if (zoneOf(pointAt(r, d), shape) === 'fora') return Math.min(r.total, d + extraM);
  return r.total;
}

/** Rota por ruas no OSRM público; se a rede falhar ou demorar, devolve a linha reta. */
export async function fetchRoute(from: LatLng, to: LatLng, timeoutMs = 6000, fetcher: typeof fetch = fetch): Promise<Route> {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), timeoutMs);
  try {
    const url = `https://router.project-osrm.org/route/v1/driving/${from.lng},${from.lat};${to.lng},${to.lat}?overview=full&geometries=geojson`;
    const res = await fetcher(url, { signal: ctl.signal });
    if (!res.ok) throw new Error(String(res.status));
    const body = (await res.json()) as { routes?: { geometry?: { coordinates?: [number, number][] } }[] };
    const coords = body.routes?.[0]?.geometry?.coordinates;
    if (!coords || coords.length < 2) throw new Error('sem rota');
    const pts: LatLng[] = coords.map(([lng, lat]) => ({ lat, lng }));
    // A rota começa e termina na rua mais próxima; ancora nos pontos pedidos.
    return buildRoute([from, ...pts, to], 'ruas');
  } catch {
    return buildRoute(straightLine(from, to), 'reta');
  } finally {
    clearTimeout(timer);
  }
}
