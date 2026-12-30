// Added-later roles and load-shedding. Spec: "Table rulings": Add later; "Drama": Load-shedding events.
import { describe, expect, it } from 'vitest';
import { createRng } from '@tamasha/core';
import { BLACKOUT_CHANCE, mafiaEngine } from './index';
import { act, endDay, id, kill, night1, p, play, resolve, startVote, voteOut } from './testkit';
import type { MafiaAction, MafiaState } from './types';

const V = 'vanilla-townie' as const;
const confirm = { type: 'confirm-vote-out' as const };
const withRng = (s: MafiaState, seed: number, a: MafiaAction) => mafiaEngine.reduce(s, a, { rng: createRng(seed), now: 0 });

describe('Prince (spec, "Table rulings": survives being voted out once)', () => {
  it('stays the first time, publicly, and is voted out the second time', () => {
    let s = play(night1(['goon', 'prince', V, V, V, V, V], { rules: { nightOneKill: false } }), resolve, startVote, voteOut(2), confirm);
    expect(p(s, 2).alive).toBe(true);
    expect(p(s, 2).charges).toBe(0);
    expect(s.events.some((e) => e.kind === 'prince-survived' && e.visibility === 'public')).toBe(true);
    s = play(s, endDay, resolve, startVote, voteOut(2), confirm);
    expect(p(s, 2).alive).toBe(false);
  });

  it('is not a vote-out for a Jester or Executioner target', () => {
    const s = play(night1(['goon', 'executioner', 'prince', V, V, V, V], { rules: { nightOneKill: false } }), resolve, startVote, voteOut(3), confirm);
    expect(s.jesterWins).toEqual([]);
  });
});

describe('Tough Guy (spec, "Table rulings": dies a day after being attacked)', () => {
  it('survives the night attack, then dies when the next day ends', () => {
    let s = play(night1(['goon', 'tough-guy', V, V, V, V]), kill(2), resolve);
    expect(p(s, 2).alive).toBe(true);
    expect(s.nights[0]?.attacks[0]?.outcome).toBe('wounded');
    expect(s.doomed).toEqual([id(2)]);
    s = play(s, endDay);
    expect(p(s, 2).alive).toBe(false);
    expect(s.doomed).toEqual([]);
    expect(s.phase.kind).toBe('night');
    expect(s.events.some((e) => e.kind === 'cause-of-death' && e.causes.includes('tough-guy'))).toBe(true);
  });

  it('a protected Tough Guy is not wounded', () => {
    const s = play(night1(['goon', 'tough-guy', 'doctor', V, V, V]), act(3, 2), kill(2), resolve, endDay);
    expect(p(s, 2).alive).toBe(true);
  });

  it('can end the game when the delayed death lands', () => {
    const s = play(night1(['goon', 'tough-guy', V]), kill(2), resolve, endDay);
    expect(s.phase.kind).toBe('over');
    expect(s.outcome?.result).toBe('mafia');
  });
});

describe('Load-shedding (spec, "Drama"; house rule, off by default)', () => {
  const on = { rules: { loadShedding: true } };

  it('is refused when the house rule is off', () => {
    expect(() => play(night1(['goon', V, V, V, V]), { type: 'trigger-blackout' })).toThrow(/off/);
  });

  it('a forced blackout cuts exactly one power: the blocked one is not spent and the table only learns of the blackout', () => {
    const base = night1(['goon', 'doctor', V, V, V, V], { ...on, rules: { loadShedding: true, nightOneKill: false } });
    const s = withRng(base, 1, { type: 'trigger-blackout' });
    expect(s.choices.blackout).toBeDefined();
    const pub = mafiaEngine.view(s, { kind: 'public' });
    expect(pub.kind === 'public' && pub.events.filter((e) => e.kind === 'blackout')).toHaveLength(1);
    expect(JSON.stringify(pub)).not.toContain('doctor');
    expect(() => withRng(s, 1, { type: 'trigger-blackout' })).toThrow(/already out/);
  });

  it('the failed Doctor cannot save', () => {
    const base = night1(['godfather', 'doctor', V, V, V, V], on);
    const s = { ...base, choices: { ...base.choices, blackout: 'doctor' as const } };
    const done = play(s, act(2, 3), { type: 'mafia-kill', target: id(3) }, resolve);
    expect(p(done, 3).alive).toBe(false);
    expect(done.nights[0]?.blackout).toBe('doctor');
  });

  it('a blackout on the Mafia means no kill', () => {
    const base = night1(['godfather', V, V, V, V, V], on);
    const s = { ...base, choices: { ...base.choices, blackout: 'mafia' as const } };
    const done = play(s, { type: 'mafia-kill', target: id(3) }, resolve);
    expect(p(done, 3).alive).toBe(true);
  });

  it('a random trigger can come up empty', () => {
    const base = night1(['godfather', 'doctor', V, V, V, V], on);
    let hits = 0;
    for (let seed = 1; seed <= 60; seed += 1) if (withRng(base, seed, { type: 'trigger-blackout', random: true }).choices.blackout) hits += 1;
    expect(hits).toBeGreaterThan(0);
    expect(hits).toBeLessThan(60);
    expect(BLACKOUT_CHANCE).toBe(0.25);
  });

  it('a Silent Day is announced to everyone and ends with the day', () => {
    let s = play(night1(['goon', V, V, V, V], on), resolve, { type: 'trigger-silent-day' });
    const pub = mafiaEngine.view(s, { kind: 'public' });
    expect(pub.kind === 'public' && pub.silentDay).toBe(true);
    s = play(s, endDay);
    expect(s.silentDay).toBe(false);
  });
});
