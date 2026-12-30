import { playerId } from '@tamasha/core';
import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, newGame, ROLE_CATALOG, type MafiaSettings } from '../engine';
import { act, deckByTeam, isLopsided, presetDeck, seatCard, setupProblems, startGame } from './game';

const players = (n: number) => Array.from({ length: n }, (_, i) => ({ id: playerId(`p${i + 1}`), name: `P${i + 1}` }));

describe('game bridge', () => {
  it('a seat card is that player\'s own role, read through engine.view (Done when: no hidden info)', () => {
    const state = startGame(DEFAULT_SETTINGS, players(8), 42, 0);
    state.players.forEach((p, i) => {
      const card = seatCard(state, i);
      expect(card?.role).toEqual(ROLE_CATALOG[p.role].name);
      expect(card?.roleId).toBe(p.role);
      expect(card?.teamId).toBe(ROLE_CATALOG[p.role].team);
    });
    expect(seatCard(state, 99)).toBeNull();
  });

  it('a seat card carries only role, team, its own custom face and who that card knows (hidden information)', () => {
    const state = startGame(DEFAULT_SETTINGS, players(9), 3, 0);
    const card = seatCard(state, 0)!;
    expect(Object.keys(card).sort()).toEqual(['custom', 'knows', 'role', 'roleId', 'team', 'teamId']);
    expect(card.custom).toBeNull();
  });

  it('Cupid sees the lovers, a Mason the partner, the Mafia each other; plain Town nobody (Roles: Cupid, Masons; House rules: Mafia know teammates)', () => {
    const roles = ['goon', 'goon', 'cupid', 'mason', 'mason', 'vanilla-townie', 'vanilla-townie'] as const;
    const deck = { goon: 2, cupid: 1, mason: 2, 'vanilla-townie': 2 };
    const settings: MafiaSettings = { ...DEFAULT_SETTINGS, setup: { kind: 'custom', roles: deck } };
    const state = act(newGame(settings, players(7), deck, [...roles]), { type: 'redeal' }, 5, 0);
    const seatOf = (role: string) => state.players.findIndex((p) => p.role === role);
    const cupid = seatCard(state, seatOf('cupid'))!;
    expect(cupid.knows.lovers).toHaveLength(2);
    expect(cupid.knows.lovers).toEqual((state.lovers ?? []).map((id) => state.players.find((p) => p.id === id)!.name));
    const mason = state.players.findIndex((p) => p.role === 'mason');
    expect(seatCard(state, mason)!.knows.partners).toHaveLength(1);
    const goon = seatCard(state, seatOf('goon'))!;
    expect(goon.knows.teammates).toHaveLength(1);
    const townie = seatCard(state, seatOf('vanilla-townie'))!;
    expect(townie.knows).toEqual({ teammates: [], lovers: [], partners: [], assigned: null });
    const blind = { ...state, settings: { ...state.settings, houseRules: { ...state.settings.houseRules, mafiaKnowTeammates: false } } };
    expect(seatCard(blind, seatOf('goon'))!.knows.teammates).toEqual([]);
  });

  it('redeal reshuffles through the engine (Dealing on one phone, step 4)', () => {
    const state = startGame(DEFAULT_SETTINGS, players(12), 1, 0);
    const seen = new Set<string>();
    for (let seed = 2; seed < 8; seed++) seen.add(act(state, { type: 'redeal' }, seed, 0).players.map((p) => p.role).join());
    expect(seen.size).toBeGreaterThan(1);
  });

  it('groups a preset deck by team, Mafia first (Default setups)', () => {
    const deck = presetDeck('party', 10)!;
    const groups = deckByTeam(deck);
    expect(groups.map((g) => g.team)).toEqual(['mafia', 'third-party', 'town']);
    expect(groups.flatMap((g) => g.lines).reduce((n, l) => n + l.count, 0)).toBe(10);
    expect(presetDeck('party', 4)).toBeNull();
  });

  it('every Party and Balanced preset passes the setup checks (Setup step 3)', () => {
    for (const preset of ['party', 'balanced'] as const) {
      for (let n = 5; n <= 20; n++) {
        const problems = setupProblems(presetDeck(preset, n)!, n).filter((p) => p.code !== 'not-in-stage-1');
        expect(problems, `${preset} ${n}`).toEqual([]);
      }
    }
  });

  it('warns on a lopsided deck but does not block it (Default setups)', () => {
    expect(isLopsided({ goon: 3, 'vanilla-townie': 2 })).toBe(true);
    expect(isLopsided({ goon: 1, 'vanilla-townie': 9 })).toBe(true);
    expect(isLopsided(presetDeck('party', 8)!)).toBe(false);
    const custom: MafiaSettings = { ...DEFAULT_SETTINGS, setup: { kind: 'custom', roles: { goon: 3, 'vanilla-townie': 2 } } };
    expect(() => startGame(custom, players(5), 1, 0)).not.toThrow();
  });
});
