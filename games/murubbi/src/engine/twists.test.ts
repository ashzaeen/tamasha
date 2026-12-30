import { describe, expect, it } from 'vitest';
import { Game, ids } from './test-kit';
import { FREQUENCY_ROUNDS, TWISTS, enabledTwists, nextTwistGap, twistAvailable } from './twists';
import { TWIST_IDS, type TwistId } from './types';
import { createRng } from '@tamasha/core';
import { makeSettings } from './settings';

const only = (id: TwistId) => ({
  twists: { enabled: true, toggles: Object.fromEntries(TWIST_IDS.map((t) => [t, t === id])) as Record<TwistId, boolean> },
});

/** Play rounds and report which round numbers had a twist. */
function twistRounds(patch: object, rounds: number, seed = 1, n = 4): { at: number[]; ids: (TwistId | null)[]; g: Game } {
  const g = new Game({ gameEnd: { kind: 'endless' }, ...patch }, n, seed);
  const at: number[] = [];
  const seen: (TwistId | null)[] = [];
  for (let i = 0; i < rounds; i++) {
    seen.push(g.round.twist);
    if (g.round.twist) at.push(g.round.number);
    if (g.state.phase === 'submitting') g.playRound();
    else g.advance(60_000);
    if (g.state.phase === 'result') g.nextRound();
  }
  return { at, ids: seen, g };
}

describe('Twists: master switch, toggles and frequency', () => {
  it('Twists: off by default, so no round ever has one', () => {
    const { at } = twistRounds({}, 30);
    expect(at).toEqual([]);
  });

  it('Twists: the master switch beats every toggle', () => {
    const { at } = twistRounds({ twists: { enabled: false, frequency: 'often' } }, 30);
    expect(at).toEqual([]);
  });

  it('Twists: each twist has its own toggle, and only enabled ones happen', () => {
    for (const id of ['current-gese', 'bua'] as const) {
      const { ids: seen } = twistRounds({ ...only(id), twists: { ...only(id).twists, frequency: 'often' } }, 25);
      const fired = seen.filter(Boolean);
      expect(fired.length).toBeGreaterThan(3);
      expect(new Set(fired)).toEqual(new Set([id]));
    }
  });

  it('Twists: with every toggle off nothing happens even with the master switch on', () => {
    const none = Object.fromEntries(TWIST_IDS.map((t) => [t, false]));
    expect(twistRounds({ twists: { enabled: true, frequency: 'often', toggles: none } }, 20).at).toEqual([]);
  });

  it('Twists: frequency is about every 5 (rarely), 3 (sometimes) or 2 (often) rounds, at most one a round', () => {
    expect(FREQUENCY_ROUNDS).toEqual({ rarely: 5, sometimes: 3, often: 2 });
    for (const freq of ['rarely', 'sometimes', 'often'] as const) {
      const rounds = 120;
      const { at } = twistRounds({ twists: { enabled: true, frequency: freq } }, rounds, 4, 3);
      const mean = rounds / at.length;
      const expected = FREQUENCY_ROUNDS[freq];
      expect(mean).toBeGreaterThan(expected - 0.7);
      expect(mean).toBeLessThan(expected + 1.2);
      expect(new Set(at).size).toBe(at.length);
    }
  });

  it('Twists: a little randomness, never closer than 1 round and never more than 1 off', () => {
    const rng = createRng(9);
    const seen = new Set<number>();
    for (let i = 0; i < 200; i++) seen.add(nextTwistGap('sometimes', rng));
    expect([...seen].sort()).toEqual([2, 3, 4]);
    const often = new Set<number>();
    for (let i = 0; i < 200; i++) often.add(nextTwistGap('often', rng));
    expect([...often].sort()).toEqual([1, 2, 3]);
  });

  it('Twists: there are seven, each with Bangla and English text', () => {
    expect(TWIST_IDS).toHaveLength(7);
    for (const id of TWIST_IDS) {
      const t = TWISTS[id];
      expect(t.name.bn && t.name.en && t.summary.bn && t.summary.en).toBeTruthy();
    }
  });

  it('Surprise twists: one-phone availability follows the table', () => {
    const one = makeSettings({ mode: 'one-phone' });
    expect(twistAvailable('murubbi-ashche', one)).toBe(false);
    for (const id of TWIST_IDS.filter((t) => t !== 'murubbi-ashche')) expect(twistAvailable(id, one)).toBe(true);
    const own = makeSettings({});
    for (const id of TWIST_IDS) expect(twistAvailable(id, own)).toBe(true);
  });

  it('Judging: Murubbi Ashche! is off in group vote, the other twists still work', () => {
    const grp = makeSettings({ judging: 'group-vote', twists: { enabled: true } });
    expect(twistAvailable('murubbi-ashche', grp)).toBe(false);
    expect(enabledTwists(grp)).toEqual(TWIST_IDS.filter((t) => t !== 'murubbi-ashche'));
    const g = new Game({ judging: 'group-vote' }, 4);
    expect(() => g.do({ type: 'fireTwist', twist: 'murubbi-ashche' })).toThrow(/not available/);
  });

  it('Surprise twists: Murubbi Ashche! never fires on one phone, even when it is the only twist on', () => {
    const { at } = twistRounds({ ...only('murubbi-ashche'), mode: 'one-phone', twists: { ...only('murubbi-ashche').twists, frequency: 'often' } }, 15);
    expect(at).toEqual([]);
  });

  it('Twists: no twist in a round that already has one, and not twice in a row if there is a choice', () => {
    const { ids: seen } = twistRounds({ twists: { enabled: true, frequency: 'often' } }, 60);
    const fired = seen.filter(Boolean);
    for (let i = 1; i < fired.length; i++) expect(fired[i]).not.toBe(fired[i - 1]);
  });

  it('Twists: the host can fire a twist before anyone answers, not after', () => {
    const g = new Game({}, 4);
    g.do({ type: 'fireTwist', twist: 'current-gese' });
    expect(g.round.twist).toBe('current-gese');
    expect(() => g.do({ type: 'fireTwist', twist: 'bua' })).toThrow(/already has a twist/);
    const h = new Game({}, 4);
    h.submitFor(h.answerers[0]);
    expect(() => h.do({ type: 'fireTwist', twist: 'bua' })).toThrow(/before anyone answers/);
  });
});

describe('Surprise twists: effects', () => {
  it('Murubbi Ashche!: players get 5 seconds to swap to an innocent answer, then the Murubbi picks', () => {
    const g = new Game({ gameEnd: { kind: 'endless' } }, 4);
    g.do({ type: 'fireTwist', twist: 'murubbi-ashche' });
    const [a, b] = g.answerers;
    const first = g.hand(a)[0]!.id;
    const innocent = g.hand(a)[1]!;
    for (const id of g.answerers) g.submitFor(id);
    expect(g.state.phase).toBe('ashche');
    expect(g.round.deadline).toBe(g.now + 5000);
    g.do({ type: 'innocentSwap', playerId: a, plays: [{ card: innocent.id }] });
    expect(g.round.submissions[a]?.slots[0]).toEqual({ kind: 'card', card: innocent });
    expect(() => g.do({ type: 'innocentSwap', playerId: a, plays: [{ card: first }] })).toThrow(/already swapped/);
    g.advance(5001);
    expect(g.state.phase).toBe('reveal');
    expect(g.round.answers?.find((x) => x.writer === a)?.slots[0]).toEqual({ kind: 'card', card: innocent });
    expect(g.round.answers).toHaveLength(3);
    void b;
  });

  it('Murubbi Ashche!: a swap needs a card from the hand and cannot happen outside the window', () => {
    const g = new Game({}, 4);
    g.do({ type: 'fireTwist', twist: 'murubbi-ashche' });
    const a = g.answerers[0];
    expect(() => g.do({ type: 'innocentSwap', playerId: a, plays: [{ card: g.hand(a)[1]!.id }] })).toThrow(/phase/);
    for (const id of g.answerers) g.submitFor(id);
    expect(() => g.do({ type: 'innocentSwap', playerId: a, plays: [{ card: 'nope' }] })).toThrow(/hand/);
    expect(() => g.do({ type: 'innocentSwap', playerId: g.murubbi, plays: [{ card: g.hand(g.murubbi)[0]!.id }] })).toThrow(/no answer/);
  });

  it('Pasher Basar Aunty: a random extra card joins the answers', () => {
    const g = new Game({}, 4);
    g.do({ type: 'fireTwist', twist: 'pasher-basar-aunty' });
    g.submitAll();
    expect(g.round.answers).toHaveLength(4);
    expect(g.round.answers?.filter((a) => a.writer === 'aunty')).toHaveLength(1);
  });

  const auntyWins = (g: Game) => {
    g.do({ type: 'fireTwist', twist: 'pasher-basar-aunty' });
    g.submitAll().revealAll();
    const aunty = g.round.answers!.find((a) => a.writer === 'aunty')!;
    g.do({ type: 'pick', playerId: g.murubbi, answerId: aunty.id });
  };

  it('Pasher Basar Aunty: if she wins, nobody scores for it and everyone is shamed', () => {
    const g = new Game({}, 4);
    auntyWins(g);
    g.closeNalish();
    expect(g.state.players.every((p) => p.score === 0)).toBe(true);
    const rec = g.state.history[0]!;
    expect(rec.auntyWon).toBe(true);
    expect(rec.winners[0]?.award).toBe(0);
    expect(g.view('public').result?.auntyWon).toBe(true);
  });

  it('Pasher Basar Aunty: naming Aunty in a Nalish still earns +1', () => {
    const g = new Game({}, 4);
    auntyWins(g);
    const caller = g.answerers[0];
    g.do({ type: 'nalish', playerId: caller, accused: 'aunty' });
    expect(g.score(caller)).toBe(1);
  });

  it('Pasher Basar Aunty: the Nalish bonus follows the twist points setting', () => {
    const g = new Game({ twists: { points: { auntyNalish: 2 } } }, 4);
    auntyWins(g);
    g.do({ type: 'nalish', playerId: g.answerers[0], accused: 'aunty' });
    expect(g.score(g.answerers[0])).toBe(2);
  });

  it('Pasher Basar Aunty: bribes are lost', () => {
    const g = new Game({}, 4);
    const p = g.answerers[1];
    g.setScore(p, 3);
    g.do({ type: 'ghush', playerId: p });
    auntyWins(g);
    g.closeNalish();
    expect(g.score(p)).toBe(2);
  });

  it('Pasher Basar Aunty: naming a player when Aunty won is a wrong Nalish', () => {
    const g = new Game({}, 4);
    auntyWins(g);
    const [a, b] = g.answerers;
    g.setScore(a, 2);
    g.do({ type: 'nalish', playerId: a, accused: b });
    expect(g.score(a)).toBe(1);
  });

  it('Pasher Basar Aunty: when a player wins, naming Aunty is wrong', () => {
    const g = new Game({}, 4);
    g.do({ type: 'fireTwist', twist: 'pasher-basar-aunty' });
    const [w, caller] = g.answerers;
    g.setScore(caller, 2);
    g.pickWinner(w);
    g.do({ type: 'nalish', playerId: caller, accused: 'aunty' });
    expect(g.score(caller)).toBe(1);
    expect(g.score(w)).toBe(1);
  });

  it('Pasher Basar Aunty: her cards are reshuffled with the rest afterwards', () => {
    const g = new Game({ customAnswers: Array.from({ length: 30 }, (_, i) => `c${i}`) }, 4);
    auntyWins(g);
    const slots = g.round.aunty!.map((x) => (x.kind === 'card' ? x.card.id : ''));
    g.closeNalish();
    expect(g.state.answers.discard.map((c) => c.id)).toEqual(expect.arrayContaining(slots));
  });

  it('Current Gese: cards flash once, go dark and are picked from memory', () => {
    const g = new Game({}, 4);
    g.do({ type: 'fireTwist', twist: 'current-gese' });
    expect(g.round.blackout).toBe(true);
    expect(g.view(g.answerers[0]).twist?.blackout).toBe(true);
    g.submitAll();
    expect(g.state.phase).toBe('reveal');
  });

  it('Mehman Ashche: every hand passes to the left', () => {
    const g = new Game({}, 4);
    const before = ids(4).map((id) => g.hand(id).map((c) => c.id));
    g.do({ type: 'fireTwist', twist: 'mehman-ashche' });
    const after = ids(4).map((id) => g.hand(id).map((c) => c.id));
    for (let i = 0; i < 4; i++) expect(after[(i + 1) % 4]).toEqual(before[i]);
  });

  it('Choto Bhai: one card from one hand is shown to everyone and burned', () => {
    const g = new Game({}, 4);
    g.do({ type: 'fireTwist', twist: 'choto-bhai' });
    const ex = g.round.exposed!;
    expect(g.round.participants).toContain(ex.playerId);
    expect(g.hand(ex.playerId)).toHaveLength(6);
    expect(g.hand(ex.playerId).some((c) => c.id === ex.card.id)).toBe(false);
    expect(g.state.answers.discard.some((c) => c.id === ex.card.id)).toBe(true);
    for (const who of ['public', 'host', g.murubbi, g.answerers[1]] as const) {
      expect(g.view(who).twist?.exposed).toEqual({ playerId: ex.playerId, text: ex.card.text });
    }
    const victim = ex.playerId;
    expect(() => g.do({ type: 'submit', playerId: victim, plays: [{ card: ex.card.id }] })).toThrow(/hand/);
    g.submitAll();
    expect(g.state.phase).toBe('reveal');
  });

  it('Bua: secretly swaps one card in every hand', () => {
    const g = new Game({ customAnswers: Array.from({ length: 30 }, (_, i) => `c${i}`) }, 4);
    const before = ids(4).map((id) => g.hand(id).map((c) => c.id));
    g.do({ type: 'fireTwist', twist: 'bua' });
    ids(4).forEach((id, i) => {
      const now = g.hand(id).map((c) => c.id);
      expect(now).toHaveLength(7);
      expect(now.filter((c) => !before[i]!.includes(c))).toHaveLength(1);
    });
    expect(JSON.stringify(g.view('public'))).not.toContain('"bua"-detail');
  });

  const rishtaRound = (g: Game) => {
    g.do({ type: 'fireTwist', twist: 'rishta-uncle' });
    const w = g.answerers[0];
    g.pickWinner(w).closeNalish();
    return w;
  };

  it('Rishta Uncle: asks the round winner an awkward question and the room votes', () => {
    const g = new Game({}, 4);
    const w = rishtaRound(g);
    expect(g.state.phase).toBe('rishta');
    expect(g.round.rishta?.target).toBe(w);
    expect(g.round.rishta?.question).toBeTruthy();
    expect(g.view('public').twist?.rishta?.target).toBe(w);
    expect(() => g.do({ type: 'rishtaVote', playerId: w, vote: 'up' })).toThrow(/cannot vote/);
  });

  it('Rishta Uncle: thumbs up scores +1', () => {
    const g = new Game({}, 4);
    const w = rishtaRound(g);
    for (const id of ids(4).filter((x) => x !== w)) g.do({ type: 'rishtaVote', playerId: id, vote: 'up' });
    expect(g.state.phase).toBe('result');
    expect(g.score(w)).toBe(2);
    expect(g.state.history[0]?.rishta).toEqual({ target: w, delta: 1 });
  });

  it('Rishta Uncle: thumbs down scores -1', () => {
    const g = new Game({}, 4);
    const w = rishtaRound(g);
    const others = ids(4).filter((x) => x !== w);
    g.do({ type: 'rishtaVote', playerId: others[0]!, vote: 'down' });
    g.do({ type: 'rishtaVote', playerId: others[1]!, vote: 'down' });
    g.do({ type: 'rishtaVote', playerId: others[2]!, vote: 'up' });
    expect(g.score(w)).toBe(0);
  });

  it('Rishta Uncle: a tie changes nothing, and the vote can close on the clock', () => {
    const g = new Game({}, 4);
    const w = rishtaRound(g);
    const others = ids(4).filter((x) => x !== w);
    g.do({ type: 'rishtaVote', playerId: others[0]!, vote: 'up' });
    g.do({ type: 'rishtaVote', playerId: others[1]!, vote: 'down' });
    g.advance(21_000);
    expect(g.state.phase).toBe('result');
    expect(g.score(w)).toBe(1);
  });

  it('Twist points: Rishta Uncle points are adjustable', () => {
    const g = new Game({ twists: { points: { rishtaUp: 3, rishtaDown: 2 } } }, 4);
    const w = rishtaRound(g);
    for (const id of ids(4).filter((x) => x !== w)) g.do({ type: 'rishtaVote', playerId: id, vote: 'up' });
    expect(g.score(w)).toBe(4);
    const h = new Game({ twists: { points: { rishtaUp: 3, rishtaDown: 2 } } }, 4);
    const w2 = rishtaRound(h);
    h.setScore(w2, 5);
    for (const id of ids(4).filter((x) => x !== w2)) h.do({ type: 'rishtaVote', playerId: id, vote: 'down' });
    expect(h.score(w2)).toBe(3);
  });

  it('Lowest score: Rishta Uncle thumbs down stops at zero', () => {
    const g = new Game({ twists: { points: { rishtaDown: 5 } } }, 4);
    const w = rishtaRound(g);
    for (const id of ids(4).filter((x) => x !== w)) g.do({ type: 'rishtaVote', playerId: id, vote: 'down' });
    expect(g.score(w)).toBe(0);
  });

  it('Rishta Uncle: the points can end the game', () => {
    const g = new Game({ gameEnd: { kind: 'points', target: 2 } }, 4);
    const w = g.answerers[0];
    g.setScore(w, 0);
    g.do({ type: 'fireTwist', twist: 'rishta-uncle' });
    g.setScore(w, 1);
    g.pickWinner(w).closeNalish();
    expect(g.state.phase).toBe('rishta');
    for (const id of ids(4).filter((x) => x !== w)) g.do({ type: 'rishtaVote', playerId: id, vote: 'up' });
    expect(g.state.phase).toBe('over');
  });
});
