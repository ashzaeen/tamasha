import { playerId } from '@tamasha/core';
import { describe, expect, it } from 'vitest';
import { lateJoin, murubbiEngine } from './index';
import { Game, ids } from './test-kit';

const zed = { id: playerId('zed'), name: 'Zed' };

describe('DECISIONS #30: late join hook (spec, "Joining mid-game")', () => {
  it('the engine offers the Core late-join hook', () => {
    expect(murubbiEngine.join).toBe(lateJoin);
  });

  it('anytime: joins at the lowest score with a hand next round, and never mutates', () => {
    const g = new Game({}, 3);
    for (const id of ids(3)) g.setScore(id, 2);
    const before = g.state;
    const next = lateJoin(before, zed, g.ctx());
    expect(before.players).toHaveLength(3);
    const z = next.players.find((p) => p.id === 'zed')!;
    expect(z.score).toBe(2);
    expect(z.hand).toHaveLength(0);
    expect(murubbiEngine.view(next, { kind: 'player', playerId: zed.id }).you?.hand).toEqual([]);
  });

  it('host approval: the room asked the host already, so the player is in, not left waiting', () => {
    const g = new Game({ joinMidGame: 'host-approval' }, 3);
    const next = lateJoin(g.state, zed, g.ctx());
    expect(next.players.map((p) => p.id)).toContain('zed');
    expect(next.pendingJoins).toEqual([]);
  });

  it('lobby only: refused', () => {
    const g = new Game({ joinMidGame: 'lobby-only' }, 3);
    expect(() => lateJoin(g.state, zed, g.ctx())).toThrow(/closed/);
  });
});
