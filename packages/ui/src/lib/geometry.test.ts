import { describe, expect, it } from 'vitest';
import { buildSpiral, burntFraction, pointAt } from './coil';
import { tallyGroups, tallyOverflows } from './tally';

describe('CoilTimer spiral (design system, CoilTimer: burns from the outside in)', () => {
  const s = buildSpiral({ cx: 70, cy: 70, outer: 62, inner: 36, turns: 1.85 });

  it('starts at the top of the outer ring', () => {
    expect(s.xs[0]).toBeCloseTo(70);
    expect(s.ys[0]).toBeCloseTo(8);
  });

  it('gets closer to the centre as it goes', () => {
    const r = (i: number) => Math.hypot(s.xs[i]! - 70, s.ys[i]! - 70);
    expect(r(0)).toBeGreaterThan(r(120));
    expect(r(120)).toBeGreaterThan(r(240));
    expect(r(240)).toBeCloseTo(36);
  });

  it('has increasing lengths and finds points along them', () => {
    for (let i = 1; i < s.lengths.length; i++) expect(s.lengths[i]!).toBeGreaterThan(s.lengths[i - 1]!);
    expect(pointAt(s.xs, s.ys, s.lengths, -5)).toEqual({ x: s.xs[0], y: s.ys[0] });
    const end = pointAt(s.xs, s.ys, s.lengths, s.total + 5);
    expect(end.x).toBeCloseTo(s.xs[240]!);
    const mid = pointAt(s.xs, s.ys, s.lengths, s.lengths[100]!);
    expect(mid.x).toBeCloseTo(s.xs[100]!);
  });

  it('burns in proportion to time used', () => {
    expect(burntFraction(60, 60)).toBe(0);
    expect(burntFraction(15, 60)).toBe(0.75);
    expect(burntFraction(0, 60)).toBe(1);
    expect(burntFraction(-3, 60)).toBe(1);
    expect(burntFraction(5, 0)).toBe(1);
  });
});

describe('ScoreBoard tallies (design system, ScoreBoard: chalk like a gully cricket tally)', () => {
  it('groups marks in fives', () => {
    expect(tallyGroups(12)).toEqual([5, 5, 2]);
    expect(tallyGroups(7)).toEqual([5, 2]);
    expect(tallyGroups(3)).toEqual([3]);
    expect(tallyGroups(0)).toEqual([]);
    expect(tallyGroups(-4)).toEqual([]);
  });

  it('caps the wall and says when it overflows', () => {
    expect(tallyGroups(99, 4)).toEqual([5, 5, 5, 5]);
    expect(tallyOverflows(99, 4)).toBe(true);
    expect(tallyOverflows(20, 4)).toBe(false);
  });
});

import { fitFont } from './fit';

describe('fitFont (both languages fit fixed art)', () => {
  it('keeps short text at its size and shrinks long text, not below the floor', () => {
    expect(fitFont('ভর্তি চলছে!', 18, 12)).toBe(18);
    expect(fitFont('Admission open!', 18, 12)).toBe(14);
    expect(fitFont('a'.repeat(100), 18, 12)).toBe(12);
    expect(fitFont('a'.repeat(100), 8, 12, 6)).toBe(6);
  });
});
