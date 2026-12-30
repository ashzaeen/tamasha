// DECISIONS #30 and spec, "Leavers and latecomers": newcomers join as ghosts until the next game.
import { describe, expect, it } from 'vitest';
import { mafiaEngine } from './index';
import { ctx, id, night1 } from './testkit';

const V = 'vanilla-townie' as const;
const newcomer = { id: 'late-1' as ReturnType<typeof id>, name: 'Latecomer' };

describe('Late join (DECISIONS #30)', () => {
  const s = night1(['goon', 'doctor', 'detective', V, V, V]);

  it('adds the newcomer as a dead ghost who changes nobody else', () => {
    const next = mafiaEngine.join!(s, newcomer, ctx());
    const ghost = next.players.at(-1)!;
    expect(ghost.alive).toBe(false);
    expect(next.players.slice(0, -1)).toEqual(s.players);
    expect(mafiaEngine.isOver(next)).toBe(false);
  });

  it('the ghost is in the Ghost Lounge view, with no role secrets of others', () => {
    const next = mafiaEngine.join!(s, newcomer, ctx());
    const v = mafiaEngine.view(next, { kind: 'player', playerId: newcomer.id });
    expect(JSON.stringify(v)).not.toContain('"goon"');
  });

  it('refuses duplicate names; the same player joining twice is a no-op', () => {
    expect(() => mafiaEngine.join!(s, { id: 'x' as typeof newcomer.id, name: s.players[0]!.name }, ctx())).toThrow(/unique/);
    const once = mafiaEngine.join!(s, newcomer, ctx());
    expect(mafiaEngine.join!(once, newcomer, ctx())).toBe(once);
  });
});
