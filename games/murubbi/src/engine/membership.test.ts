import { playerId } from '@tamasha/core';
import { describe, expect, it } from 'vitest';
import { Game, ids } from './test-kit';

const newbie = { id: playerId('zed'), name: 'Zed' };

describe('Ending and edge cases: joining mid-game', () => {
  it('Joining mid-game: anytime, at the lowest score, with a hand next round', () => {
    const g = new Game({ gameEnd: { kind: 'endless' }, customAnswers: Array.from({ length: 20 }, (_, i) => `x${i}`) }, 4);
    g.setScore(ids(4)[0]!, 3).setScore(ids(4)[1]!, 2).setScore(ids(4)[2]!, 1);
    g.do({ type: 'join', player: newbie });
    const z = g.state.players.find((p) => p.id === 'zed')!;
    expect(z.score).toBe(0);
    expect(z.hand).toHaveLength(0);
    expect(g.round.participants).not.toContain('zed');
    expect(() => g.do({ type: 'submit', playerId: newbie.id, plays: [] })).toThrow(/not answering/);
    g.playRound().nextRound();
    expect(g.hand(newbie.id)).toHaveLength(7);
    expect([...g.round.participants, g.murubbi]).toContain('zed');
  });

  it('Joining mid-game: the lowest score can be above zero', () => {
    const g = new Game({}, 3);
    for (const id of ids(3)) g.setScore(id, 2);
    g.setScore(ids(3)[2]!, 1);
    g.do({ type: 'join', player: newbie });
    expect(g.score(newbie.id)).toBe(1);
  });

  it('Joining mid-game: "at zero" joins at zero whatever the lowest score is', () => {
    const g = new Game({ joinMidGame: 'at-zero' }, 3);
    for (const id of ids(3)) g.setScore(id, 2);
    g.do({ type: 'join', player: newbie });
    expect(g.score(newbie.id)).toBe(0);
  });

  it('Joining mid-game: host approval holds the player until approved', () => {
    const g = new Game({ joinMidGame: 'host-approval' }, 3);
    g.do({ type: 'join', player: newbie });
    expect(g.state.players).toHaveLength(3);
    expect(g.view('host').waiting).toEqual([{ id: 'zed', name: 'Zed' }]);
    expect(g.view('public').waiting).toEqual([]);
    expect(g.view(ids(3)[0]!).waiting).toEqual([]);
    g.do({ type: 'approve', playerId: newbie.id, accept: true });
    expect(g.state.players).toHaveLength(4);
    expect(g.view('host').waiting).toEqual([]);
    const h = new Game({ joinMidGame: 'host-approval' }, 3);
    h.do({ type: 'join', player: newbie }).do({ type: 'approve', playerId: newbie.id, accept: false });
    expect(h.state.players).toHaveLength(3);
    expect(() => h.do({ type: 'approve', playerId: newbie.id, accept: true })).toThrow(/Nobody/);
  });

  it('Joining mid-game: lobby only means nobody joins once the game starts', () => {
    const g = new Game({ joinMidGame: 'lobby-only' }, 3);
    expect(() => g.do({ type: 'join', player: newbie })).toThrow(/closed/);
  });

  it('Joining mid-game: names must differ, ids must be new and the game holds 10', () => {
    const g = new Game({}, 9);
    expect(() => g.do({ type: 'join', player: { id: playerId('x'), name: ' ANIKA' } })).toThrow(/different/);
    expect(() => g.do({ type: 'join', player: { id: ids(9)[0]!, name: 'Other' } })).toThrow(/already here/);
    g.do({ type: 'join', player: newbie });
    expect(() => g.do({ type: 'join', player: { id: playerId('y'), name: 'Why' } })).toThrow(/full/);
  });

  it('Joining mid-game: a joiner can call Nalish right away', () => {
    const g = new Game({}, 3);
    g.do({ type: 'join', player: newbie });
    const w = g.answerers[0];
    g.pickWinner(w);
    expect(g.view(newbie.id).you?.canNalish).toBe(true);
    g.do({ type: 'nalish', playerId: newbie.id, accused: w });
    expect(g.score(newbie.id)).toBe(1);
  });
});

describe('Ending and edge cases: disconnects', () => {
  it('Someone disconnects: they rejoin with the same hand and score', () => {
    const g = new Game({}, 4);
    const p = g.answerers[0];
    g.setScore(p, 3);
    const hand = g.hand(p).map((c) => c.id);
    g.do({ type: 'disconnect', playerId: p });
    expect(g.view('public').players.find((x) => x.id === p)?.status).toBe('disconnected');
    g.do({ type: 'rejoin', playerId: p });
    expect(g.hand(p).map((c) => c.id)).toEqual(hand);
    expect(g.score(p)).toBe(3);
  });

  it('Someone disconnects: the round does not wait for them', () => {
    const g = new Game({ answerTimer: null }, 5);
    const [a, b, c, d] = g.answerers;
    g.submitFor(a).submitFor(b).submitFor(c);
    g.do({ type: 'disconnect', playerId: d });
    expect(g.state.phase).toBe('reveal');
    expect(g.round.answers).toHaveLength(3);
  });

  it('Someone disconnects: a returning player can still answer before the round closes', () => {
    const g = new Game({ answerTimer: null }, 5);
    const [a, b, c, d] = g.answerers;
    g.do({ type: 'disconnect', playerId: d });
    g.submitFor(a).submitFor(b);
    g.do({ type: 'rejoin', playerId: d });
    g.submitFor(d).submitFor(c);
    expect(g.round.answers).toHaveLength(4);
  });

  it('Someone disconnects: their answer stays if they had already played it', () => {
    const g = new Game({}, 5);
    const [a, b] = g.answerers;
    g.submitFor(a);
    g.do({ type: 'disconnect', playerId: a });
    expect(g.round.submissions[a]).toBeDefined();
    g.submitFor(b).submitFor(g.answerers[2]).submitFor(g.answerers[3]);
    expect(g.round.answers).toHaveLength(4);
  });

  it('Someone disconnects: a disconnected player is not dealt in the next round but keeps their hand', () => {
    const g = new Game({ gameEnd: { kind: 'endless' } }, 5, 2);
    const p = ids(5).find((id) => id !== g.murubbi)!;
    g.do({ type: 'disconnect', playerId: p });
    const hand = g.hand(p).map((c) => c.id);
    g.submitAll([p]).revealAll();
    g.do({ type: 'pick', playerId: g.murubbi, answerId: 'a1' }).closeNalish().nextRound();
    expect(g.round.participants).not.toContain(p);
    expect(g.hand(p).map((c) => c.id)).toEqual(hand);
  });

  it('Someone disconnects: someone who left cannot come back', () => {
    const g = new Game({}, 5);
    g.do({ type: 'leave', playerId: ids(5)[4]! });
    expect(() => g.do({ type: 'rejoin', playerId: ids(5)[4]! })).toThrow(/left/);
  });

  it('Someone disconnects: a player who left has no answer this round', () => {
    const g = new Game({ answerTimer: null }, 5);
    const [a, b, c, d] = g.answerers;
    g.submitFor(a);
    g.do({ type: 'leave', playerId: a });
    expect(g.round.submissions[a]).toBeUndefined();
    g.submitFor(b).submitFor(c).submitFor(d);
    expect(g.round.answers).toHaveLength(3);
    expect(g.hand(a)).toHaveLength(7);
  });
});

describe('Ending and edge cases: the Murubbi leaves', () => {
  it('The Murubbi leaves: the next player judges the round, and their own answer is dropped', () => {
    const g = new Game({ answerTimer: null }, 5, 3);
    const old = g.murubbi;
    const order = ids(5);
    const next = order[(order.indexOf(old) + 1) % 5]!;
    g.submitFor(next);
    g.do({ type: 'leave', playerId: old });
    expect(g.murubbi).toBe(next);
    expect(g.round.submissions[next]).toBeUndefined();
    expect(g.round.participants).not.toContain(next);
    expect(g.hand(next)).toHaveLength(7);
    for (const id of g.answerers) g.submitFor(id);
    expect(g.round.answers).toHaveLength(3);
    g.revealAll();
    g.do({ type: 'pick', playerId: next, answerId: 'a1' });
    expect(g.state.phase).toBe('nalish');
  });

  it('The Murubbi leaves: the same goes for a disconnect, and rotation continues from the new judge', () => {
    const g = new Game({ answerTimer: null, gameEnd: { kind: 'endless' } }, 5, 3);
    const old = g.murubbi;
    g.do({ type: 'disconnect', playerId: old });
    const sub = g.murubbi;
    expect(sub).not.toBe(old);
    g.submitAll().revealAll();
    g.do({ type: 'pick', playerId: sub, answerId: 'a1' }).closeNalish();
    g.do({ type: 'rejoin', playerId: old });
    g.nextRound();
    const order = ids(5);
    expect(g.murubbi).toBe(order[(order.indexOf(sub) + 1) % 5]);
  });

  it('The Murubbi leaves: mid-reveal their replacement\'s answer is removed from the stack', () => {
    const g = new Game({ answerTimer: null }, 5, 3);
    const old = g.murubbi;
    const order = ids(5);
    const next = order[(order.indexOf(old) + 1) % 5]!;
    g.submitAll();
    g.do({ type: 'revealNext', by: old });
    g.do({ type: 'leave', playerId: old });
    expect(g.round.answers).toHaveLength(3);
    expect(g.round.answers?.some((a) => a.writer === next)).toBe(false);
    expect(g.round.answers?.map((a) => a.id)).toEqual(['a1', 'a2', 'a3']);
    expect(g.state.phase).toBe('reveal');
    g.revealAll();
    expect(g.state.phase).toBe('pick');
  });

  it('The Murubbi leaves: while picking, the next player picks', () => {
    const g = new Game({ answerTimer: null }, 5, 3);
    const old = g.murubbi;
    g.submitAll().revealAll();
    g.do({ type: 'leave', playerId: old });
    expect(g.state.phase).toBe('pick');
    expect(() => g.do({ type: 'pick', playerId: old, answerId: 'a1' })).toThrow(/Only the Murubbi/);
    g.do({ type: 'pick', playerId: g.murubbi, answerId: 'a1' });
  });
});

describe('Ending and edge cases: fewer than 3 players', () => {
  it('Fewer than 3 players remain: the game pauses', () => {
    const g = new Game({}, 4);
    g.do({ type: 'disconnect', playerId: ids(4)[3]! });
    expect(g.state.pause).toBeNull();
    g.do({ type: 'disconnect', playerId: ids(4)[2]! });
    expect(g.state.pause?.reason).toBe('few-players');
    expect(g.view('public').paused).toBe('few-players');
    const [a, b] = ids(4);
    const p = [a!, b!].find((id) => id !== g.murubbi)!;
    expect(() => g.submitFor(p)).toThrow(/paused/);
    expect(() => g.advance(1)).not.toThrow();
  });

  it('Fewer than 3 players remain: the clock stops and picks up where it was', () => {
    const g = new Game({}, 4);
    g.advance(10_000);
    g.do({ type: 'disconnect', playerId: ids(4)[3]! });
    g.do({ type: 'disconnect', playerId: ids(4)[2]! });
    expect(g.round.deadline).toBeNull();
    g.advance(120_000);
    expect(g.state.phase).toBe('submitting');
    g.do({ type: 'rejoin', playerId: ids(4)[2]! });
    expect(g.state.pause).toBeNull();
    expect(g.round.deadline).toBe(g.now + 35_000);
  });

  it('Fewer than 3 players remain: a joiner or a returning player resumes the game', () => {
    const g = new Game({}, 3);
    g.do({ type: 'disconnect', playerId: ids(3)[2]! });
    expect(g.state.pause?.reason).toBe('few-players');
    g.do({ type: 'join', player: newbie });
    expect(g.state.pause).toBeNull();
  });

  it('Fewer than 3 players remain: the host cannot resume until there are 3', () => {
    const g = new Game({}, 3);
    g.do({ type: 'disconnect', playerId: ids(3)[2]! });
    expect(() => g.do({ type: 'resume' })).toThrow(/Fewer than 3/);
  });

  it('Fewer than 3 players remain: the Murubbi leaving with 3 players pauses and then the round carries on', () => {
    const g = new Game({ answerTimer: null }, 3);
    g.do({ type: 'leave', playerId: g.murubbi });
    expect(g.state.pause?.reason).toBe('few-players');
    g.do({ type: 'join', player: newbie });
    expect(g.state.pause).toBeNull();
    expect(g.state.players.find((p) => p.id === g.murubbi)?.status).toBe('active');
  });
});
