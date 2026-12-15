// Cerca virtual (geofence): funções puras, sem React nem rede, para decidir pela posição do GNSS
// quando o ativo saiu da usina, entrou na oficina e voltou. Distâncias em metros.
import type { Stage } from './types.ts';

export type LatLng = { lat: number; lng: number };
export type FenceShape =
  | { type: 'polygon'; points: LatLng[] } // 3 pontos ou mais; o último liga ao primeiro
  | { type: 'circle'; center: LatLng; radiusM: number };
export type FenceKind = 'usina' | 'oficina' | 'autorizada';
export type Fence = { id: string; name: string; kind: FenceKind; shape: FenceShape; supplierId?: string }; // supplierId: oficina a que a cerca pertence

export const FENCE_MARGIN_M = 20; // folga do GNSS: só vale dentro/fora além desta distância da borda
export const FENCE_CONFIRMATIONS = 3; // leituras seguidas iguais para confirmar a mudança (padrão)
let confirmations = FENCE_CONFIRMATIONS;
/** Ajuste para teste de campo (1 a 3 leituras); o padrão do produto continua 3. */
export function setFenceConfirmations(n: number) {
  confirmations = Math.min(3, Math.max(1, Math.round(n) || FENCE_CONFIRMATIONS));
}
export const getFenceConfirmations = () => confirmations;

const EARTH_RADIUS_M = 6371008.8;
const rad = (d: number) => (d * Math.PI) / 180;

/** Distância em metros entre dois pontos (haversine). */
export function distanceM(a: LatLng, b: LatLng): number {
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(h)));
}

// Plano local em metros (x leste, y norte) com origem em `o`; vale para cercas de poucos km.
const toXY = (p: LatLng, o: LatLng) => ({
  x: rad(p.lng - o.lng) * EARTH_RADIUS_M * Math.cos(rad(o.lat)),
  y: rad(p.lat - o.lat) * EARTH_RADIUS_M,
});

function segmentDistance(p: { x: number; y: number }, a: { x: number; y: number }, b: { x: number; y: number }) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len2 = dx * dx + dy * dy;
  const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2));
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}

/** Ponto em polígono (regra par-ímpar). A borda conta como dentro. */
export function pointInPolygon(p: LatLng, points: LatLng[]): boolean {
  if (points.length < 3) return false;
  const q = toXY(p, p);
  const v = points.map(pt => toXY(pt, p));
  let inside = false;
  for (let i = 0, j = v.length - 1; i < v.length; j = i++) {
    if (segmentDistance(q, v[j], v[i]) < 1e-9) return true;
    if (v[i].y > q.y !== v[j].y > q.y && q.x < ((v[j].x - v[i].x) * (q.y - v[i].y)) / (v[j].y - v[i].y) + v[i].x) inside = !inside;
  }
  return inside;
}

/** Distância assinada até a borda, em metros: positiva dentro da cerca, negativa fora. */
export function signedDistanceM(p: LatLng, shape: FenceShape): number {
  if (shape.type === 'circle') return shape.radiusM - distanceM(p, shape.center);
  const pts = shape.points;
  if (pts.length < 3) return -Infinity;
  const q = toXY(p, p);
  const v = pts.map(pt => toXY(pt, p));
  let edge = Infinity;
  for (let i = 0, j = v.length - 1; i < v.length; j = i++) edge = Math.min(edge, segmentDistance(q, v[j], v[i]));
  return pointInPolygon(p, pts) ? edge : -edge;
}

/** A posição está dentro de alguma cerca de usina? Usado para não registrar por engano uma saída que não aconteceu. */
export const insidePlant = (pos: LatLng | null | undefined, fences: Fence[]) =>
  !!pos && fences.some(f => f.kind === 'usina' && signedDistanceM(pos, f.shape) >= 0);

export type Zone = 'dentro' | 'fora' | 'borda';

/** Raio aproximado da maior circunferência que cabe na cerca (distância do centro à borda). */
export function inradiusM(shape: FenceShape): number {
  return shape.type === 'circle' ? shape.radiusM : signedDistanceM(centerOf(shape), shape);
}
/** A margem de 20 m encolhe em cerca pequena (no máximo metade do raio útil); senão "dentro" nunca ocorreria. */
export const effectiveMargin = (shape: FenceShape, margin = FENCE_MARGIN_M) => Math.min(margin, Math.max(1, inradiusM(shape) / 2));

/** Dentro só a mais de `margin` m da borda, fora só a mais de `margin` m; no meio é borda (indefinido). */
export function zoneOf(p: LatLng, shape: FenceShape, margin = FENCE_MARGIN_M): Zone {
  const d = signedDistanceM(p, shape);
  margin = effectiveMargin(shape, margin);
  return d >= margin ? 'dentro' : d <= -margin ? 'fora' : 'borda';
}

/** Estado de confirmação de uma cerca: `confirmed` é o lado já aceito; `candidate` e `count` contam leituras novas. */
export type Confirm = { confirmed: 'dentro' | 'fora' | null; candidate: 'dentro' | 'fora' | null; count: number };
export const newConfirm = (): Confirm => ({ confirmed: null, candidate: null, count: 0 });
export type Change = 'entrou' | 'saiu';

/**
 * Uma leitura nova. Leitura na borda zera a contagem. A mudança só sai após `needed` leituras seguidas
 * do lado oposto. A primeira confirmação (confirmed nulo) só fixa o lado inicial, sem gerar mudança.
 */
export function confirmStep(state: Confirm, zone: Zone, needed = confirmations): { state: Confirm; change: Change | null } {
  if (zone === 'borda') return { state: { ...state, candidate: null, count: 0 }, change: null };
  if (zone === state.confirmed) return { state: { ...state, candidate: null, count: 0 }, change: null };
  const count = state.candidate === zone ? state.count + 1 : 1;
  if (count < needed) return { state: { ...state, candidate: zone, count }, change: null };
  const change: Change | null = state.confirmed === null ? null : zone === 'dentro' ? 'entrou' : 'saiu';
  return { state: { confirmed: zone, candidate: null, count: 0 }, change };
}

export type GeofenceEvent = { fenceId: string; kind: FenceKind; change: Change };
export type Trackers = Record<string, Confirm>;

/** Aplica uma leitura de posição a todas as cercas e devolve os novos estados e as mudanças confirmadas. */
export function evaluateFences(trackers: Trackers, pos: LatLng, fences: Fence[]): { trackers: Trackers; events: GeofenceEvent[] } {
  const next: Trackers = { ...trackers };
  const events: GeofenceEvent[] = [];
  for (const f of fences) {
    const r = confirmStep(trackers[f.id] ?? newConfirm(), zoneOf(pos, f.shape));
    next[f.id] = r.state;
    if (r.change) events.push({ fenceId: f.id, kind: f.kind, change: r.change });
  }
  return { trackers: next, events };
}

/**
 * Etapa seguinte por uma mudança de cerca: saiu da usina = ida; entrou na oficina = oficina;
 * saiu da oficina = retorno; entrou na usina = na_usina. Fora dessas transições devolve null.
 */
export function stageAfter(stage: Stage, e: Pick<GeofenceEvent, 'kind' | 'change'>): Stage | null {
  if (e.kind === 'usina' && e.change === 'saiu' && stage === 'aguardando_coleta') return 'ida';
  if (e.kind === 'oficina' && e.change === 'entrou' && stage === 'ida') return 'oficina';
  if (e.kind === 'oficina' && e.change === 'saiu' && stage === 'oficina') return 'retorno';
  if (e.kind === 'usina' && e.change === 'entrou' && stage === 'retorno') return 'na_usina';
  return null;
}

/** Aplica os eventos em ordem e devolve a etapa final, com as etapas por onde passou. */
export function applyEvents(stage: Stage, events: Pick<GeofenceEvent, 'kind' | 'change'>[]): { stage: Stage; moves: { from: Stage; to: Stage }[] } {
  const moves: { from: Stage; to: Stage }[] = [];
  let cur = stage;
  for (const e of events) {
    const to = stageAfter(cur, e);
    if (to) {
      moves.push({ from: cur, to });
      cur = to;
    }
  }
  return { stage: cur, moves };
}

/** Anel de `n` pontos que aproxima um círculo, para desenhar a cerca no mapa. */
export function circleRing(center: LatLng, radiusM: number, n = 64): LatLng[] {
  const dLat = (radiusM / EARTH_RADIUS_M) * (180 / Math.PI);
  const dLng = dLat / Math.cos(rad(center.lat));
  return Array.from({ length: n }, (_, i) => {
    const a = (2 * Math.PI * i) / n;
    return { lat: center.lat + dLat * Math.sin(a), lng: center.lng + dLng * Math.cos(a) };
  });
}

/** Simplifica um traço a mão livre (Douglas-Peucker): remove pontos a menos de `toleranceM` da reta. */
export function simplifyPath(points: LatLng[], toleranceM: number): LatLng[] {
  if (points.length < 3) return points.slice();
  const o = points[0];
  const xy = points.map(p => toXY(p, o));
  const keep = new Array(points.length).fill(false);
  keep[0] = keep[points.length - 1] = true;
  const walk = (a: number, b: number) => {
    let far = -1;
    let max = toleranceM;
    for (let i = a + 1; i < b; i++) {
      const d = segmentDistance(xy[i], xy[a], xy[b]);
      if (d > max) {
        max = d;
        far = i;
      }
    }
    if (far >= 0) {
      keep[far] = true;
      walk(a, far);
      walk(far, b);
    }
  };
  walk(0, points.length - 1);
  return points.filter((_, i) => keep[i]);
}

/** Forma válida: polígono com 3 pontos ou mais, ou círculo com raio de pelo menos 10 m. */
export function validShape(s: FenceShape): boolean {
  return s.type === 'circle' ? s.radiusM >= 10 : s.points.length >= 3;
}

/** Ponto central da cerca (média dos vértices, ou o centro do círculo). */
export function centerOf(shape: FenceShape): LatLng {
  if (shape.type === 'circle') return shape.center;
  const n = shape.points.length || 1;
  return { lat: shape.points.reduce((s, p) => s + p.lat, 0) / n, lng: shape.points.reduce((s, p) => s + p.lng, 0) / n };
}
