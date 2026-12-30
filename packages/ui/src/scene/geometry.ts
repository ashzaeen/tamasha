/**
 * Pure scene maths: the mock's keyframe curves and the brick layout. No
 * imports, so it runs in worklets on the UI thread and in unit tests.
 */

/** Bulb blink period in seconds (design system, Motion: bulbs 2.3s). */
export const BULB_SECONDS = 2.3;

/** Fractional part, for phase offsets. */
export function frac(x: number): number {
  'worklet';
  return x - Math.floor(x);
}

/** Smooth ease-in-out on 0..1, like CSS ease-in-out. */
export function easeInOut(x: number): number {
  'worklet';
  return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
}

/**
 * Bulb blink, the mock's `blink` keyframes: full at 0% and 100%, 35% at 45%.
 * `t` is the bulb clock (0..1), `offset` the bulb's head start in seconds.
 */
export function blinkOpacity(t: number, offset: number): number {
  'worklet';
  const p = frac(t + offset / (BULB_SECONDS));
  if (p < 0.45) return 1 - 0.65 * easeInOut(p / 0.45);
  return 0.35 + 0.65 * easeInOut((p - 0.45) / 0.55);
}

/**
 * Tail flick, the mock's `tail` keyframes: still until 70%, then -14deg at 78%,
 * 6deg at 86%, rest at 100%. Returns degrees.
 */
export function tailAngle(t: number): number {
  'worklet';
  if (t < 0.7) return 0;
  if (t < 0.78) return -14 * easeInOut((t - 0.7) / 0.08);
  if (t < 0.86) return -14 + 20 * easeInOut((t - 0.78) / 0.08);
  return 6 - 6 * easeInOut((t - 0.86) / 0.14);
}

const BRICK_W = 43;
const BRICK_H = 15;
const STEP_X = 46;
const STEP_Y = 18;

/** Small integer hash so the shade pattern is stable between renders and devices. */
function hash(a: number, b: number, seed: number) {
  let h = (a * 374761393 + b * 668265263 + seed * 2246822519) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return (h ^ (h >>> 16)) >>> 0;
}

function brick(x: number, y: number) {
  const r = 2;
  return `M${x + r} ${y}h${BRICK_W - 2 * r}q${r} 0 ${r} ${r}v${BRICK_H - 2 * r}q0 ${r} -${r} ${r}h-${BRICK_W - 2 * r}q-${r} 0 -${r} -${r}v-${BRICK_H - 2 * r}q0 -${r} ${r} -${r}z`;
}

/** The staggered brick courses as one path per shade (four paths, not hundreds of rects). */
export function brickPaths(width: number, height: number, seed = 1): string[] {
  const out = ['', '', '', ''];
  for (let row = 0; row * STEP_Y < height; row++) {
    const y = 1 + row * STEP_Y;
    const x0 = row % 2 === 0 ? -21 : 1;
    for (let col = 0; x0 + col * STEP_X < width; col++) {
      out[hash(row, col, seed) % 4] += brick(x0 + col * STEP_X, y);
    }
  }
  return out;
}

