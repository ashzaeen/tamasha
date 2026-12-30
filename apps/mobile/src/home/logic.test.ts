import { describe, expect, it } from 'vitest';
import { backLines, introLine } from './strings';
import { cycle, greetingSlot, nextCutDelay, nextSeason, POWER, seasonForMonth, SHELF_SETS } from './logic';

// Home - Alive mock: greeting by time of day.
describe('greeting', () => {
  it('picks late night, morning, afternoon and evening lines by hour', () => {
    expect(greetingSlot(2)).toBe(0);
    expect(greetingSlot(5)).toBe(1);
    expect(greetingSlot(11)).toBe(1);
    expect(greetingSlot(12)).toBe(2);
    expect(greetingSlot(17)).toBe(2);
    expect(greetingSlot(18)).toBe(3);
    expect(greetingSlot(23)).toBe(3);
  });
});

// Home - Alive mock: seasons পৌষ, বর্ষা, বৈশাখ, ঈদ.
describe('seasons', () => {
  it('opens on the season of the month', () => {
    expect(seasonForMonth(11)).toBe('poush');
    expect(seasonForMonth(0)).toBe('poush');
    expect(seasonForMonth(3)).toBe('boishakh');
    expect(seasonForMonth(6)).toBe('borsha');
  });

  it('cycles through all four, eid included, then wraps', () => {
    expect(nextSeason('poush')).toBe('borsha');
    expect(nextSeason('boishakh')).toBe('eid');
    expect(nextSeason('eid')).toBe('poush');
  });
});

// Design system v1, Shelf: two or three objects, a tap swaps them.
describe('shelf', () => {
  it('always shows two different objects', () => {
    for (const set of SHELF_SETS) expect(new Set(set).size).toBe(2);
  });
});

// Design system v1, Motion: load-shedding about 5 s; mock: cut every 14 to 30 s.
describe('load-shedding', () => {
  it('cuts 14 to 30 seconds after the lights come on and stays dark 5 seconds', () => {
    expect(nextCutDelay(0)).toBe(14_000);
    expect(nextCutDelay(0.999)).toBeLessThan(30_000);
    expect(POWER.dark).toBe(5_000);
  });
});

describe('tap lines', () => {
  it('cycles lines on repeated taps', () => {
    const lines = ['a', 'b', 'c'];
    expect([0, 1, 2, 3].map((n) => cycle(lines, n))).toEqual(['a', 'b', 'c', 'a']);
  });
});

describe('first run and coming back', () => {
  it('the intro is in both languages and names Crow Mia', () => {
    expect(introLine.bn).toContain('কাক মিয়া');
    expect(introLine.en).toContain('Crow Mia');
  });
  it('every registered game has a coming-back tease in both languages, never খেলা', () => {
    // The three launch games (apps/mobile/src/games.ts; importing it here would pull in the game screens).
    for (const id of ['ashtesi', 'murubbi', 'mafia']) {
      const line = backLines[id];
      expect(line, id).toBeDefined();
      expect(line!.bn.length).toBeGreaterThan(0);
      expect(line!.en.length).toBeGreaterThan(0);
      expect(line!.bn).not.toContain('খেলা');
    }
  });
});
