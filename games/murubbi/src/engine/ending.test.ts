import { describe, expect, it } from 'vitest';
import { Game, ids } from './test-kit';

describe('Judging, scoring and winning: game end', () => {
  it('Game end: a different point target', () => {
    const g = new Game({ gameEnd: { kind: 'points', target: 3 } }, 4);
    const w = g.answerers[0];
    g.setScore(w, 2).playRound(w);
    expect(g.state.phase).toBe('over');
    expect(g.state.result?.winnerIds).toEqual([w]);
  });

  it('Game end: the game goes on below the target', () => {
    const g = new Game({}, 4);
    g.setScore(g.answerers[0], 3).playRound(g.answerers[0]);
    expect(g.state.phase).toBe('result');
    expect(murubbi(g)).toBe(false);
  });

  it('Game end: a set number of rounds', () => {
    const g = new Game({ gameEnd: { kind: 'rounds', rounds: 3 } }, 4, 8);
    const star = ids(4).find((id) => id !== g.murubbi)!;
    g.setScore(star, 9);
    for (let i = 0; i < 3; i++) {
      expect(g.state.phase).toBe('submitting');
      g.playRound(g.answerers.find((id) => id !== star)!);
      if (i < 2) g.nextRound();
    }
    expect(g.state.phase).toBe('over');
    expect(g.state.roundNumber).toBe(3);
    expect(g.state.result?.winnerIds).toEqual([star]);
  });

  it('Game end: endless play never ends on its own, and the host can end it', () => {
    const g = new Game({ gameEnd: { kind: 'endless' } }, 3, 6);
    const star = g.answerers[0];
    g.setScore(star, 40);
    for (let i = 0; i < 6; i++) g.playRound().nextRound();
    expect(g.state.phase).toBe('submitting');
    g.do({ type: 'endGame' });
    expect(g.state.phase).toBe('over');
    expect(g.state.result?.winnerIds).toEqual([star]);
    expect(() => g.do({ type: 'endGame' })).toThrow(/over/);
  });

  it('Game end: nothing can be played once the game is over', () => {
    const g = new Game({ gameEnd: { kind: 'points', target: 1 } }, 4);
    g.playRound();
    expect(g.state.phase).toBe('over');
    expect(() => g.nextRound()).toThrow(/phase/);
    expect(() => g.do({ type: 'join', player: { id: 'zed' as never, name: 'Zed' } })).toThrow(/over/);
  });

  it('Game end: the engine reports isOver', async () => {
    const { murubbiEngine } = await import('./index');
    const g = new Game({ gameEnd: { kind: 'points', target: 1 } }, 4);
    expect(murubbiEngine.isOver(g.state)).toBe(false);
    g.playRound();
    expect(murubbiEngine.isOver(g.state)).toBe(true);
  });

  it('Final tie: tied leaders answer one sudden-death prompt, judged by a Murubbi who is not tied', () => {
    const g = new Game({ gameEnd: { kind: 'rounds', rounds: 1 } }, 5, 4);
    const [a, b] = g.answerers;
    g.setScore(b, 1);
    g.playRound(a);
    expect(g.state.phase).toBe('result');
    expect(g.state.suddenDeath).toEqual([a, b]);
    expect(g.state.result).toBeNull();
    g.nextRound();
    expect(g.round.suddenDeath).toBe(true);
    expect(g.round.participants.sort()).toEqual([a, b].sort());
    expect([a, b]).not.toContain(g.murubbi);
    expect(g.view('public').suddenDeath).toEqual([a, b]);
    g.playRound(b);
    expect(g.state.phase).toBe('over');
    expect(g.state.result?.winnerIds).toEqual([b]);
    expect(g.score(b)).toBe(2);
  });

  it('Final tie: a tie at the point target also goes to sudden death', () => {
    const g = new Game({ judging: 'group-vote', gameEnd: { kind: 'points', target: 2 } }, 4);
    const [a, b, c, d] = g.answerers;
    g.setScore(a, 1).setScore(b, 1);
    g.submitAll().revealAll();
    g.do({ type: 'vote', playerId: a, answerId: g.answerOf(b) });
    g.do({ type: 'vote', playerId: b, answerId: g.answerOf(a) });
    g.do({ type: 'vote', playerId: c, answerId: g.answerOf(a) });
    g.do({ type: 'vote', playerId: d, answerId: g.answerOf(b) });
    g.closeNalish();
    expect(g.state.phase).toBe('result');
    expect(g.state.suddenDeath).toEqual([a, b]);
  });

  it('Final tie: sudden death has no twists, no Nalish and no Ghush', () => {
    const g = new Game({ gameEnd: { kind: 'rounds', rounds: 1 }, twists: { enabled: true, frequency: 'often' } }, 5, 4);
    const [a, b, c] = g.answerers;
    g.setScore(b, 1);
    g.playRound(a);
    g.state = { ...g.state, twistsIn: 0 };
    g.nextRound();
    expect(g.round.suddenDeath).toBe(true);
    expect(g.round.twist).toBeNull();
    g.setScore(a, 4);
    expect(() => g.do({ type: 'ghush', playerId: a })).toThrow(/group votes/);
    g.submitAll().revealAll();
    g.do({ type: 'pick', playerId: g.murubbi, answerId: g.answerOf(a) });
    expect(g.state.phase).toBe('over');
    void c;
  });

  it('Final tie: with no winner in sudden death, play another one', () => {
    const g = new Game({ gameEnd: { kind: 'rounds', rounds: 1 }, missedTimer: 'skip' }, 5, 4);
    const [a, b] = g.answerers;
    g.setScore(b, 1);
    g.playRound(a).nextRound();
    g.advance(46_000);
    expect(g.state.phase).toBe('result');
    expect(g.state.suddenDeath).toEqual([a, b]);
    g.nextRound();
    expect(g.round.suddenDeath).toBe(true);
  });

  it('Final tie: if everyone is tied, they vote for each other', () => {
    const g = new Game({ gameEnd: { kind: 'rounds', rounds: 1 }, missedTimer: 'skip' }, 3);
    g.advance(46_000);
    expect(g.state.suddenDeath).toHaveLength(3);
    g.nextRound();
    expect(g.round.murubbiId).toBeNull();
    expect(g.round.participants).toHaveLength(3);
    const [a, b, c] = g.answerers;
    g.submitAll().revealAll();
    g.do({ type: 'vote', playerId: a, answerId: g.answerOf(b) });
    g.do({ type: 'vote', playerId: b, answerId: g.answerOf(a) });
    g.do({ type: 'vote', playerId: c, answerId: g.answerOf(a) });
    g.closeNalish();
    expect(g.state.result?.winnerIds).toEqual([a]);
  });

  it('Ending and edge cases: the winner picks a harmless dare for the loser', () => {
    const g = new Game({ gameEnd: { kind: 'points', target: 1 } }, 4);
    const w = g.answerers[0];
    g.playRound(w);
    expect(g.state.result?.loserIds).toHaveLength(3);
    expect(g.view('public').end?.loserDare?.options.length).toBeGreaterThan(0);
    const loser = g.state.result!.loserIds[0]!;
    expect(() => g.do({ type: 'chooseDare', playerId: loser, dare: 0 })).toThrow(/winner/);
    expect(() => g.do({ type: 'chooseDare', playerId: w, dare: 99 })).toThrow(/dares/);
    g.do({ type: 'chooseDare', playerId: w, dare: 1 });
    expect(g.view('public').end?.loserDare?.chosen).toBe(1);
  });
});

describe('Lowest score', () => {
  it('Lowest score: stops at zero by default', () => {
    const g = new Game({}, 4);
    const p = g.answerers[0];
    g.setScore(p, 1);
    g.do({ type: 'adjustScore', playerId: p, delta: -5 });
    expect(g.score(p)).toBe(0);
  });

  it('Lowest score: negative scores allowed when the setting is on', () => {
    const g = new Game({ allowNegativeScores: true }, 4);
    const p = g.answerers[0];
    g.do({ type: 'adjustScore', playerId: p, delta: -3 });
    expect(g.score(p)).toBe(-3);
  });

  it('Lowest score: a player on a negative score cannot ghush', () => {
    const g = new Game({ allowNegativeScores: true }, 4);
    const p = g.answerers[0];
    g.do({ type: 'adjustScore', playerId: p, delta: -3 });
    expect(() => g.do({ type: 'ghush', playerId: p })).toThrow(/at least 1/);
  });
});

function murubbi(g: Game): boolean {
  return g.state.result !== null;
}
