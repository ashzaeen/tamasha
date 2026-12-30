import { describe, expect, it } from 'vitest';
import { needleFor } from './balance';
import { presetDeck } from './game';

describe('Balance meter (spec: Beginners, "shows whether a custom setup favours Town or Mafia")', () => {
  it('a Town-heavy deck leans Town, a Mafia-heavy one leans Mafia', () => {
    const town = needleFor({ goon: 1, 'vanilla-townie': 9 });
    expect(town.leans).toBe('town');
    expect(town.position).toBeLessThan(0.5);
    const mafia = needleFor({ goon: 3, godfather: 1, 'vanilla-townie': 3 });
    expect(mafia.leans).toBe('mafia');
    expect(mafia.position).toBeGreaterThan(0.5);
  });

  it('the needle stays on the bar, and an empty deck sits in the middle', () => {
    expect(needleFor({})).toEqual({ position: 0.5, leans: 'even' });
    expect(needleFor({ goon: 5 }).position).toBeLessThanOrEqual(1);
    expect(needleFor({ 'vanilla-townie': 5 }).position).toBeGreaterThanOrEqual(0);
  });

  it('the Balanced preset reads even', () => {
    expect(needleFor(presetDeck('balanced', 10)!).leans).toBe('even');
  });
});
