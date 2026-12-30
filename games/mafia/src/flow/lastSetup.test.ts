import { describe, expect, it } from 'vitest';
import { DEFAULT_HOUSE_RULES } from '../engine';
import { DEFAULT_SETUP, parseLastSetup } from './lastSetup';

describe("Last game's choices are remembered (spec: Setup and dealing)", () => {
  it('round-trips names, preset, swapped deck and house rules', () => {
    const setup = {
      draft: { names: ['Rony', 'Mitu'], numbered: false, count: 5 },
      preset: 'balanced' as const,
      customDeck: { goon: 1, doctor: 1 },
      rules: { ...DEFAULT_HOUSE_RULES, lastWords: false },
    };
    expect(parseLastSetup(JSON.stringify(setup))).toEqual(setup);
  });
  it('falls back to defaults for nothing or broken data', () => {
    expect(parseLastSetup(null)).toEqual(DEFAULT_SETUP);
    expect(parseLastSetup('{oops')).toEqual(DEFAULT_SETUP);
    expect(parseLastSetup(JSON.stringify({ draft: { names: 3 } })).draft).toEqual(DEFAULT_SETUP.draft);
  });
  it('a house rule added since the last save gets its default', () => {
    const { wills: _w, ...old } = DEFAULT_HOUSE_RULES;
    expect(parseLastSetup(JSON.stringify({ rules: old })).rules.wills).toBe(DEFAULT_HOUSE_RULES.wills);
  });
  it('never stores the PIN', () => {
    expect(Object.keys(DEFAULT_SETUP)).not.toContain('pin');
  });
});
