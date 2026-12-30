import { describe, expect, it } from 'vitest';
import { Game } from './test-kit';

describe('smoke', () => {
  it('plays a round', () => {
    const g = new Game();
    expect(g.state.phase).toBe('submitting');
    g.playRound();
    expect(g.state.phase).toBe('result');
    expect(g.state.players.reduce((a, p) => a + p.score, 0)).toBe(1);
  });
});
