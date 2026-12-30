import { playerId } from '@tamasha/core';
import { describe, expect, it } from 'vitest';
import { Game, ids, roster } from './test-kit';
import { murubbiEngine } from './index';
import { makeSettings } from './settings';
import { createRng } from '@tamasha/core';

describe('Each round', () => {
  it('Each round: a prompt appears and everyone except the Murubbi can answer', () => {
    const g = new Game({}, 5);
    expect(g.state.phase).toBe('submitting');
    expect(g.round.prompt.text).toContain('___');
    expect(g.round.participants).toHaveLength(4);
    expect(g.round.participants).not.toContain(g.murubbi);
    expect(() => g.do({ type: 'submit', playerId: g.murubbi, plays: [{ card: g.hand(g.murubbi)[0]!.id }] })).toThrow(/not answering/);
  });

  it('Each round: a card must come from your own hand and you answer only once', () => {
    const g = new Game({}, 4);
    const [a, b] = g.answerers as [string, string];
    const foreign = g.hand(b as never)[0]!.id;
    expect(() => g.do({ type: 'submit', playerId: a as never, plays: [{ card: foreign }] })).toThrow(/hand/);
    g.submitFor(a as never);
    expect(() => g.submitFor(a as never)).toThrow(/already/);
  });

  it('Each round step 3: answers appear shuffled and without names', () => {
    const orders = new Set<string>();
    for (let seed = 1; seed <= 20; seed++) {
      const g = new Game({}, 5, seed);
      g.submitAll();
      expect(g.state.phase).toBe('reveal');
      orders.add((g.round.answers ?? []).map((a) => a.writer).join(','));
      const ans = g.round.answers!;
      expect(ans.map((a) => a.id)).toEqual(['a1', 'a2', 'a3', 'a4']);
    }
    expect(orders.size).toBeGreaterThan(1);
  });

  it('Each round step 4: the Murubbi shows answers one by one, then picks', () => {
    const g = new Game({}, 4);
    g.submitAll();
    expect(() => g.do({ type: 'pick', playerId: g.murubbi, answerId: 'a1' })).toThrow(/phase/);
    g.do({ type: 'revealNext', by: g.murubbi });
    expect(g.view('public').answers).toHaveLength(1);
    expect(g.state.phase).toBe('reveal');
    g.do({ type: 'revealNext', by: g.murubbi }).do({ type: 'revealNext', by: g.murubbi });
    expect(g.state.phase).toBe('pick');
    expect(g.view('public').answers).toHaveLength(3);
  });

  it('Each round step 4: only the Murubbi shows and picks', () => {
    const g = new Game({}, 4);
    g.submitAll();
    const other = g.answerers[0]!;
    expect(() => g.do({ type: 'revealNext', by: other })).toThrow(/Only the Murubbi/);
    g.revealAll();
    expect(() => g.do({ type: 'pick', playerId: other, answerId: 'a1' })).toThrow(/Only the Murubbi/);
    expect(() => g.do({ type: 'pick', playerId: g.murubbi, answerId: 'zzz' })).toThrow(/Unknown answer/);
  });

  it('Each round step 4: a heckle is due after 30 seconds, but the pick is never forced', () => {
    const g = new Game({}, 4);
    g.submitAll().revealAll();
    expect(g.round.heckleAt).toBe(g.now + 30_000);
    expect(g.view('public').heckleAt).toBe(g.now + 30_000);
    g.advance(120_000);
    expect(g.state.phase).toBe('pick');
    g.do({ type: 'pick', playerId: g.murubbi, answerId: 'a1' });
    expect(g.state.phase).toBe('nalish');
  });

  it('Each round step 5: the writer scores 1, hands refill and the played cards leave the hand', () => {
    const g = new Game({ customAnswers: Array.from({ length: 20 }, (_, i) => `extra ${i}`) }, 4);
    const winner = g.answerers[1]!;
    const played = g.hand(winner)[0]!.id;
    g.playRound(winner);
    expect(g.state.phase).toBe('result');
    expect(g.score(winner)).toBe(1);
    for (const p of g.state.players) expect(p.hand).toHaveLength(7);
    expect(g.hand(winner).some((c) => c.id === played)).toBe(false);
    expect(g.state.answers.discard.some((c) => c.id === played)).toBe(true);
  });

  it('Each round step 5: the writer is revealed only after the pick and the Nalish window', () => {
    const g = new Game({}, 4);
    const winner = g.answerers[0]!;
    g.pickWinner(winner);
    expect(g.round.writersRevealed).toBe(false);
    g.closeNalish();
    expect(g.round.writersRevealed).toBe(true);
    expect(g.view('public').result?.winners[0]?.writer).toBe(winner);
  });

  it('Turn rules: the first Murubbi is random', () => {
    const firsts = new Set<string>();
    for (let seed = 1; seed <= 30; seed++) firsts.add(new Game({}, 5, seed).murubbi);
    expect(firsts.size).toBeGreaterThan(2);
  });

  it('Turn rules: then the Murubbi role follows join order', () => {
    const g = new Game({ gameEnd: { kind: 'endless' } }, 5, 3);
    const order = ids(5);
    let at = order.indexOf(g.murubbi);
    for (let i = 0; i < 12; i++) {
      g.playRound().nextRound();
      at = (at + 1) % 5;
      expect(g.murubbi).toBe(order[at]);
    }
  });

  it('Turn rules: the next Murubbi starts the round, or the host does', () => {
    const g = new Game({}, 4);
    g.playRound();
    expect(g.view('public').upcomingMurubbiId).toBeTruthy();
    const wrong = ids(4).find((id) => id !== g.view('public').upcomingMurubbiId)!;
    expect(() => g.do({ type: 'nextRound', by: wrong })).toThrow(/next Murubbi/);
    const next = g.view('public').upcomingMurubbiId!;
    g.do({ type: 'nextRound', by: next });
    expect(g.murubbi).toBe(next);
  });

  it('Turn rules: a host-only game master never takes a turn, has no hand and no score', () => {
    const settings = makeSettings({ deckLanguage: 'en', hostRole: 'host-only', hostId: playerId('anika'), gameEnd: { kind: 'endless' } });
    const ctx = { rng: createRng(2), now: 0 };
    let state = murubbiEngine.setup(settings, roster(5), ctx);
    expect(state.players.map((p) => p.id)).not.toContain('anika');
    expect(state.players).toHaveLength(4);
    expect(() => murubbiEngine.view(state, { kind: 'player', playerId: playerId('anika') })).toThrow(/Unknown player/);
    expect(murubbiEngine.view(state, { kind: 'host' }).players.some((p) => p.id === 'anika')).toBe(false);
    const g = new Game({ hostRole: 'host-only', hostId: playerId('anika'), gameEnd: { kind: 'endless' } }, 5);
    for (let i = 0; i < 8; i++) {
      expect(g.murubbi).not.toBe('anika');
      g.playRound().nextRound();
    }
    state = g.state;
    expect(() => g.do({ type: 'join', player: { id: playerId('anika'), name: 'Anika' } })).toThrow(/host is not playing/);
  });

  it('Turn rules: the host plays by default', () => {
    const g = new Game({}, 4);
    expect(g.state.players.map((p) => p.id)).toContain('anika');
  });

  it('Each round: a game needs 3 to 10 players with different names', () => {
    const s = makeSettings({ deckLanguage: 'en' });
    const ctx = { rng: createRng(1), now: 0 };
    expect(() => murubbiEngine.setup(s, roster(2), ctx)).toThrow(/3-10/);
    expect(() => murubbiEngine.setup(s, roster(11), ctx)).toThrow(/3-10/);
    expect(() => murubbiEngine.setup(s, [...roster(2), { id: playerId('zz'), name: ' anika ' }], ctx)).toThrow(/different/);
    expect(murubbiEngine.setup(s, roster(10), ctx).players).toHaveLength(10);
  });
});

describe('Settings and defaults: answer timer and missed timer', () => {
  it('Settings and defaults: the answer timer defaults to 45 seconds and closes on the clock', () => {
    const g = new Game({}, 4);
    expect(g.round.deadline).toBe(g.now + 45_000);
    g.advance(44_999);
    expect(g.state.phase).toBe('submitting');
    g.advance(2);
    expect(g.state.phase).toBe('reveal');
  });

  it('Settings and defaults: the timer can be 30, 60 or off', () => {
    expect(new Game({ answerTimer: 30 }).round.deadline).toBe(new Game({ answerTimer: 30 }).now + 30_000);
    expect(new Game({ answerTimer: 60 }).round.deadline).toBe(new Game({ answerTimer: 60 }).now + 60_000);
    const off = new Game({ answerTimer: null });
    expect(off.round.deadline).toBeNull();
    off.advance(10 * 60_000);
    expect(off.state.phase).toBe('submitting');
  });

  it('Missed timer: random card plays by default', () => {
    const g = new Game({}, 4);
    const [late, ...others] = g.answerers;
    for (const id of others) g.submitFor(id);
    g.advance(46_000);
    expect(g.state.phase).toBe('reveal');
    expect(g.round.submissions[late!]).toBeDefined();
    expect(g.round.missed).toEqual([late]);
    expect(g.round.answers).toHaveLength(3);
  });

  it('Missed timer: skip sits the player out with no penalty', () => {
    const g = new Game({ missedTimer: 'skip' }, 4);
    const [late, ...others] = g.answerers;
    for (const id of others) g.submitFor(id);
    g.advance(46_000);
    expect(g.round.answers).toHaveLength(2);
    expect(g.round.submissions[late!]).toBeUndefined();
    expect(g.round.shamed).toEqual([]);
    expect(g.score(late!)).toBe(0);
  });

  it('Missed timer: public shaming sits the player out and shames them', () => {
    const g = new Game({ missedTimer: 'shame' }, 4);
    const [late, ...others] = g.answerers;
    for (const id of others) g.submitFor(id);
    g.advance(46_000);
    expect(g.round.shamed).toEqual([late]);
    expect(g.round.submissions[late!]).toBeUndefined();
    g.pickAnswerAndFinish();
  });

  it('Missed timer: lose a point costs 1, stopping at zero', () => {
    const g = new Game({ missedTimer: 'lose-point', gameEnd: { kind: 'endless' } }, 4, 5);
    const [late, ...others] = g.answerers;
    g.setScore(late!, 2);
    for (const id of others) g.submitFor(id);
    g.advance(46_000);
    expect(g.score(late!)).toBe(1);
    const g2 = new Game({ missedTimer: 'lose-point' }, 4);
    const late2 = g2.answerers[0]!;
    g2.advance(46_000);
    expect(g2.score(late2)).toBe(0);
  });

  it('Lowest score: a missed-timer penalty can go negative when negatives are on', () => {
    const g = new Game({ missedTimer: 'lose-point', allowNegativeScores: true }, 4);
    const late = g.answerers[0]!;
    g.advance(46_000);
    expect(g.score(late)).toBe(-1);
  });

  it('Missed timer: if nobody answers with skip, the round ends with no winner', () => {
    const g = new Game({ missedTimer: 'skip' }, 4);
    g.advance(46_000);
    expect(g.state.phase).toBe('result');
    expect(g.state.players.every((p) => p.score === 0)).toBe(true);
    expect(g.state.history[0]?.winners).toEqual([]);
  });
});

describe('Write your own', () => {
  it('Cards and decks: each player can write 2 answers per game by default', () => {
    const g = new Game({ gameEnd: { kind: 'endless' } }, 4);
    const p = g.answerers[0]!;
    const handBefore = g.hand(p).map((c) => c.id);
    g.do({ type: 'submit', playerId: p, plays: [{ own: '  my own words ' }] });
    expect(g.round.submissions[p]?.slots[0]).toEqual({ kind: 'own', text: 'my own words' });
    for (const id of g.answerers.filter((x) => x !== p)) g.submitFor(id);
    g.revealAll();
    g.do({ type: 'pick', playerId: g.murubbi, answerId: 'a1' }).closeNalish();
    expect(g.hand(p).map((c) => c.id)).toEqual(handBefore);
    expect(g.state.players.find((x) => x.id === p)?.ownUsed).toBe(1);
  });

  it('Cards and decks: the third write-your-own answer is refused', () => {
    const g = new Game({ gameEnd: { kind: 'endless' }, answerTimer: null }, 3, 9);
    const p = ids(3).find((id) => id !== g.murubbi)!;
    for (let round = 0; round < 3; round++) {
      while (!g.answerers.includes(p)) g.playRound().nextRound();
      if (round < 2) {
        g.do({ type: 'submit', playerId: p, plays: [{ own: `mine ${round}` }] });
        for (const id of g.answerers.filter((x) => x !== p)) g.submitFor(id);
        g.revealAll();
        g.do({ type: 'pick', playerId: g.murubbi, answerId: 'a1' }).closeNalish().nextRound();
      } else {
        expect(() => g.do({ type: 'submit', playerId: p, plays: [{ own: 'one too many' }] })).toThrow(/write-your-own/);
      }
    }
  });

  it('Cards and decks: write-your-own can be none or unlimited', () => {
    const none = new Game({ writeYourOwn: 0 }, 4);
    expect(() => none.do({ type: 'submit', playerId: none.answerers[0]!, plays: [{ own: 'x' }] })).toThrow(/write-your-own/);
    const unlimited = new Game({ writeYourOwn: null }, 4);
    expect(unlimited.view(unlimited.answerers[0]!).you?.ownLeft).toBeNull();
    expect(none.view(none.answerers[0]!).you?.ownLeft).toBe(0);
    expect(new Game({}, 4).view(ids(4)[0]!).you?.ownLeft).toBe(2);
  });

  it('Cards and decks: written text must be 1 to 140 characters', () => {
    const g = new Game({}, 4);
    const p = g.answerers[0]!;
    expect(() => g.do({ type: 'submit', playerId: p, plays: [{ own: '   ' }] })).toThrow(/1-140/);
    expect(() => g.do({ type: 'submit', playerId: p, plays: [{ own: 'x'.repeat(141) }] })).toThrow(/1-140/);
  });
});

describe('Screen flow (one phone)', () => {
  const one = { mode: 'one-phone' as const };

  it('Play modes: one phone deals 4-card hands, own phones deal 7', () => {
    expect(new Game(one, 4).state.players.every((p) => p.hand.length === 4)).toBe(true);
    expect(new Game({}, 4).state.players.every((p) => p.hand.length === 7)).toBe(true);
    expect(new Game({ ...one, handSize: 6 }, 4).state.players.every((p) => p.hand.length === 6)).toBe(true);
  });

  it('Screen flow (one phone) step 4: players take turns, each hand held in turn', () => {
    const g = new Game(one, 4);
    const [first, second] = g.round.turnOrder;
    expect(g.view('public').turn).toBe(first);
    expect(() => g.submitFor(second!)).toThrow(/not your turn/);
    g.submitFor(first!);
    expect(g.view('public').turn).toBe(second);
    for (const id of g.round.turnOrder.slice(1)) g.submitFor(id);
    expect(g.state.phase).toBe('reveal');
  });

  it('Screen flow (one phone): turns start with the player after the Murubbi', () => {
    const g = new Game(one, 4, 12);
    const order = ids(4);
    const m = order.indexOf(g.murubbi);
    expect(g.round.turnOrder[0]).toBe(order[(m + 1) % 4]);
    expect(g.round.turnOrder).toHaveLength(3);
  });

  it('Screen flow (one phone): each turn has its own timer, and missing it plays a random card', () => {
    const g = new Game(one, 4);
    const [a, b, c] = g.round.turnOrder as [string, string, string];
    g.advance(46_000);
    expect(g.round.missed).toEqual([a]);
    expect(g.round.submissions[a]).toBeDefined();
    expect(g.view('public').turn).toBe(b);
    expect(g.round.deadline).toBe(g.now + 45_000);
    g.advance(10_000);
    expect(g.state.phase).toBe('submitting');
    void c;
  });

  it('Screen flow (one phone) step 5: opening the blank card adds 30 seconds to the turn timer', () => {
    const g = new Game(one, 4);
    const first = g.round.turnOrder[0]!;
    const before = g.round.deadline!;
    g.do({ type: 'openBlank', playerId: first });
    expect(g.round.deadline).toBe(before + 30_000);
    expect(() => g.do({ type: 'openBlank', playerId: first })).toThrow(/already/);
    expect(() => new Game({}, 4).do({ type: 'openBlank', playerId: ids(4).find((i) => i !== new Game({}, 4).murubbi)! })).toThrow();
  });

  it('Screen flow (one phone): the round plays through to a pick', () => {
    const g = new Game(one, 4);
    g.submitInTurns().revealAll();
    expect(g.state.phase).toBe('pick');
  });
});
