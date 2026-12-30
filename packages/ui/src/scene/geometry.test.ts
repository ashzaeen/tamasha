import { describe, expect, it } from 'vitest';
import { blinkOpacity, brickPaths, tailAngle } from './geometry';

// Design system v1, Motion: "bulbs 2.3s, tail 3.2s", keyframes from the Home - Alive mock.
describe('scene curves', () => {
  it('blinks a bulb from full to 35% at 45% of the cycle and back', () => {
    expect(blinkOpacity(0, 0)).toBeCloseTo(1);
    expect(blinkOpacity(0.45, 0)).toBeCloseTo(0.35);
    expect(blinkOpacity(0.999, 0)).toBeCloseTo(1, 1);
  });

  it('gives each bulb a head start so the string ripples', () => {
    expect(blinkOpacity(0, 2.3 * 0.45)).toBeCloseTo(0.35);
  });

  it('keeps the tail still for 70% of the cycle, then flicks -14 and +6 degrees', () => {
    expect(tailAngle(0.5)).toBe(0);
    expect(tailAngle(0.78)).toBeCloseTo(-14);
    expect(tailAngle(0.86)).toBeCloseTo(6);
    expect(tailAngle(1)).toBeCloseTo(0);
  });
});

// Design system v1, Backgrounds: staggered 43x15 bricks in four close purples.
describe('brick wall', () => {
  it('lays four shade paths that are the same on every render', () => {
    const a = brickPaths(390, 544);
    expect(a).toHaveLength(4);
    expect(brickPaths(390, 544)).toEqual(a);
    a.forEach((d) => expect(d.length).toBeGreaterThan(0));
  });

  it('staggers alternate courses like the mock (-21 and 1)', () => {
    const all = brickPaths(390, 36).join('');
    expect(all).toContain('M-19 1h39');
    expect(all).toContain('M3 19h39');
  });
});
