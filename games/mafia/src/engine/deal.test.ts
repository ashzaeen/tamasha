import { playerId } from '@tamasha/core';
import { describe, expect, it } from 'vitest';
import { mafiaEngine } from './index';
import { DEFAULT_SETTINGS, type MafiaSettings } from './settings';
import { expandDeck, presetFor } from './setups';
import { ctx, game, play, players } from './testkit';

const sorted = (xs: readonly string[]) => [...xs].sort();

describe('Dealing (spec, "Setup and dealing")', () => {
  it('Setup step 3: deals the Party preset for the player count by default', () => {
    const state = mafiaEngine.setup(DEFAULT_SETTINGS, players(8), ctx());
    expect(sorted(state.players.map((p) => p.role))).toEqual(sorted(expandDeck(presetFor('party', 8))));
    expect(state.phase).toEqual({ kind: 'deal' });
  });

  it('Setup step 3: deals the Balanced preset when chosen', () => {
    const settings: MafiaSettings = { ...DEFAULT_SETTINGS, setup: { kind: 'preset', preset: 'balanced' } };
    const state = mafiaEngine.setup(settings, players(10), ctx());
    expect(sorted(state.players.map((p) => p.role))).toEqual(sorted(expandDeck(presetFor('balanced', 10))));
  });

  it('deals a custom deck', () => {
    const settings: MafiaSettings = { ...DEFAULT_SETTINGS, setup: { kind: 'custom', roles: { goon: 2, mayor: 1, 'vanilla-townie': 3 } } };
    const state = mafiaEngine.setup(settings, players(6), ctx());
    expect(sorted(state.players.map((p) => p.role))).toEqual(sorted(['goon', 'goon', 'mayor', 'vanilla-townie', 'vanilla-townie', 'vanilla-townie']));
  });

  it('uses ctx.rng: the same seed deals the same cards, other seeds shuffle differently', () => {
    const deal = (seed: number) => mafiaEngine.setup(DEFAULT_SETTINGS, players(11), ctx(seed)).players.map((p) => p.role);
    expect(deal(7)).toEqual(deal(7));
    const seeds = [1, 2, 3, 4, 5].map((s) => deal(s).join());
    expect(new Set(seeds).size).toBeGreaterThan(1);
  });

  it('Setup step 2: names must be unique', () => {
    const dupes = [...players(4), { id: playerId('x'), name: ' player 1 ' }];
    expect(() => mafiaEngine.setup(DEFAULT_SETTINGS, dupes, ctx())).toThrow(/unique/);
  });

  it('Setup step 3: blocks a setup that does not fit, and says why', () => {
    const settings: MafiaSettings = { ...DEFAULT_SETTINGS, setup: { kind: 'custom', roles: { goon: 1, 'vanilla-townie': 3 } } };
    expect(() => mafiaEngine.setup(settings, players(5), ctx())).toThrow(/count-mismatch/);
    expect(() => mafiaEngine.setup({ ...DEFAULT_SETTINGS, setup: { kind: 'custom', roles: { goon: 1, wizard: 1, 'vanilla-townie': 3 } as never } }, players(5), ctx())).toThrow(/unknown-role/);
    expect(() => mafiaEngine.setup(DEFAULT_SETTINGS, players(4), ctx())).toThrow(/player-count-out-of-range/);
  });

  it('Dealing on one phone step 4: redeal reshuffles everything', () => {
    let state = mafiaEngine.setup(DEFAULT_SETTINGS, players(11), ctx(1));
    const first = state.players.map((p) => p.role).join();
    const deals = new Set([first]);
    for (let seed = 2; seed < 8; seed++) {
      state = mafiaEngine.reduce(state, { type: 'redeal' }, ctx(seed));
      expect(sorted(state.players.map((p) => p.role))).toEqual(sorted(first.split(',')));
      deals.add(state.players.map((p) => p.role).join());
    }
    expect(deals.size).toBeGreaterThan(1);
  });

  it('redeal is only possible before the game starts', () => {
    const started = play(game(['goon', 'doctor', 'detective', 'vanilla-townie', 'vanilla-townie']), { type: 'start' });
    expect(() => play(started, { type: 'redeal' })).toThrow();
  });

  it('Godfather: 1 extra life only with 10 or more players', () => {
    const nine = game(['godfather', 'goon', ...Array<'vanilla-townie'>(7).fill('vanilla-townie')]);
    const ten = game(['godfather', 'goon', ...Array<'vanilla-townie'>(8).fill('vanilla-townie')]);
    expect(nine.players[0]?.extraLives).toBe(0);
    expect(ten.players[0]?.extraLives).toBe(1);
  });

  it('Default limits are dealt with the cards: Bulletproof 1 life, Doctor 1 self-save, Vigilante 2 shots, Proxy once', () => {
    const s = game(['goon', 'bulletproof', 'doctor', 'vigilante', 'proxy']);
    expect(s.players.map((p) => [p.role, p.extraLives, p.charges])).toEqual([
      ['goon', 0, 0],
      ['bulletproof', 1, 0],
      ['doctor', 0, 1],
      ['vigilante', 0, 2],
      ['proxy', 0, 1],
    ]);
  });

  it('host-changed limits are used when dealing', () => {
    const s = game(['goon', 'bulletproof', 'vigilante', 'vanilla-townie', 'vanilla-townie'], {
      limits: { bulletproof: { lives: 2 }, vigilante: { shots: 3, loseShotsAfterNonMafiaKill: true } },
    });
    expect(s.players[1]?.extraLives).toBe(2);
    expect(s.players[2]?.charges).toBe(3);
  });
});

describe('Phases (spec, "Gameplay" and "House rules": Game starts with)', () => {
  const roles = ['goon', 'doctor', 'detective', 'vanilla-townie', 'vanilla-townie'] as const;

  it('starts with night 1 by default', () => {
    expect(play(game(roles), { type: 'start' }).phase).toEqual({ kind: 'night', night: 1 });
  });

  it('starts with day 1 when the host chooses Day', () => {
    expect(play(game(roles, { rules: { startsWith: 'day' } }), { type: 'start' }).phase).toEqual({
      kind: 'day', day: 1, step: { kind: 'discussion' },
    });
  });

  it('cannot start twice', () => {
    expect(() => play(game(roles), { type: 'start' }, { type: 'start' })).toThrow();
  });
});
