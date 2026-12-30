import { createRng, playerId } from '@tamasha/core';
import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, mafiaEngine } from './index';

describe('Human host on everyone\'s phones (spec: Modes, "A human host sees every card and does not play")', () => {
  it('the host\'s room seat is not dealt a card', () => {
    const players = Array.from({ length: 6 }, (_, i) => ({ id: playerId(`p${i}`), name: `P${i}` }));
    const s = mafiaEngine.setup({ ...DEFAULT_SETTINGS, hostId: playerId('p0') }, players, { rng: createRng(1), now: 0 });
    expect(s.players.map((p) => p.id)).toEqual(players.slice(1).map((p) => p.id));
    const all = mafiaEngine.setup(DEFAULT_SETTINGS, players.slice(1), { rng: createRng(1), now: 0 });
    expect(all.players).toHaveLength(5);
  });
});
