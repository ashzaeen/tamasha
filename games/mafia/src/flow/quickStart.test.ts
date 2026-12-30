import { describe, expect, it } from 'vitest';
import { DEFAULT_SETUP, type LastSetup } from './lastSetup';
import { canDealSameSetup, dealSeconds, rememberedDeck } from './quickStart';

const ten: LastSetup = { ...DEFAULT_SETUP, draft: { names: [], numbered: true, count: 10 } };
const names = (n: number) => Array.from({ length: n }, (_, i) => `Name ${i + 1}`);

describe('Deal and start quickly (spec: Done when, "a 10-player group can deal and start within two minutes")', () => {
  it('a remembered table of 10 can skip to House rules; a broken one cannot', () => {
    expect(canDealSameSetup(ten)).toBe(true);
    expect(canDealSameSetup({ ...ten, draft: { names: names(10), numbered: false, count: 5 } })).toBe(true);
    expect(canDealSameSetup(DEFAULT_SETUP)).toBe(false); // nobody listed yet
    expect(canDealSameSetup({ ...ten, draft: { names: ['A', 'A', 'B', 'C', 'D'], numbered: false, count: 5 } })).toBe(false);
  });

  it('a swapped deck sized for another table falls back to the preset (Setup: last choices remembered)', () => {
    const swapped: LastSetup = { ...ten, customDeck: { goon: 1, 'vanilla-townie': 4 } };
    expect(rememberedDeck(swapped)).not.toEqual(swapped.customDeck);
    expect(Object.values(rememberedDeck(swapped)!).reduce((a, b) => a + (b ?? 0), 0)).toBe(10);
  });

  it('10 players deal and start within two minutes from a remembered table or numbered players', () => {
    expect(dealSeconds(10, 'same-table')).toBeLessThanOrEqual(120);
    expect(dealSeconds(10, 'numbered')).toBeLessThanOrEqual(120);
    // Typing ten names is the slow path; remembering them is what makes the next game fast.
    expect(dealSeconds(10, 'typed-names')).toBeGreaterThan(dealSeconds(10, 'same-table'));
  });
});
