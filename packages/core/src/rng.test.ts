import { describe, expect, it } from 'vitest';
import { createRng } from './rng';
import { hasUniqueNames, playerId } from './players';

describe('createRng', () => {
  it('repeats exactly for the same seed', () => {
    const a = createRng(42);
    const b = createRng(42);
    expect([a.next(), a.next(), a.int(10)]).toEqual([b.next(), b.next(), b.int(10)]);
  });

  it('shuffles without losing or changing items', () => {
    const items = [1, 2, 3, 4, 5, 6, 7, 8];
    const shuffled = createRng(7).shuffle(items);
    expect(shuffled.slice().sort()).toEqual(items);
    expect(items).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
  });
});

describe('hasUniqueNames', () => {
  it('treats names that differ only by case or spaces as the same', () => {
    const p = (id: string, name: string) => ({ id: playerId(id), name });
    expect(hasUniqueNames([p('1', 'Rony'), p('2', 'Bappi')])).toBe(true);
    expect(hasUniqueNames([p('1', 'Rony'), p('2', ' rony ')])).toBe(false);
  });
});
