import { describe, expect, it } from 'vitest';
import { addableRoles, bump, setRoleCount } from './deck';
import { isLopsided, presetDeck, setupProblems } from './game';

describe('Swapping roles (spec: Default setups, the host can swap any role)', () => {
  it('swaps one role for another and stays dealable', () => {
    let deck = presetDeck('party', 8)!;
    deck = bump(bump(deck, 'lookout', -1), 'vigilante', 1);
    expect(deck.lookout).toBeUndefined();
    expect(deck.vigilante).toBe(1);
    expect(setupProblems(deck, 8)).toEqual([]);
  });

  it('reports a deck that no longer fits the table (Setup step 3)', () => {
    const deck = bump(presetDeck('party', 8)!, 'goon', 1);
    expect(setupProblems(deck, 8).map((p) => p.code)).toContain('count-mismatch');
    expect(setupProblems({ 'vanilla-townie': 5 }, 5).map((p) => p.code)).toContain('no-mafia');
  });

  it('lets the host keep a lopsided deck, with a warning', () => {
    const deck = { goon: 3, 'vanilla-townie': 2 };
    expect(isLopsided(deck)).toBe(true);
    expect(setupProblems(deck, 5)).toEqual([]);
  });

  it('Masons come and go as a pair', () => {
    expect(bump({}, 'mason', 1)).toEqual({ mason: 2 });
    expect(bump({ mason: 2 }, 'mason', -1)).toEqual({});
  });

  it('offers only built roles not already in the deck', () => {
    const add = addableRoles({ goon: 1, doctor: 1 });
    expect(add.mafia).not.toContain('goon');
    expect(add.town).not.toContain('doctor');
    expect(add.town).toContain('vigilante');
    expect(setRoleCount({ goon: 2 }, 'goon', 0)).toEqual({});
  });
});
