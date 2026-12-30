/**
 * Geometry for the mosquito coil: an Archimedean spiral sampled into points
 * with running lengths, so the burn (a dash offset) and the ember (a point)
 * stay in step. Pure: no React, safe to call from worklets.
 */
export interface Spiral {
  /** SVG path through every sample. */
  d: string;
  xs: number[];
  ys: number[];
  /** Running length at each sample; the last is the total. */
  lengths: number[];
  total: number;
}

export function buildSpiral(opts: {
  cx: number;
  cy: number;
  /** Outer radius, where the burn starts. */
  outer: number;
  /** Inner radius, where the coil ends. */
  inner: number;
  turns: number;
  /** Start angle in radians; 0 points right, -PI/2 points up. Clockwise. */
  start?: number;
  samples?: number;
}): Spiral {
  const { cx, cy, outer, inner, turns, start = -Math.PI / 2, samples = 240 } = opts;
  const xs: number[] = [];
  const ys: number[] = [];
  const lengths: number[] = [];
  let total = 0;
  for (let i = 0; i <= samples; i++) {
    const f = i / samples;
    const a = start + f * turns * Math.PI * 2;
    const r = outer + (inner - outer) * f;
    const x = cx + r * Math.cos(a);
    const y = cy + r * Math.sin(a);
    if (i > 0) total += Math.hypot(x - xs[i - 1]!, y - ys[i - 1]!);
    xs.push(x);
    ys.push(y);
    lengths.push(total);
  }
  const d = xs.map((x, i) => `${i ? 'L' : 'M'}${x.toFixed(2)} ${ys[i]!.toFixed(2)}`).join('');
  return { d, xs, ys, lengths, total };
}

/** The point at length `s` along the spiral (clamped). Worklet-safe. */
export function pointAt(xs: number[], ys: number[], lengths: number[], s: number): { x: number; y: number } {
  'worklet';
  const n = lengths.length;
  const total = lengths[n - 1]!;
  if (s <= 0) return { x: xs[0]!, y: ys[0]! };
  if (s >= total) return { x: xs[n - 1]!, y: ys[n - 1]! };
  let lo = 0;
  let hi = n - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (lengths[mid]! < s) lo = mid;
    else hi = mid;
  }
  const seg = lengths[hi]! - lengths[lo]!;
  const t = seg > 0 ? (s - lengths[lo]!) / seg : 0;
  return { x: xs[lo]! + (xs[hi]! - xs[lo]!) * t, y: ys[lo]! + (ys[hi]! - ys[lo]!) * t };
}

/** Fraction of the coil already burnt, 0..1, from seconds left. */
export function burntFraction(seconds: number, total: number): number {
  if (total <= 0) return 1;
  return Math.min(1, Math.max(0, 1 - seconds / total));
}
