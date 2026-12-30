import { describe, expect, it } from 'vitest';
import { Game } from './test-kit';

const group = { judging: 'group-vote' as const };

describe('Judging, scoring and winning: group vote', () => {
  it('Group vote: everyone answers and there is no Murubbi', () => {
    const g = new Game(group, 4);
    expect(g.round.murubbiId).toBeNull();
    expect(g.round.participants).toHaveLength(4);
    g.submitAll();
    expect(g.state.phase).toBe('reveal');
    g.revealAll();
    expect(g.state.phase).toBe('vote');
  });

  it('Group vote: not for your own card', () => {
    const g = new Game(group, 4);
    const [a, b] = g.answerers;
    g.submitAll().revealAll();
    expect(() => g.do({ type: 'vote', playerId: a, answerId: g.answerOf(a) })).toThrow(/own card/);
    g.do({ type: 'vote', playerId: a, answerId: g.answerOf(b) });
  });

  it('Group vote: the most votes scores 1 point', () => {
    const g = new Game(group, 4);
    const [a, b, c, d] = g.answerers;
    g.submitAll().revealAll();
    for (const v of [a, c, d]) g.do({ type: 'vote', playerId: v, answerId: g.answerOf(b) });
    expect(g.state.phase).toBe('vote');
    g.do({ type: 'vote', playerId: b, answerId: g.answerOf(a) });
    expect(g.state.phase).toBe('nalish');
    expect(g.view(a).voted).toEqual([]);
    g.closeNalish();
    expect([a, b, c, d].map((p) => g.score(p))).toEqual([0, 1, 0, 0]);
    expect(g.view('public').answers.find((x) => x.writer === b)?.votes).toBe(3);
  });

  it('Group vote: ties all score', () => {
    const g = new Game(group, 4);
    const [a, b, c, d] = g.answerers;
    g.submitAll().revealAll();
    g.do({ type: 'vote', playerId: a, answerId: g.answerOf(b) });
    g.do({ type: 'vote', playerId: b, answerId: g.answerOf(a) });
    g.do({ type: 'vote', playerId: c, answerId: g.answerOf(b) });
    g.do({ type: 'vote', playerId: d, answerId: g.answerOf(a) });
    g.closeNalish();
    expect([a, b, c, d].map((p) => g.score(p))).toEqual([1, 1, 0, 0]);
  });

  it('Group vote: a vote can be changed, and who has voted is shown but not for whom', () => {
    const g = new Game(group, 4);
    const [a, b, c] = g.answerers;
    g.submitAll().revealAll();
    g.do({ type: 'vote', playerId: a, answerId: g.answerOf(b) });
    g.do({ type: 'vote', playerId: a, answerId: g.answerOf(c) });
    expect(g.view('public').voted).toEqual([a]);
    expect(JSON.stringify(g.view('public'))).not.toContain('votes');
    expect(g.round.votes[a]).toBe(g.answerOf(c));
  });

  it('Group vote: the host can close voting early, and with no votes nobody scores', () => {
    const g = new Game(group, 4);
    g.submitAll().revealAll();
    g.do({ type: 'closeVoting' });
    expect(g.state.phase).toBe('result');
    expect(g.state.players.every((p) => p.score === 0)).toBe(true);
  });

  it('Group vote: there is no Murubbi rotation', () => {
    const g = new Game({ ...group, gameEnd: { kind: 'endless' } }, 4);
    g.submitAll().revealAll();
    g.do({ type: 'closeVoting' });
    g.nextRound();
    expect(g.round.murubbiId).toBeNull();
    expect(g.round.participants).toHaveLength(4);
  });

  it('Group vote: Nalish still works, and a tie lets the caller name any winner', () => {
    const g = new Game(group, 5);
    const [a, b, c, d, e] = g.answerers;
    g.submitAll().revealAll();
    g.do({ type: 'vote', playerId: a, answerId: g.answerOf(b) });
    g.do({ type: 'vote', playerId: b, answerId: g.answerOf(a) });
    g.do({ type: 'vote', playerId: c, answerId: g.answerOf(b) });
    g.do({ type: 'vote', playerId: d, answerId: g.answerOf(a) });
    g.do({ type: 'vote', playerId: e, answerId: g.answerOf(c) });
    expect(g.state.phase).toBe('nalish');
    expect(() => g.do({ type: 'nalish', playerId: a, accused: b })).toThrow(/cannot call/);
    g.do({ type: 'nalish', playerId: c, accused: b });
    expect([a, b, c].map((p) => g.score(p))).toEqual([1, 0, 1]);
  });

  it('Group vote: with fewer than two answers there is nothing to vote on', () => {
    const g = new Game({ ...group, missedTimer: 'skip' }, 3);
    g.submitFor(g.answerers[0]);
    g.advance(46_000);
    g.revealAll();
    expect(g.state.phase).toBe('result');
  });

  it('Group vote: a player who left cannot vote and the vote closes without them', () => {
    const g = new Game(group, 4);
    const [a, b, c, d] = g.answerers;
    g.submitAll().revealAll();
    g.do({ type: 'vote', playerId: a, answerId: g.answerOf(b) });
    g.do({ type: 'vote', playerId: b, answerId: g.answerOf(a) });
    g.do({ type: 'vote', playerId: c, answerId: g.answerOf(a) });
    g.do({ type: 'disconnect', playerId: d });
    expect(g.state.phase).toBe('nalish');
    g.closeNalish();
    expect(g.score(a)).toBe(1);
  });
});

describe('Judging: rotating Murubbi', () => {
  it('Judging: the winning answer scores 1 point', () => {
    const g = new Game({}, 4);
    const w = g.answerers[2];
    g.playRound(w);
    expect(g.state.players.map((p) => p.score).sort()).toEqual([0, 0, 0, 1]);
    expect(g.score(w)).toBe(1);
  });

  it('Judging and winning: the first to 5 points wins by default', () => {
    const g = new Game({}, 4, 2);
    const star = g.answerers[0];
    for (let i = 0; i < 5 && !g.state.result; i++) {
      while (!g.answerers.includes(star)) g.playRound().nextRound();
      g.playRound(star);
      if (g.state.phase !== 'over') g.nextRound();
    }
    expect(g.state.phase).toBe('over');
    expect(g.score(star)).toBe(5);
    expect(g.state.result?.winnerIds).toEqual([star]);
  });
});
