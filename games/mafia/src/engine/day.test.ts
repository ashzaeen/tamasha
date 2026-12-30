import { describe, expect, it } from 'vitest';
import type { Stage1RoleId } from './roles';
import type { MafiaState } from './types';
import { votesThatCanBeCast } from './voting';
import { endDay, game, id, night1, p, play, resolve, startVote, voteOut, votes, type GameOptions } from './testkit';

// Seats: 1 Goon, 2 Mayor, 3 Proxy, 4 Jester, 5-8 Vanilla. 8 players, 9 votes (Mayor counts 2).
const ROLES: Stage1RoleId[] = ['goon', 'mayor', 'proxy', 'jester', 'vanilla-townie', 'vanilla-townie', 'vanilla-townie', 'vanilla-townie'];

const day1 = (opts: GameOptions = {}): MafiaState => play(night1(ROLES, opts), resolve);
const voting = (opts: GameOptions = {}): MafiaState => play(day1(opts), startVote);
const step = (s: MafiaState) => (s.phase.kind === 'day' ? s.phase.step : null);

describe('Day phases (spec, "Day" and "House rules": Vote on day one)', () => {
  it('after night 1, day 1 opens with discussion and allows a vote', () => {
    expect(step(day1())).toEqual({ kind: 'discussion' });
    expect(step(voting())).toEqual({ kind: 'voting', round: 1, candidates: null });
  });

  it('day start: day one is talk only by default', () => {
    const s = play(game(ROLES, { rules: { startsWith: 'day' } }), { type: 'start' });
    expect(() => play(s, startVote)).toThrow(/talk only/);
    expect(() => play(s, voteOut(5))).toThrow(/talk only/);
    const n1 = play(s, endDay);
    expect(n1.phase).toEqual({ kind: 'night', night: 1 });
    const d2 = play(n1, resolve);
    expect(d2.phase).toMatchObject({ kind: 'day', day: 2 });
    expect(() => play(d2, startVote)).not.toThrow();
  });

  it('day start: the host can allow a vote on day one', () => {
    const s = play(game(ROLES, { rules: { startsWith: 'day', dayOneVote: 'allowed' } }), { type: 'start' }, startVote);
    expect(step(s)).toMatchObject({ kind: 'voting' });
  });

  it('a day cannot end in the middle of a vote', () => {
    expect(() => play(voting(), endDay)).toThrow(/Finish the vote/);
  });

  it('after the vote, night falls and the count goes up', () => {
    const s = play(voting(), voteOut(null), endDay);
    expect(s.phase).toEqual({ kind: 'night', night: 2 });
  });

  it('the host can end the day without a vote', () => {
    expect(play(day1(), endDay).phase).toEqual({ kind: 'night', night: 2 });
  });
});

describe('Voting (spec, "Voting" and "House rules": Votes needed)', () => {
  it('Majority: more than half of the votes that can be cast', () => {
    const s = day1();
    expect(votesThatCanBeCast(s.players, s.settings.limits, s.revealed)).toBe(8);
    const four = play(voting(), votes([5, 6], [7, 6], [8, 6], [1, 6]));
    expect(step(four)).toEqual({ kind: 'after-vote', eliminated: null, lastWords: null });
    const five = play(voting(), votes([2, 6], [5, 6], [7, 6], [8, 6], [1, 6]));
    expect(step(five)).toEqual({ kind: 'verdict', accused: id(6) });
  });

  it('DECISIONS #16: the Mayor\'s vote counts 1 before revealing', () => {
    const s = play(voting({ rules: { votesNeeded: 'most' } }), votes([2, 5], [6, 7], [8, 7]));
    expect(s.days[0]?.rounds[0]?.tally).toEqual({ [id(5)]: 1, [id(7)]: 2 });
    expect(step(s)).toEqual({ kind: 'verdict', accused: id(7) });
  });

  it('DECISIONS #16: the Mayor\'s vote counts 2 after revealing (Voting: Mayor votes count extra)', () => {
    const revealed = play(day1({ rules: { votesNeeded: 'most' } }), { type: 'reveal-mayor', player: id(2) });
    expect(votesThatCanBeCast(revealed.players, revealed.settings.limits, revealed.revealed)).toBe(9);
    const s = play(revealed, startVote, votes([2, 5], [6, 7], [8, 7]));
    expect(s.days[0]?.rounds[0]?.tally).toEqual({ [id(5)]: 2, [id(7)]: 2 });
    expect(step(s)).toMatchObject({ kind: 'voting', round: 2 });
  });

  it('DECISIONS #16: a revealed Mayor\'s 2 votes count toward Majority', () => {
    const revealed = play(day1(), { type: 'reveal-mayor', player: id(2) }, startVote);
    // 9 votes can be cast: 5 is a majority.
    const s = play(revealed, votes([2, 6], [7, 6], [8, 6], [1, 6]));
    expect(step(s)).toEqual({ kind: 'verdict', accused: id(6) });
  });

  it('Most votes: the highest count leaves', () => {
    const s = play(voting({ rules: { votesNeeded: 'most' } }), votes([5, 6], [7, 6], [8, 1]));
    expect(step(s)).toEqual({ kind: 'verdict', accused: id(6) });
  });

  it('Tied vote: revote among the tied; a second tie removes nobody', () => {
    const s = play(voting({ rules: { votesNeeded: 'most' } }), votes([5, 6], [7, 6], [8, 1], [6, 1]));
    expect(step(s)).toEqual({ kind: 'voting', round: 2, candidates: [id(1), id(6)] });
    expect(() => play(s, votes([5, 7]))).toThrow(/tied players/);
    const second = play(s, votes([5, 6], [7, 1]));
    expect(step(second)).toEqual({ kind: 'after-vote', eliminated: null, lastWords: null });
    const decided = play(s, votes([5, 6], [7, 6], [8, 1]));
    expect(step(decided)).toEqual({ kind: 'verdict', accused: id(6) });
  });

  it('Tied vote: with "nobody leaves", a tie removes nobody', () => {
    const s = play(voting({ rules: { votesNeeded: 'most', tiedVote: 'nobody' } }), votes([5, 6], [8, 1]));
    expect(step(s)).toEqual({ kind: 'after-vote', eliminated: null, lastWords: null });
  });

  it('Tied vote under Majority: the tied players get a revote, and still need a majority', () => {
    const s = play(voting(), votes([5, 6], [7, 6], [8, 1], [6, 1]));
    expect(step(s)).toMatchObject({ kind: 'voting', round: 2 });
    const short = play(s, votes([5, 6], [7, 6], [8, 6], [6, 1]));
    expect(step(short)).toMatchObject({ kind: 'after-vote', eliminated: null });
  });

  it('Voting for nobody: allowed by default, and "nobody" can win', () => {
    const s = play(voting({ rules: { votesNeeded: 'most' } }), votes([5, null], [6, null], [7, 1]));
    expect(step(s)).toEqual({ kind: 'after-vote', eliminated: null, lastWords: null });
    expect(s.days[0]?.rounds[0]).toMatchObject({ outcome: { kind: 'nobody' } });
  });

  it('Voting for nobody: can be turned off', () => {
    expect(() => play(voting({ rules: { voteForNobody: false } }), votes([5, null]))).toThrow(/nobody/);
  });

  it('only living players vote, once each, for living players', () => {
    const s = play(night1(ROLES), { type: 'mafia-kill', target: id(8) }, resolve, startVote);
    expect(() => play(s, votes([8, 1]))).toThrow(/not alive/);
    expect(() => play(s, votes([5, 8]))).toThrow(/not alive/);
    expect(() => play(s, votes([5, 1], [5, 6]))).toThrow(/twice/);
  });

  it('no votes at all removes nobody', () => {
    expect(step(play(voting(), votes()))).toMatchObject({ kind: 'after-vote', eliminated: null });
  });

  it('Screen flows, Vote: the host can tap who is out without entering votes', () => {
    expect(step(play(day1(), voteOut(6)))).toEqual({ kind: 'verdict', accused: id(6) });
    expect(step(play(day1(), voteOut(null)))).toMatchObject({ kind: 'after-vote', eliminated: null });
  });
});

describe('Voted out (spec, "Day" step 5, "House rules": Last words and Reveal a dead player\'s card)', () => {
  it('the voted-out player leaves once the host confirms', () => {
    const s = play(day1(), voteOut(6), { type: 'confirm-vote-out' });
    expect(p(s, 6).alive).toBe(false);
    expect(s.days[0]).toMatchObject({ votedOut: id(6), eliminated: id(6), proxy: null });
  });

  it('Last words: on by default for the voted-out player', () => {
    const s = play(day1(), voteOut(6), { type: 'confirm-vote-out' });
    expect(step(s)).toEqual({ kind: 'after-vote', eliminated: id(6), lastWords: id(6) });
  });

  it('Last words: off', () => {
    const s = play(day1({ rules: { lastWords: false } }), voteOut(6), { type: 'confirm-vote-out' });
    expect(step(s)).toEqual({ kind: 'after-vote', eliminated: id(6), lastWords: null });
  });

  it('Reveal a dead player\'s card: no by default', () => {
    const s = play(day1(), voteOut(6), { type: 'confirm-vote-out' });
    expect(s.revealed[id(6)]).toBeUndefined();
    expect(s.events.find((e) => e.kind === 'death')).toMatchObject({ player: id(6), revealedRole: null });
  });

  it('Reveal a dead player\'s card: yes reveals voted-out and night-killed cards', () => {
    const s = play(night1(ROLES, { rules: { revealDeadCard: true } }), { type: 'mafia-kill', target: id(5) }, resolve, voteOut(6), { type: 'confirm-vote-out' });
    expect(s.revealed).toMatchObject({ [id(5)]: 'vanilla-townie', [id(6)]: 'vanilla-townie' });
  });

  it('Winning, Jester: voted out wins and the game continues', () => {
    const s = play(day1(), voteOut(4), { type: 'confirm-vote-out' });
    expect(s.jesterWins).toEqual([id(4)]);
    expect(s.phase.kind).toBe('day');
    expect(s.events.some((e) => e.kind === 'jester-win' && e.visibility === 'host')).toBe(true);
  });

  it('Winning, Jester: does not win if killed at night', () => {
    const s = play(night1(ROLES), { type: 'mafia-kill', target: id(4) }, resolve);
    expect(p(s, 4).alive).toBe(false);
    expect(s.jesterWins).toEqual([]);
  });
});

describe('Proxy (spec, Town table: dies in place of a voted-out player, once; "Table rulings": Proxy)', () => {
  it('the Proxy steps in: the Proxy dies, the voted-out player stays, and it is announced openly', () => {
    const s = play(day1(), voteOut(6), { type: 'proxy-step-in', proxy: id(3) });
    expect(p(s, 3).alive).toBe(false);
    expect(p(s, 6).alive).toBe(true);
    expect(p(s, 3).charges).toBe(0);
    expect(s.events).toContainEqual({ kind: 'proxy-stepped-in', visibility: 'public', proxy: id(3), accused: id(6) });
    expect(s.days[0]).toMatchObject({ votedOut: id(6), proxy: id(3), eliminated: id(3) });
    expect(step(s)).toEqual({ kind: 'after-vote', eliminated: id(3), lastWords: id(3) });
  });

  it('DECISIONS #19: the Proxy\'s card stays hidden under the default "Reveal a dead player\'s card: no"', () => {
    const s = play(day1(), voteOut(6), { type: 'proxy-step-in', proxy: id(3) });
    expect(s.revealed[id(3)]).toBeUndefined();
    expect(s.events.find((e) => e.kind === 'death')).toMatchObject({ player: id(3), revealedRole: null });
  });

  it('DECISIONS #19: the Proxy\'s card is shown when the house rule reveals dead cards', () => {
    const s = play(day1({ rules: { revealDeadCard: true } }), voteOut(6), { type: 'proxy-step-in', proxy: id(3) });
    expect(s.revealed[id(3)]).toBe('proxy');
  });

  it('DECISIONS #19: the Proxy gets last words only if the house rule is on', () => {
    const s = play(day1({ rules: { lastWords: false } }), voteOut(6), { type: 'proxy-step-in', proxy: id(3) });
    expect(step(s)).toEqual({ kind: 'after-vote', eliminated: id(3), lastWords: null });
  });

  it('the Proxy cannot step in for themselves', () => {
    expect(() => play(day1(), voteOut(3), { type: 'proxy-step-in', proxy: id(3) })).toThrow(/cannot step in/);
  });

  it('only the Proxy can step in', () => {
    expect(() => play(day1(), voteOut(6), { type: 'proxy-step-in', proxy: id(5) })).toThrow(/cannot step in/);
  });

  it('once: a host-given second use still needs the Proxy alive', () => {
    const s = play(day1({ limits: { proxy: { uses: 2 } } }), voteOut(6), { type: 'proxy-step-in', proxy: id(3) }, endDay, resolve);
    expect(() => play(s, voteOut(7), { type: 'proxy-step-in', proxy: id(3) })).toThrow(/not alive/);
  });

  it('every vote-out waits for the verdict, so the table cannot tell whether a Proxy is alive', () => {
    const noProxy: Stage1RoleId[] = ['goon', 'vanilla-townie', 'vanilla-townie', 'vanilla-townie', 'vanilla-townie', 'vanilla-townie'];
    const s = play(night1(noProxy), resolve, voteOut(4));
    expect(step(s)).toEqual({ kind: 'verdict', accused: id(4) });
  });
});

describe('Mayor (spec, Town table: can reveal as Mayor)', () => {
  it('revealing makes the card public', () => {
    const s = play(day1(), { type: 'reveal-mayor', player: id(2) });
    expect(s.revealed[id(2)]).toBe('mayor');
    expect(s.events).toContainEqual({ kind: 'mayor-revealed', visibility: 'public', player: id(2) });
  });

  it('only the Mayor can reveal as Mayor', () => {
    expect(() => play(day1(), { type: 'reveal-mayor', player: id(5) })).toThrow(/not the Mayor/);
  });
});
