import { createRng, playerId } from '@tamasha/core';
import { describe, expect, it } from 'vitest';
import { makeSettings, murubbiEngine } from '../engine';
import { roster } from '../engine/test-kit';
import { authorizeFor, canReveal, carryAvatars, nextGameSettings, tickDue } from './own-phones';

const host = playerId('host');
const ana = playerId('ana');
const auth = authorizeFor(() => host);

describe('own phones: who may send what (spec, "Play modes and round flow")', () => {
  it('a joined phone acts only as itself', () => {
    expect(auth({ type: 'submit', playerId: ana, plays: [] }, ana)).toBe(true);
    expect(auth({ type: 'submit', playerId: host, plays: [] }, ana)).toBe(false);
    expect(auth({ type: 'nalish', playerId: ana, accused: host }, ana)).toBe(true);
    expect(auth({ type: 'revealNext', by: ana }, ana)).toBe(true);
    expect(auth({ type: 'revealNext' }, ana)).toBe(false);
  });

  it('a joined phone picks its own avatar, never someone else\'s (spec, "Screen flow (own phones)", Lobby)', () => {
    expect(auth({ type: 'setAvatar', playerId: ana, avatar: 'cha' }, ana)).toBe(true);
    expect(auth({ type: 'setAvatar', playerId: host, avatar: 'cha' }, ana)).toBe(false);
  });

  it('only the host phone sends game master controls, ticks and presence', () => {
    for (const a of [{ type: 'pause' }, { type: 'endGame' }, { type: 'tick' }, { type: 'adjustScore', playerId: ana, delta: 5 }, { type: 'disconnect', playerId: ana }]) {
      expect(auth(a, ana)).toBe(false);
      expect(auth(a, host)).toBe(true);
    }
  });

  it('refuses junk', () => {
    expect(auth(null, ana)).toBe(false);
    expect(auth('submit', ana)).toBe(false);
  });

  it('ticks only when a deadline has passed and the game is not paused', () => {
    const v = { paused: null, deadline: 1000 } as never;
    expect(tickDue(v, 999)).toBe(false);
    expect(tickDue(v, 1000)).toBe(true);
    expect(tickDue({ paused: 'host', deadline: 1000 } as never, 2000)).toBe(false);
    expect(tickDue(undefined, 2000)).toBe(false);
  });
});

describe('heckle keys (spec, "Screen flow (own phones)", Waiting)', () => {
  it('show only for players with nothing left to do, matching the engine', async () => {
    const { Game } = await import('../engine/test-kit');
    const { canHeckle } = await import('./own-phones');
    const g = new Game({ mode: 'own-phones' });
    const [a] = g.answerers;
    expect(canHeckle(g.view(g.murubbi), g.murubbi)).toBe(true);
    expect(canHeckle(g.view(a), a)).toBe(false);
    g.submitAll();
    expect(canHeckle(g.view(g.murubbi), g.murubbi)).toBe(false);
    expect(canHeckle(g.view(a), a)).toBe(true);
    g.do({ type: 'heckle', playerId: a, heckle: 0 });
  });
});

describe('own phones: play again in the same room', () => {
  const people = roster(4);
  const fresh = (deck: 'bn' | 'en') => {
    const rng = createRng(7);
    return murubbiEngine.setup(makeSettings({ deckLanguage: deck, mode: 'own-phones' }), people, { rng, now: 1000 });
  };

  it('keeps the settings, applies changes saved for the next round, and asks only the deck language again (spec, "Settings": chosen before every game)', () => {
    const prev = { ...fresh('bn'), pendingSettings: { judging: 'group-vote' as const } };
    const next = nextGameSettings(prev, makeSettings(), 'en');
    expect(next.deckLanguage).toBe('en');
    expect(next.judging).toBe('group-vote');
    expect(next.mode).toBe('own-phones');
    expect(nextGameSettings(null, makeSettings({ mode: 'own-phones' }), 'bn')).toMatchObject({ deckLanguage: 'bn', mode: 'own-phones' });
  });

  it('puts each player\'s avatar back after the restart (avatars are cosmetic and public)', () => {
    const prev = murubbiEngine.reduce(fresh('bn'), { type: 'setAvatar', playerId: people[1]!.id, avatar: 'cha' }, { rng: createRng(1), now: 2000 });
    const next = fresh('en');
    const acts = carryAvatars(prev, next);
    expect(acts).toEqual([{ type: 'setAvatar', playerId: people[1]!.id, avatar: 'cha' }]);
    const after = acts.reduce((s, a) => murubbiEngine.reduce(s, a, { rng: createRng(2), now: 3000 }), next);
    expect(carryAvatars(prev, after)).toEqual([]);
    expect(carryAvatars(null, next)).toEqual([]);
  });
});

// Spec, "Each round" step 4 and "Settings and defaults" (Judging: group vote).
describe('own phones: who gets the key to show the next answer', () => {
  const ctx = () => ({ rng: createRng(5), now: 1_000 });
  const toReveal = (judging: 'murubbi' | 'group-vote') => {
    let s = murubbiEngine.setup(makeSettings({ deckLanguage: 'en', mode: 'own-phones', judging }), roster(4), ctx());
    for (const p of s.players) {
      if (p.id === s.round?.murubbiId) continue;
      s = murubbiEngine.reduce(s, { type: 'submit', playerId: p.id, plays: Array.from({ length: s.round!.prompt.blanks }, (_, i) => ({ card: p.hand[i]!.id })) }, ctx());
    }
    expect(s.phase).toBe('reveal');
    return s;
  };

  it('only the Murubbi, when there is one', () => {
    const s = toReveal('murubbi');
    for (const p of s.players) {
      expect(canReveal(murubbiEngine.view(s, { kind: 'player', playerId: p.id }), p.id)).toBe(p.id === s.round?.murubbiId);
    }
  });

  it('anyone playing with a group vote, and the engine accepts it, so the game never stalls', () => {
    const s = toReveal('group-vote');
    const [a] = s.players;
    expect(s.players.every((p) => canReveal(murubbiEngine.view(s, { kind: 'player', playerId: p.id }), p.id))).toBe(true);
    const next = murubbiEngine.reduce(s, { type: 'revealNext', by: a!.id }, ctx());
    expect(next.round?.revealed).toBe(1);
  });
});
