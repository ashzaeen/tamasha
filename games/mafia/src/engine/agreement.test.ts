// Spec, "Night": Mafia kill: "Mafia members see each other's picks live and must agree. If the host or
// creator forces the night to end first, one of their picks is chosen at random."
import { describe, expect, it } from 'vitest';
import { forcedMafiaKill, mafiaAgreement, mafiaEngine, mafiaTask } from './index';
import { ctx, id, night1, play } from './testkit';
import type { MafiaAction } from './types';

const V = 'vanilla-townie' as const;
const pick = (from: number, target: number | null): MafiaAction => ({ type: 'phone-mafia-pick', from: id(from), target: target === null ? null : id(target) });
const s0 = () => night1(['godfather', 'goon', 'chatterbox', V, V, V, V]);

describe('Mafia agreement on phones (spec, "Night": Mafia kill)', () => {
  it('agreed only once every living member picked the same player (or all chose nobody)', () => {
    expect(mafiaAgreement(s0())).toEqual({ members: [id(1), id(2), id(3)], agreed: false });
    expect(mafiaAgreement(play(s0(), pick(1, 4), pick(2, 4))).agreed).toBe(false);
    expect(mafiaAgreement(play(s0(), pick(1, 4), pick(2, 4), pick(3, 5))).agreed).toBe(false);
    expect(mafiaAgreement(play(s0(), pick(1, 4), pick(2, 4), pick(3, 4))).agreed).toBe(true);
    expect(mafiaAgreement(play(s0(), pick(1, null), pick(2, null), pick(3, null))).agreed).toBe(true);
  });

  it('a member can change their pick until the team agrees', () => {
    const s = play(s0(), pick(1, 4), pick(2, 5), pick(3, 5), pick(1, 5));
    expect(mafiaAgreement(s).agreed).toBe(true);
    expect(s.choices.mafiaKill).toBe(id(5));
  });

  it("each member's own task says whether the team agrees, without naming anyone", () => {
    const s = play(s0(), pick(1, 4), pick(2, 4), pick(3, 4));
    expect(mafiaTask(s, id(2))).toMatchObject({ agreed: true, myPick: id(4) });
    expect(mafiaTask(s, id(5))).toBeNull();
  });

  it('a forced night before agreement takes one of their picks at random', () => {
    const s = play(s0(), pick(1, 4), pick(2, 5), pick(3, 6));
    const seen = new Set<string | null>();
    for (let seed = 1; seed <= 40; seed++) seen.add(forcedMafiaKill(s, ctx(seed)).choices.mafiaKill ?? null);
    expect([...seen].sort()).toEqual([id(4), id(5), id(6)]);
    // Through the engine: the forced night still resolves, killing one of the picked players.
    const after = mafiaEngine.reduce(s, { type: 'force-end-night' }, ctx(3));
    const dead = after.players.filter((p) => !p.alive).map((p) => p.id);
    expect(dead.length).toBe(1);
    expect([id(4), id(5), id(6)]).toContain(dead[0]);
  });

  it('only "nobody" picks, or no picks yet, mean no kill when forced', () => {
    const s = play(s0(), pick(1, null));
    expect(forcedMafiaKill(s, ctx(1)).choices.mafiaKill).toBeNull();
    // No picks from phones (one phone: the host records the kill): nothing changes.
    const none = s0();
    expect(forcedMafiaKill(none, ctx(1))).toBe(none);
  });

  it('an agreed pick is kept when the night is forced for someone else', () => {
    const s = play(s0(), pick(1, 4), pick(2, 4), pick(3, 4));
    expect(forcedMafiaKill(s, ctx(9))).toBe(s);
  });
});

describe('Little Girl risk follows the total time held (spec, "Little Girl on phones" 2)', () => {
  it('many short holds are as risky as one long hold', async () => {
    const { mafiaEngine: engine } = await import('./index');
    const girl = () => night1(['goon', 'little-girl', V, V, V, V]);
    const warnRate = (holds: number[]) => {
      let warned = 0;
      for (let seed = 1; seed <= 400; seed++) {
        let s = girl();
        for (const [i, sec] of holds.entries()) s = engine.reduce(s, { type: 'phone-peek', from: id(2), seconds: sec }, ctx(seed * 31 + i));
        if (s.choices.peek?.warned) warned++;
      }
      return warned / 400;
    };
    const one = warnRate([6]);
    const many = warnRate([1, 1, 1, 1, 1, 1]);
    expect(Math.abs(one - many)).toBeLessThan(0.1);
    expect(many).toBeGreaterThan(0);
  });
});
