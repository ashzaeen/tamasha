import { createRng, playerId } from '@tamasha/core';
import { describe, expect, it } from 'vitest';
import { ashtesiEngine } from './engine';
import { meta } from './meta';

const ctx = { rng: createRng(1), now: 0 };
const players = Array.from({ length: meta.players.min }, (_, i) => ({ id: playerId(String(i)), name: `P${i + 1}` }));

describe('ashtesi engine', () => {
  it('sets up a game for the minimum player count', () => {
    const state = ashtesiEngine.setup({}, players, ctx);
    expect(state.players).toHaveLength(meta.players.min);
    expect(ashtesiEngine.isOver(state)).toBe(false);
  });
});
