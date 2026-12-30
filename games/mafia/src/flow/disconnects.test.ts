import { playerId } from '@tamasha/core';
import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, pendingActors, type MafiaState } from '../engine';
import { pausedFor, SKIP_AFTER_MS, skipActions, trackAway, waitingOn } from './disconnects';
import { act, startGame } from './game';

const players = Array.from({ length: 7 }, (_, i) => ({ id: playerId(`p${i + 1}`), name: `P${i + 1}` }));
const dealt = () => startGame({ ...DEFAULT_SETTINGS, houseRules: { ...DEFAULT_SETTINGS.houseRules, startsWith: 'night' } }, players, 11, 0);
const night = () => act(dealt(), { type: 'start' }, 1, 0);
const run = (state: MafiaState, id: (typeof players)[number]['id']) => skipActions(state, id).reduce((s, a) => act(s, a, 1, 0), state);

describe("Everyone's phones: Disconnects (spec: the game pauses for the player, with a skip button after a short wait)", () => {
  it('remembers when each player went away and forgets them when they come back', () => {
    const a = trackAway({}, [players[0]!.id], 1000);
    const b = trackAway(a, [players[0]!.id, players[1]!.id], 5000);
    expect(b).toEqual({ p1: 1000, p2: 5000 });
    expect(trackAway(b, [players[1]!.id], 9000)).toEqual({ p2: 5000 });
  });

  it('pauses only for away players the game is waiting on; skip shows after the wait', () => {
    const state = night();
    const waiting = waitingOn(state);
    expect(waiting.length).toBeGreaterThan(0);
    const notWaiting = players.find((p) => !waiting.includes(p.id))!;
    const since = trackAway({}, [waiting[0]!, notWaiting.id], 0);
    const early = pausedFor(state, since, 10_000);
    expect(early).toEqual([{ id: waiting[0], canSkip: false, skipIn: SKIP_AFTER_MS - 10_000 }]);
    expect(pausedFor(state, since, SKIP_AFTER_MS)).toEqual([{ id: waiting[0], canSkip: true, skipIn: 0 }]);
  });

  it('skipping every waiting player at night clears the wait, and the night resolves', () => {
    let state = night();
    for (const id of pendingActors(state)) state = run(state, id);
    expect(pendingActors(state)).toEqual([]);
    expect(() => act(state, { type: 'resolve-night' }, 1, 0)).not.toThrow();
  });

  it("a skip sends what the player's own phone sends for nobody, so the table cannot tell (hidden information)", () => {
    const state = night();
    for (const id of pendingActors(state)) {
      for (const a of skipActions(state, id)) {
        expect('from' in a && a.from).toBe(id);
        expect('target' in a && a.target).toBeNull();
      }
    }
  });

  it('during the deal, skip taps Ready for the away player (Dealing on everyone\'s phones 4)', () => {
    const state = dealt();
    expect(waitingOn(state)).toHaveLength(players.length);
    const after = run(state, players[2]!.id);
    expect(waitingOn(after)).not.toContain(players[2]!.id);
    expect(skipActions(after, players[2]!.id)).toEqual([]);
  });

  it('nothing to skip by day', () => {
    let state = night();
    for (const id of pendingActors(state)) state = run(state, id);
    state = act(state, { type: 'resolve-night' }, 1, 0);
    if (state.phase.kind === 'day') {
      expect(waitingOn(state)).toEqual([]);
      expect(skipActions(state, players[0]!.id)).toEqual([]);
    }
  });
});

describe('app narrator: the creator plays, so the pause list hides who has a power', () => {
  it('at night every away living player is listed, power or not', () => {
    const s = night();
    const everyone = trackAway({}, players.map((p) => p.id), 0);
    expect(pausedFor(s, everyone, 0, true).map((p) => p.id)).toEqual(s.players.filter((p) => p.alive).map((p) => p.id));
    expect(pausedFor(s, everyone, 0).length).toBeLessThan(players.length);
  });
});
