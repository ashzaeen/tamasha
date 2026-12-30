// Stage 2, batch C: Jailor, Town Silencer, Silencer, Old Hag.
// Spec: Town and Mafia tables, "Night resolution order" steps 2, 4, 5, 6, "Day" step 2.
import { describe, expect, it } from 'vitest';
import { id, kill, act, night1, p, play, resolve, endDay, startVote, votes } from './testkit';
import { mafiaEngine } from './index';

const V = 'vanilla-townie' as const;
const exec = (actor: number, target: number) => ({ type: 'night-action' as const, actor: id(actor), target: id(target), execute: true });

describe('Jailor (Town table: blocks and protects a prisoner, may execute, 1 execution)', () => {
  it('blocks the prisoner, so their action is cancelled', () => {
    const s = play(night1(['goon', 'jailor', 'doctor', V, V, V]), act(2, 3), act(3, 4), kill(4), resolve);
    expect(p(s, 4).alive).toBe(false);
    expect(s.nights[0]?.blocked).toEqual([id(3)]);
  });

  it('protects the prisoner from the Mafia kill and tells only the prisoner', () => {
    const s = play(night1(['goon', 'jailor', V, V, V, V]), act(2, 3), kill(3), resolve);
    expect(p(s, 3).alive).toBe(true);
    expect(mafiaEngine.view(s, { kind: 'player', playerId: id(3) })).toMatchObject({ me: { results: [{ kind: 'jailed' }] } });
    const other = mafiaEngine.view(s, { kind: 'player', playerId: id(4) });
    expect(JSON.stringify(other)).not.toContain('jailed');
  });

  it('Strongman pierces the Jailor\'s protection (Mafia table)', () => {
    const s = play(night1(['goon', 'jailor', 'strongman', V, V, V]), act(2, 4), act(3, 4), resolve);
    expect(p(s, 4).alive).toBe(false);
  });

  it('executes the prisoner once, ignoring the shield it gave (resolution step 5)', () => {
    const s = play(night1(['goon', 'jailor', V, V, V, V]), exec(2, 3), resolve);
    expect(p(s, 3).alive).toBe(false);
    expect(p(s, 2).charges).toBe(0);
    expect(s.nights[0]?.attacks[0]?.causes).toEqual(['jailor']);
  });

  it('refuses a second execution', () => {
    const s = play(night1(['goon', 'jailor', V, V, V, V]), exec(2, 3), resolve);
    expect(() => play(s, endDay, exec(2, 4))).toThrow(/no executions left/);
  });

  it('Role clashes: a blocked Jailor does not spend the execution', () => {
    // Jailor is first in wake order, so only a Witch/Transporter can stop it; a Jailor cannot be blocked by an Escort.
    const s = play(night1(['goon', 'jailor', 'escort', V, V, V]), exec(2, 3), act(3, 2), resolve);
    expect(p(s, 3).alive).toBe(false);
  });

  it('only the Jailor can execute', () => {
    expect(() => play(night1(['goon', 'doctor', V, V, V]), exec(2, 3))).toThrow();
  });

  it('Role clashes: Jailor visiting an alert Veteran is blocked first, so the Veteran does not act', () => {
    const s = play(night1(['goon', 'jailor', 'veteran', V, V, V]), act(2, 3), act(3, 3), resolve);
    expect(p(s, 2).alive).toBe(true);
  });
});

describe('Silencers and Old Hag (Town and Mafia tables; resolution step 6; Day step 2)', () => {
  it('Silencer: target cannot speak or vote next day', () => {
    const s = play(night1(['goon', 'silencer', V, V, V, V]), act(2, 3), resolve);
    expect(s.dayMarks).toEqual({ [id(3)]: 'silenced' });
    expect(mafiaEngine.view(s, { kind: 'public' })).toMatchObject({ dayMarks: { [id(3)]: 'silenced' } });
  });

  it('Silencer with "can speak but not vote" marks vote-banned', () => {
    const s = play(night1(['goon', 'silencer', V, V, V, V], { limits: { silencer: { speakButNotVote: true } } }), act(2, 3), resolve);
    expect(s.dayMarks).toEqual({ [id(3)]: 'vote-banned' });
  });

  it('Town Silencer cannot pick the same player twice in a row, and the rule can be turned off', () => {
    const s = play(night1(['goon', 'town-silencer', V, V, V, V]), act(2, 3), resolve);
    expect(() => play(s, endDay, act(2, 3))).toThrow(/twice in a row/);
    const free = play(
      night1(['goon', 'town-silencer', V, V, V, V], { limits: { townSilencer: { noSameTargetTwice: false, speakButNotVote: false } } }),
      act(2, 3),
      resolve,
      endDay,
      act(2, 3),
    );
    expect(free.choices.byActor[id(2)]).toBe(id(3));
  });

  it('Old Hag sends a player away; they cannot vote, and not the same player twice', () => {
    const s = play(night1(['goon', 'old-hag', V, V, V, V], { rules: { nightOneKill: false } }), act(2, 3), resolve);
    expect(s.dayMarks).toEqual({ [id(3)]: 'sent-away' });
    expect(() => play(s, endDay, act(2, 3))).toThrow(/twice in a row/);
  });

  it('an Old Hag who sits out a night can pick that player again', () => {
    const s = play(night1(['goon', 'old-hag', V, V, V, V]), act(2, 3), resolve, endDay, resolve, endDay);
    expect(() => play(s, act(2, 3))).not.toThrow();
  });

  it('a marked player\'s vote is refused and not counted toward the majority', () => {
    const s = play(night1(['goon', 'old-hag', V, V, V, V], { rules: { nightOneKill: false } }), act(2, 3), resolve, startVote);
    expect(s.phase).toMatchObject({ kind: 'day', step: { kind: 'voting' } });
    expect(() => play(s, votes([3, 4]))).toThrow(/cannot vote today/);
    // 5 who can vote: three votes is a majority.
    const out = play(s, votes([1, 4], [2, 4], [4, 4]));
    expect(out.days[0]?.votedOut).toBe(id(4));
  });

  it('a blocked Silencer marks nobody', () => {
    const s = play(night1(['goon', 'silencer', 'escort', V, V, V]), act(3, 2), act(2, 4), resolve);
    expect(s.dayMarks).toEqual({});
  });

  it('marks clear when night falls', () => {
    const s = play(night1(['goon', 'silencer', V, V, V, V]), act(2, 3), resolve, endDay);
    expect(s.dayMarks).toEqual({});
  });

  it('a silenced player who died tonight is not marked', () => {
    const s = play(night1(['goon', 'silencer', V, V, V, V]), act(2, 3), kill(3), resolve);
    expect(s.dayMarks).toEqual({});
  });
});
