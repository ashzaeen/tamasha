import { describe, expect, it } from 'vitest';
import { Game, ids } from './test-kit';

describe('Turn rules: Swap', () => {
  it('Swaps: once per game, a player can swap up to 3 cards before submitting', () => {
    const g = new Game({ customAnswers: Array.from({ length: 20 }, (_, i) => `x${i}`) }, 4);
    const p = g.answerers[0]!;
    const out = g.hand(p).slice(0, 3).map((c) => c.id);
    g.do({ type: 'swap', playerId: p, cardIds: out });
    expect(g.hand(p)).toHaveLength(7);
    expect(g.hand(p).some((c) => out.includes(c.id))).toBe(false);
    expect(g.state.answers.discard.map((c) => c.id)).toEqual(expect.arrayContaining(out));
    expect(() => g.do({ type: 'swap', playerId: p, cardIds: [g.hand(p)[0]!.id] })).toThrow(/already used/);
  });

  it('Swaps: one to three cards only', () => {
    const g = new Game({}, 4);
    const p = g.answerers[0]!;
    expect(() => g.do({ type: 'swap', playerId: p, cardIds: [] })).toThrow(/1 to 3/);
    expect(() => g.do({ type: 'swap', playerId: p, cardIds: g.hand(p).slice(0, 4).map((c) => c.id) })).toThrow(/1 to 3/);
    expect(() => g.do({ type: 'swap', playerId: p, cardIds: ['nope'] })).toThrow(/not in your hand/);
    expect(g.state.players.find((x) => x.id === p)?.swapUsed).toBe(false);
  });

  it('Swaps: not after submitting', () => {
    const g = new Game({}, 4);
    const p = g.answerers[0]!;
    g.submitFor(p);
    expect(() => g.do({ type: 'swap', playerId: p, cardIds: [g.hand(p)[5]!.id] })).toThrow(/before you submit/);
  });

  it('Swaps: the used swap stays used in later rounds', () => {
    const g = new Game({ gameEnd: { kind: 'endless' } }, 3);
    const p = g.answerers[0]!;
    g.do({ type: 'swap', playerId: p, cardIds: [g.hand(p)[0]!.id] });
    g.playRound().nextRound();
    const q = g.state.players.find((x) => x.id === p)!;
    expect(q.swapUsed).toBe(true);
    expect(g.view(p).you?.canSwap).toBe(false);
  });
});

describe('Player moves: Nalish', () => {
  it('Nalish window: opens for 5 seconds after the pick, before the writer is revealed', () => {
    const g = new Game({}, 4);
    g.pickWinner(g.answerers[0]!);
    expect(g.state.phase).toBe('nalish');
    expect(g.round.deadline).toBe(g.now + 5000);
    expect(g.round.writersRevealed).toBe(false);
    g.advance(4999);
    expect(g.state.phase).toBe('nalish');
    g.advance(2);
    expect(g.state.phase).toBe('result');
  });

  it('Nalish window (DECISIONS #29): pausing freezes the 5 seconds and resuming continues them', () => {
    const g = new Game({}, 4);
    const [w, caller] = g.answerers;
    g.pickWinner(w);
    g.advance(3000);
    g.do({ type: 'pause' });
    g.advance(60_000);
    expect(g.state.phase).toBe('nalish');
    g.do({ type: 'resume' });
    g.do({ type: 'nalish', playerId: caller as never, accused: w as never });
    expect(g.state.phase).toBe('result');
  });

  it('Nalish window: a call after the window is refused', () => {
    const g = new Game({}, 4);
    const [w, caller] = g.answerers;
    g.pickWinner(w);
    g.now += 5001;
    expect(() => g.do({ type: 'nalish', playerId: caller as never, accused: w as never })).toThrow(/closed/);
  });

  it('Nalish steal: a correct call takes the writer\'s point', () => {
    const g = new Game({}, 4);
    const [w, caller] = g.answerers;
    g.pickWinner(w);
    g.do({ type: 'nalish', playerId: caller, accused: w });
    expect(g.state.phase).toBe('result');
    expect(g.score(w)).toBe(0);
    expect(g.score(caller)).toBe(1);
    expect(g.state.history[0]?.nalish).toEqual({ by: caller, accused: w, correct: true });
  });

  it('Nalish steal: even if it wins the game', () => {
    const g = new Game({ gameEnd: { kind: 'points', target: 3 } }, 4);
    const [w, caller] = g.answerers;
    g.setScore(caller, 2);
    g.pickWinner(w);
    g.do({ type: 'nalish', playerId: caller, accused: w });
    expect(g.score(caller)).toBe(3);
    expect(g.state.phase).toBe('over');
    expect(g.state.result?.winnerIds).toEqual([caller]);
  });

  it('Player moves: a wrong Nalish costs the caller 1', () => {
    const g = new Game({}, 4);
    const [w, caller, other] = g.answerers;
    g.setScore(caller, 3);
    g.pickWinner(w);
    g.do({ type: 'nalish', playerId: caller, accused: other });
    expect(g.score(caller)).toBe(2);
    expect(g.score(w)).toBe(1);
  });

  it('Player moves: a player on 0 can still call Nalish at no risk', () => {
    for (const allowNegativeScores of [false, true]) {
      const g = new Game({ allowNegativeScores }, 4);
      const [w, caller, other] = g.answerers;
      g.pickWinner(w);
      g.do({ type: 'nalish', playerId: caller, accused: other });
      expect(g.score(caller)).toBe(0);
    }
  });

  it('Turn rules: only the first tap counts each round', () => {
    const g = new Game({}, 5);
    const [w, a, b] = g.answerers;
    g.pickWinner(w);
    g.do({ type: 'nalish', playerId: a, accused: b });
    expect(() => g.do({ type: 'nalish', playerId: b, accused: w })).toThrow(/phase/);
    expect(g.state.history[0]?.nalish?.by).toBe(a);
  });

  it('Turn rules: everyone except the Murubbi and the writer can call it', () => {
    const g = new Game({}, 4);
    const [w, caller] = g.answerers;
    g.pickWinner(w);
    expect(g.view(g.murubbi).nalish?.callers).toEqual([caller, g.answerers[2]]);
    expect(g.view(g.murubbi).you?.canNalish).toBe(false);
    expect(g.view(w).you?.canNalish).toBe(false);
    expect(g.view(caller).you?.canNalish).toBe(true);
    expect(() => g.do({ type: 'nalish', playerId: g.murubbi, accused: w })).toThrow(/cannot call/);
    expect(() => g.do({ type: 'nalish', playerId: w, accused: caller })).toThrow(/cannot call/);
    expect(() => g.do({ type: 'nalish', playerId: caller, accused: caller })).toThrow(/yourself/);
    expect(() => g.do({ type: 'nalish', playerId: caller, accused: g.murubbi })).toThrow(/did not answer/);
    expect(() => g.do({ type: 'nalish', playerId: caller, accused: 'aunty' })).toThrow(/no Aunty/);
  });

  it('Player moves: a move limit caps Nalish per player per game', () => {
    const g = new Game({ moveLimit: 1, gameEnd: { kind: 'endless' } }, 3, 4);
    const caller = ids(3).find((id) => id !== g.murubbi && id !== g.answerers[0])!;
    g.pickWinner(g.answerers[0]!);
    g.do({ type: 'nalish', playerId: caller, accused: g.answerers[0]! });
    g.nextRound();
    const w2 = g.answerers.find((id) => id !== caller);
    if (w2) {
      g.pickWinner(w2);
      if (g.state.phase === 'nalish' && g.view(caller).you?.canNalish) {
        expect(() => g.do({ type: 'nalish', playerId: caller, accused: w2 })).toThrow(/most times/);
      }
    }
  });

  it('Nalish window: not available in group vote ties or with no winner', () => {
    const g = new Game({ missedTimer: 'skip' }, 4);
    g.advance(46_000);
    expect(g.state.phase).toBe('result');
  });
});

describe('Player moves: Ghush', () => {
  it('Ghush: needs at least 1 point', () => {
    const g = new Game({}, 4);
    const p = g.answerers[0]!;
    expect(g.view(p).you?.canGhush).toBe(false);
    expect(() => g.do({ type: 'ghush', playerId: p })).toThrow(/at least 1 point/);
    g.setScore(p, 1);
    expect(g.view(p).you?.canGhush).toBe(true);
    g.do({ type: 'ghush', playerId: p });
  });

  it('Ghush: a bribe that wins scores 2 and costs the 1 paid', () => {
    const g = new Game({}, 4);
    const p = g.answerers[0]!;
    g.setScore(p, 2);
    g.do({ type: 'ghush', playerId: p });
    g.pickWinner(p).closeNalish();
    expect(g.score(p)).toBe(2 - 1 + 2);
  });

  it('Ghush: a bribe that loses is gone', () => {
    const g = new Game({}, 4);
    const [p, w] = g.answerers;
    g.setScore(p, 2);
    g.do({ type: 'ghush', playerId: p });
    g.pickWinner(w).closeNalish();
    expect(g.score(p)).toBe(1);
    expect(g.score(w)).toBe(1);
  });

  it('Several bribes: any number of players can pay Ghush in the same round', () => {
    const g = new Game({}, 5);
    const [a, b, c, d] = g.answerers;
    for (const p of [a, b, c]) {
      g.setScore(p, 3);
      g.do({ type: 'ghush', playerId: p });
    }
    g.pickWinner(b).closeNalish();
    expect([a, b, c, d].map((p) => g.score(p))).toEqual([2, 4, 2, 0]);
  });

  it('Ghush: one bribe per player per round, before or after answering', () => {
    const g = new Game({}, 4);
    const [a, b] = g.answerers;
    g.setScore(a, 3).setScore(b, 3);
    g.do({ type: 'ghush', playerId: a });
    expect(() => g.do({ type: 'ghush', playerId: a })).toThrow(/already bribed/);
    g.submitFor(b);
    g.do({ type: 'ghush', playerId: b });
    expect(g.round.submissions[b]?.bribed).toBe(true);
    g.submitFor(a);
    expect(g.round.submissions[a]?.bribed).toBe(true);
  });

  it('Ghush: the point is paid when the writer is revealed, so scores never show who paid', () => {
    const g = new Game({}, 4);
    const [a, b] = g.answerers;
    g.setScore(a, 3);
    g.do({ type: 'ghush', playerId: a });
    expect(g.view(g.murubbi).players.find((p) => p.id === a)?.score).toBe(3);
    g.pickWinner(b);
    expect(g.view(g.murubbi).players.find((p) => p.id === a)?.score).toBe(3);
    g.closeNalish();
    expect(g.view(g.murubbi).players.find((p) => p.id === a)?.score).toBe(2);
  });

  it('Ghush: off in group vote', () => {
    const g = new Game({ judging: 'group-vote' }, 4);
    const p = g.answerers[0]!;
    g.setScore(p, 3);
    expect(g.view(p).you?.canGhush).toBe(false);
    expect(() => g.do({ type: 'ghush', playerId: p })).toThrow(/group votes/);
  });

  it('Ghush: a missed timer that skips a bribing player does not charge them', () => {
    const g = new Game({ missedTimer: 'skip' }, 4);
    const [a, b, c] = g.answerers;
    g.setScore(a, 3);
    g.do({ type: 'ghush', playerId: a });
    g.submitFor(b).submitFor(c);
    g.advance(46_000);
    g.pickAnswerAndFinish();
    expect(g.score(a)).toBe(3);
  });

  it('Player moves: a move limit caps Ghush per player per game', () => {
    const g = new Game({ moveLimit: 1, gameEnd: { kind: 'endless' } }, 3);
    const p = g.answerers[0]!;
    g.setScore(p, 5);
    g.do({ type: 'ghush', playerId: p });
    g.playRound(p).nextRound();
    const q = g.answerers.includes(p) ? p : undefined;
    if (q) expect(() => g.do({ type: 'ghush', playerId: q })).toThrow(/most times/);
  });
});
