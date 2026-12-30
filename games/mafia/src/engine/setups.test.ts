import { describe, expect, it } from 'vitest';
import { ROLE_CATALOG, type RoleId } from './roles';
import { DEFAULT_HOUSE_RULES, DEFAULT_SETTINGS, assertValidHouseRules } from './settings';
import { deckSize, expandDeck, presetFor, validateSetup, type PresetId, type RoleCounts } from './setups';

const COUNTS = Array.from({ length: 16 }, (_, i) => i + 5);
const team = (deck: RoleCounts, t: 'town' | 'mafia' | 'third-party') =>
  expandDeck(deck).filter((r) => ROLE_CATALOG[r].team === t).sort();

describe('Default setups (spec, "Default setups")', () => {
  it.each(['party', 'balanced'] as PresetId[])('%s: every row from 5 to 20 deals exactly one card per player', (preset) => {
    for (const n of COUNTS) expect(deckSize(presetFor(preset, n)), `${preset} ${n}`).toBe(n);
  });

  it('presetFor throws outside 5 to 20 players', () => {
    expect(() => presetFor('party', 4)).toThrow();
    expect(() => presetFor('balanced', 21)).toThrow();
  });

  it('Party 5: Chatterbox; Detective, Doctor, Lookout, Proxy', () => {
    expect(presetFor('party', 5)).toEqual({ chatterbox: 1, detective: 1, doctor: 1, lookout: 1, proxy: 1 });
  });

  it('Party 8 to 11 build up as the spec rows say', () => {
    expect(team(presetFor('party', 8), 'town')).toEqual(['bulletproof', 'detective', 'doctor', 'lookout', 'mayor', 'proxy']);
    expect(team(presetFor('party', 9), 'mafia')).toEqual(['chatterbox', 'framer', 'godfather']);
    expect(team(presetFor('party', 10), 'third-party')).toEqual(['jester']);
    expect(team(presetFor('party', 10), 'town')).toEqual(team(presetFor('party', 8), 'town'));
    expect(team(presetFor('party', 11), 'town')).toContain('vigilante');
  });

  it('Party 16: the Mason pair counts as two players and replaces the Lookout', () => {
    const deck = presetFor('party', 16);
    expect(deck.mason).toBe(2);
    expect(deck.lookout).toBeUndefined();
  });

  it('Party 19 and 20 add the Executioner, and 20 the Tracker', () => {
    expect(team(presetFor('party', 19), 'third-party')).toEqual(['executioner', 'jester']);
    expect(presetFor('party', 20).tracker).toBe(1);
  });

  it('Party: no Vanilla Townie; every player gets a power', () => {
    for (const n of COUNTS) expect(presetFor('party', n)['vanilla-townie']).toBeUndefined();
  });

  it('Balanced 5: Goon; Detective, Doctor; 2 Vanilla', () => {
    expect(presetFor('balanced', 5)).toEqual({ goon: 1, detective: 1, doctor: 1, 'vanilla-townie': 2 });
  });

  it('Balanced 7 and 8 have 2 Goons', () => {
    expect(presetFor('balanced', 7).goon).toBe(2);
    expect(presetFor('balanced', 8).goon).toBe(2);
  });

  it('Balanced 19 is kept as written ("Same as 17, plus Bodyguard"): row 18 power roles with 4 Vanilla', () => {
    const b18 = presetFor('balanced', 18);
    const b19 = presetFor('balanced', 19);
    const { 'vanilla-townie': v18, ...rest18 } = b18;
    const { 'vanilla-townie': v19, ...rest19 } = b19;
    expect(rest19).toEqual(rest18);
    expect([v18, v19]).toEqual([3, 4]);
  });

  it('Balanced 20: same as 18 plus Veteran, 4 Vanilla', () => {
    const b20 = presetFor('balanced', 20);
    expect(b20.veteran).toBe(1);
    expect(b20.bodyguard).toBe(1);
    expect(b20['vanilla-townie']).toBe(4);
  });

  it('Build order: the Party setup works in stage 1 up to 11 players', () => {
    for (const n of COUNTS.filter((c) => c <= 11)) {
      expect(validateSetup(presetFor('party', n), n), `party ${n}`).toEqual({ ok: true, problems: [] });
    }
  });

  it('Party 12 needs the Escort, which stage 1 reports instead of substituting', () => {
    const result = validateSetup(presetFor('party', 12), 12);
    expect(result.ok).toBe(false);
    expect(result.problems).toEqual([{ code: 'not-in-stage-1', roles: ['escort'] }]);
  });

  it('Balanced: playable in stage 1 at 5-8 and 10-12; 9 and 13+ name the missing roles', () => {
    const playable = COUNTS.filter((n) => validateSetup(presetFor('balanced', n), n).ok);
    expect(playable).toEqual([5, 6, 7, 8, 10, 11, 12]);
    expect(validateSetup(presetFor('balanced', 9), 9).problems).toEqual([{ code: 'not-in-stage-1', roles: ['tracker'] }]);
    const p13 = validateSetup(presetFor('balanced', 13), 13).problems[0];
    expect(p13?.code).toBe('not-in-stage-1');
    if (p13?.code === 'not-in-stage-1') expect([...p13.roles].sort()).toEqual(['mason', 'serial-killer']);
  });
});

describe('Setup checks (spec, "Setup and dealing" step 3 and "Setup library": Checks)', () => {
  const ok: RoleCounts = { goon: 1, doctor: 1, detective: 1, 'vanilla-townie': 2 };

  it('accepts a deck that equals the player count with Mafia and Town', () => {
    expect(validateSetup(ok, 5)).toEqual({ ok: true, problems: [] });
  });

  it('must equal the player count', () => {
    expect(validateSetup(ok, 6).problems).toEqual([{ code: 'count-mismatch', cards: 5, playerCount: 6 }]);
  });

  it('must include at least one Mafia member', () => {
    expect(validateSetup({ doctor: 1, 'vanilla-townie': 3, jester: 1 }, 5).problems).toEqual([{ code: 'no-mafia' }]);
  });

  it('must include at least one Town member', () => {
    expect(validateSetup({ goon: 4, jester: 1 }, 5).problems).toEqual([{ code: 'no-town' }]);
  });

  it('roles must exist in stage 1', () => {
    expect(validateSetup({ goon: 1, escort: 1, 'vanilla-townie': 3 }, 5).problems).toEqual([
      { code: 'not-in-stage-1', roles: ['escort'] },
    ]);
  });

  it('reports unknown roles and bad counts', () => {
    const r = validateSetup({ goon: 1, wizard: 1, doctor: 1.5, 'vanilla-townie': 3 }, 5);
    expect(r.problems.map((x) => x.code).sort()).toEqual(['bad-count', 'unknown-role']);
  });

  it('player count must be 5 to 20 (spec, intro)', () => {
    expect(validateSetup({ goon: 1, 'vanilla-townie': 3 }, 4).problems[0]).toEqual({
      code: 'player-count-out-of-range', playerCount: 4, min: 5, max: 20,
    });
  });

  it('reports every failed rule at once', () => {
    const r = validateSetup({ escort: 2 } as Partial<Record<RoleId, number>>, 5);
    expect(r.problems.map((x) => x.code)).toEqual(['count-mismatch', 'not-in-stage-1', 'no-mafia']);
  });
});

describe('House rules (spec, "House rules")', () => {
  it('defaults match the spec table', () => {
    expect(DEFAULT_HOUSE_RULES).toEqual({
      startsWith: 'night',
      dayOneVote: 'talk-only',
      nightOneKill: true,
      votesNeeded: 'majority',
      majorityEndsDayEarly: false,
      tiedVote: 'revote',
      voteChanging: 'until-timer-ends',
      voteForNobody: true,
      lastWords: true,
      revealDeadCard: false,
      mafiaKnowTeammates: true,
      wills: true,
      discussionMinutes: 3,
      loadShedding: false,
      ghostsSee: 'public',
      masonChat: false,
      mafiaFullChat: false,
    });
  });

  it('Party is the default setup', () => {
    expect(DEFAULT_SETTINGS.setup).toEqual({ kind: 'preset', preset: 'party' });
  });

  it('Discussion timer: 1 to 10 minutes', () => {
    expect(() => assertValidHouseRules({ ...DEFAULT_HOUSE_RULES, discussionMinutes: 0 })).toThrow();
    expect(() => assertValidHouseRules({ ...DEFAULT_HOUSE_RULES, discussionMinutes: 11 })).toThrow();
    expect(() => assertValidHouseRules({ ...DEFAULT_HOUSE_RULES, discussionMinutes: 10 })).not.toThrow();
  });
});
