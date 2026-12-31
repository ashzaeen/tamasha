import type { Viewer } from '@tamasha/core';
import { describe, expect, it } from 'vitest';
import { mafiaEngine } from './index';
import { isRoleId, type Stage1RoleId } from './roles';
import type { MafiaState } from './types';
import type { MafiaPlayerView, MafiaView } from './view';
import { act, endDay, id, kill, night1, play, resolve, voteOut, type GameOptions } from './testkit';

// Seats: 1 Godfather, 2 Chatterbox, 3 Framer, 4 Doctor, 5 Detective, 6 Lookout,
// 7 Vigilante, 8 Bulletproof, 9 Mayor, 10 Proxy, 11 Jester.
const ROLES: Stage1RoleId[] = ['godfather', 'chatterbox', 'framer', 'doctor', 'detective', 'lookout', 'vigilante', 'bulletproof', 'mayor', 'proxy', 'jester'];

/** A game played through several nights and days, keeping every state along the way. */
function story(opts: GameOptions = {}): MafiaState[] {
  const states: MafiaState[] = [night1(ROLES, opts)];
  const go = (...actions: Parameters<typeof play>[1][]) => {
    for (const a of actions) states.push(play(states[states.length - 1] as MafiaState, a));
  };
  go(act(2, 4), act(3, 11), act(4, 8), kill(8), act(7, 1), act(5, 11), act(6, 8), resolve);
  go({ type: 'reveal-mayor', player: id(9) }, voteOut(11), { type: 'proxy-step-in', proxy: id(10) }, endDay);
  go(act(4, 9), kill(8), act(5, 3), act(6, 9), resolve);
  go(voteOut(11), { type: 'confirm-vote-out' }, endDay);
  go({ type: 'host-eliminate', player: id(6) }, { type: 'host-revive', player: id(6) });
  return states;
}

/** Every string value anywhere in a view (object keys are not included). */
function stringValues(x: unknown, out: string[] = []): string[] {
  if (typeof x === 'string') out.push(x);
  else if (Array.isArray(x)) for (const v of x) stringValues(v, out);
  else if (x && typeof x === 'object') for (const v of Object.values(x)) stringValues(v, out);
  return out;
}

const playerView = (s: MafiaState, seat: number): MafiaPlayerView => {
  const v = mafiaEngine.view(s, { kind: 'player', playerId: id(seat) });
  if (v.kind !== 'player') throw new Error('expected a player view');
  return v;
};

describe('Views and hidden information (spec, "Done when": no phone receives another player\'s hidden information)', () => {
  const states = story();

  it('the story reaches deaths, a revealed Mayor, a Proxy and a host revival', () => {
    const last = states[states.length - 1] as MafiaState;
    expect(last.revealed).toEqual({ [id(9)]: 'mayor' });
    expect(last.players.filter((x) => !x.alive).map((x) => x.id)).toEqual([id(8), id(10), id(11)]);
  });

  it('no player view ever contains another player\'s role, unless that card was shown to everyone', () => {
    for (const s of states) {
      for (const pl of s.players) {
        const v = playerView(s, Number(pl.id.slice(1)));
        const allowed = new Set<string>([pl.role, ...Object.values(s.revealed)]);
        const leaked = stringValues(v).filter((x) => isRoleId(x) && !allowed.has(x));
        expect(leaked, `${pl.id} at ${JSON.stringify(s.phase)}`).toEqual([]);
        for (const other of v.players) {
          if (other.id !== pl.id && !s.revealed[other.id]) expect(other.revealedRole).toBeNull();
        }
      }
    }
  });

  it('the public view never contains a role that was not shown to everyone', () => {
    for (const s of states) {
      const v = mafiaEngine.view(s, { kind: 'public' });
      const allowed = new Set<string>(Object.values(s.revealed));
      expect(stringValues(v).filter((x) => isRoleId(x) && !allowed.has(x))).toEqual([]);
    }
  });

  it('player and public views carry no night choices, night log, host events or undo history', () => {
    const viewers: Viewer[] = [{ kind: 'public' }, { kind: 'player', playerId: id(1) }, { kind: 'player', playerId: id(5) }];
    for (const s of states) {
      for (const viewer of viewers) {
        const v = mafiaEngine.view(s, viewer) as unknown as Record<string, unknown>;
        for (const key of ['choices', 'nights', 'history', 'state', 'jesterWins', 'settings']) expect(v[key]).toBeUndefined();
        const events = (v.events as { visibility: string }[]) ?? [];
        expect(events.every((e) => e.visibility === 'public')).toBe(true);
      }
    }
  });

  it('a player sees their own card', () => {
    const s = states[0] as MafiaState;
    expect(playerView(s, 5).me).toMatchObject({ id: id(5), role: 'detective', alive: true });
  });

  it('a player sees only their own night results', () => {
    const s = states[states.length - 1] as MafiaState;
    expect(playerView(s, 5).me.results.map((r) => r.player)).toEqual([id(5), id(5)]);
    expect(playerView(s, 6).me.results.every((r) => r.player === id(6))).toBe(true);
    expect(playerView(s, 4).me.results).toEqual([]);
  });

  it('lastNight holds only the viewer\'s own results from the latest night (spec "Night": everyone\'s phones, results resolve automatically)', () => {
    const s = states[states.length - 1] as MafiaState;
    for (const n of [1, 2, 3, 4, 5, 6, 7]) {
      const me = playerView(s, n).me;
      expect(me.lastNight.every((r) => r.player === id(n))).toBe(true);
      // The latest night's results are the tail of all results.
      expect(me.results.slice(me.results.length - me.lastNight.length)).toEqual(me.lastNight);
    }
    const last = s.nights[s.nights.length - 1]!;
    expect(playerView(s, 5).me.lastNight.length).toBe(last.results.filter((r) => r.player === id(5)).length);
    expect(playerView(states[0] as MafiaState, 5).me.lastNight).toEqual([]);
  });

  it('Mafia know their teammates: ids only, never their roles', () => {
    const v = playerView(states[0] as MafiaState, 2);
    expect(v.me.teammates).toEqual([id(1), id(3)]);
    expect(playerView(states[0] as MafiaState, 4).me.teammates).toEqual([]);
  });

  it('Ghost Lounge: ghosts see public information by default', () => {
    const s = states[states.length - 1] as MafiaState;
    expect(playerView(s, 8).ghostCards).toBeNull();
  });

  it('Ghost Lounge: if the host allows it, dead players see all cards and living players still do not', () => {
    const s = story({ rules: { ghostsSee: 'all-cards' } }).at(-1) as MafiaState;
    expect(playerView(s, 8).ghostCards).toHaveLength(ROLES.length);
    expect(playerView(s, 5).ghostCards).toBeNull();
  });

  it('Reveal a dead player\'s card: yes shows dead cards to everyone', () => {
    const s = story({ rules: { revealDeadCard: true } }).at(-1) as MafiaState;
    const pub = mafiaEngine.view(s, { kind: 'public' });
    if (pub.kind !== 'public') throw new Error('expected public');
    expect(pub.players.find((x) => x.id === id(8))?.revealedRole).toBe('bulletproof');
    expect(pub.players.find((x) => x.id === id(1))?.revealedRole).toBeNull();
  });

  it('Winning: after the game, everyone sees the recap of all cards', () => {
    const over = play(night1(['goon', V, V, V, V]), resolve, voteOut(1), { type: 'confirm-vote-out' });
    const pub = mafiaEngine.view(over, { kind: 'public' }) as Extract<MafiaView, { kind: 'public' }>;
    expect(pub.outcome?.result).toBe('town');
    expect(pub.recap).toHaveLength(5);
    expect((mafiaEngine.view(states[0] as MafiaState, { kind: 'public' }) as typeof pub).recap).toBeNull();
  });

  it('the host sees everything, plus the night script at night', () => {
    const s = states[0] as MafiaState;
    const v = mafiaEngine.view(s, { kind: 'host' });
    if (v.kind !== 'host') throw new Error('expected host');
    expect(v.state.players.map((x) => x.role)).toEqual(ROLES);
    expect(v.script.length).toBeGreaterThan(0);
    expect((v.state as unknown as Record<string, unknown>).history).toBeUndefined();
  });

  it('the public view shows who is alive and whether voting is allowed today', () => {
    const day = play(night1(ROLES), resolve);
    const v = mafiaEngine.view(day, { kind: 'public' });
    if (v.kind !== 'public') throw new Error('expected public');
    expect(v.players.every((x) => x.alive)).toBe(true);
    expect(v.votingAllowed).toBe(true);
  });

  it('an unknown player gets no view', () => {
    expect(() => mafiaEngine.view(states[0] as MafiaState, { kind: 'player', playerId: id(99) })).toThrow();
  });
});

const V = 'vanilla-townie' as const;
