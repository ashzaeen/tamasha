import { playerId } from '@tamasha/core';
import { describe, expect, it } from 'vitest';
import { authorizeFor, tickDue } from './own-phones';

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
