import { describe, expect, it } from 'vitest';
import { murubbiEngine } from './index';
import { Game, ids } from './test-kit';

const everyone = (g: Game) => [...ids(g.state.players.length), 'host' as const, 'public' as const];

describe('Hidden information: answers stay anonymous until the writer is revealed', () => {
  it('Views: no answer carries a writer, winner or vote before the writer is revealed', () => {
    const g = new Game({}, 5);
    g.submitAll();
    for (const phase of ['reveal', 'pick', 'nalish'] as const) {
      if (phase === 'reveal') g.do({ type: 'revealNext', by: g.murubbi });
      if (phase === 'pick') g.revealAll();
      if (phase === 'nalish') g.do({ type: 'pick', playerId: g.murubbi, answerId: 'a2' });
      expect(g.state.phase).toBe(phase);
      for (const who of everyone(g)) {
        const v = g.view(who);
        expect(v.answers.length).toBeGreaterThan(0);
        for (const a of v.answers) {
          expect(Object.keys(a).filter((k) => !['id', 'parts', 'bribed'].includes(k))).toEqual([]);
        }
        expect(v.result).toBeNull();
      }
    }
  });

  it('Views: nothing in a view links an answer to a player before the reveal', () => {
    const g = new Game({}, 5);
    g.submitAll().revealAll();
    for (const who of everyone(g)) {
      const v = g.view(who);
      expect(v.players.every((p) => !p.answered)).toBe(true);
      expect(v.pending).toEqual([]);
      const json = JSON.stringify({ answers: v.answers, nalish: v.nalish, twist: v.twist });
      for (const id of ids(5)) expect(json).not.toContain(`"${id}"`);
    }
  });

  it('Views: answers are shown only as the Murubbi reveals them', () => {
    const g = new Game({}, 5);
    g.submitAll();
    expect(g.view('public').answers).toHaveLength(0);
    expect(g.view('public').answerCount).toBe(4);
    g.do({ type: 'revealNext', by: g.murubbi });
    expect(g.view(g.answerers[0]).answers).toHaveLength(1);
    expect(g.view('host').answers).toHaveLength(1);
  });

  it('Views: the writer is revealed after the Nalish window', () => {
    const g = new Game({}, 5);
    const w = g.answerers[1];
    g.pickWinner(w);
    expect(g.view('public').answers.every((a) => a.writer === undefined)).toBe(true);
    g.closeNalish();
    const v = g.view('public');
    expect(v.answers.find((a) => a.winner)?.writer).toBe(w);
    for (const a of g.round.answers!) expect(v.answers.find((x) => x.id === a.id)?.writer).toBe(a.writer);
    expect(v.result?.winners[0]?.writer).toBe(w);
  });

  it('Views: who has answered is shown during submitting, never what', () => {
    const g = new Game({}, 5);
    const [a, b] = g.answerers;
    g.submitFor(a);
    const v = g.view(g.murubbi);
    expect(v.pending).toEqual([b, g.answerers[2], g.answerers[3]]);
    expect(v.players.find((p) => p.id === a)?.answered).toBe(true);
    expect(v.answers).toEqual([]);
    expect(JSON.stringify(v)).not.toContain(g.round.submissions[a]!.slots.map((s) => (s.kind === 'card' ? s.card.id : '')).join(''));
  });

  it('Views: group vote shows who voted but never for whom', () => {
    const g = new Game({ judging: 'group-vote' }, 4);
    const [a, b] = g.answerers;
    g.submitAll().revealAll();
    g.do({ type: 'vote', playerId: a, answerId: g.answerOf(b) });
    for (const who of everyone(g)) {
      const v = g.view(who);
      expect(v.voted).toEqual([a]);
      expect(v.answers.every((x) => x.votes === undefined)).toBe(true);
    }
  });
});

describe('Hidden information: nobody sees another player’s hand', () => {
  it('Views: a player sees only their own hand', () => {
    const g = new Game({}, 5);
    for (const who of ids(5)) {
      const v = g.view(who);
      expect(v.you?.hand.map((c) => c.id)).toEqual(g.hand(who).map((c) => c.id));
      const others = ids(5).filter((id) => id !== who).flatMap((id) => g.hand(id).map((c) => c.id));
      const json = JSON.stringify(v);
      for (const cardId of others) expect(json).not.toContain(`"${cardId}"`);
    }
  });

  it('Views: the host screen and the TV carry no hand', () => {
    const g = new Game({}, 5);
    for (const who of ['host', 'public'] as const) {
      const v = g.view(who);
      expect(v.you).toBeNull();
      const json = JSON.stringify(v);
      for (const id of ids(5)) for (const c of g.hand(id)) expect(json).not.toContain(`"${c.id}"`);
    }
  });

  it('Views: the draw pile is never in a view', () => {
    const g = new Game({}, 4);
    const json = JSON.stringify(g.view(ids(4)[0]!));
    for (const c of g.state.answers.draw) expect(json).not.toContain(`"${c.id}"`);
  });

  it('Views: a played card stays private until its answer is revealed', () => {
    const g = new Game({}, 5);
    const p = g.answerers[0];
    g.submitFor(p);
    const sub = g.round.submissions[p]!;
    for (const who of ids(5).filter((id) => id !== p)) {
      expect(g.view(who).you?.answer).toBeNull();
    }
    expect(g.view(p).you?.answer).toEqual(sub.slots.map((s) => (s.kind === 'card' ? s.card.text : s.text)));
  });

  it('Views: Choto Bhai shows the burned card to everyone but nothing else of that hand', () => {
    const g = new Game({}, 5);
    g.do({ type: 'fireTwist', twist: 'choto-bhai' });
    const ex = g.round.exposed!;
    const rest = g.hand(ex.playerId).map((c) => c.id);
    for (const who of ids(5).filter((id) => id !== ex.playerId)) {
      const json = JSON.stringify(g.view(who));
      expect(json).toContain(ex.card.text);
      for (const cardId of rest) expect(json).not.toContain(`"${cardId}"`);
    }
  });

  it('Views: Bua keeps the swapped card secret', () => {
    const g = new Game({}, 5);
    g.do({ type: 'fireTwist', twist: 'bua' });
    expect(g.view('public').twist).toEqual({ id: 'bua', blackout: false, exposed: null, rishta: null });
  });

  it('Views: an unknown player is refused', () => {
    const g = new Game({}, 4);
    expect(() => murubbiEngine.view(g.state, { kind: 'player', playerId: 'nobody' as never })).toThrow(/Unknown player/);
  });
});

describe('Hidden information: Ghush', () => {
  const setup = () => {
    const g = new Game({}, 5);
    const [payer, other] = g.answerers;
    g.setScore(payer, 2);
    g.do({ type: 'ghush', playerId: payer });
    g.submitAll().revealAll();
    return { g, payer, other };
  };

  it('Ghush: the Murubbi sees a money tag on the bribed answer', () => {
    const { g, payer } = setup();
    const v = g.view(g.murubbi);
    const tagged = v.answers.filter((a) => a.bribed);
    expect(tagged).toHaveLength(1);
    expect(tagged[0]?.id).toBe(g.answerOf(payer));
  });

  it('Ghush: nobody else sees the tag, and the payer sees only their own', () => {
    const { g, payer } = setup();
    for (const who of ['public', 'host', ...ids(5).filter((id) => id !== g.murubbi)] as const) {
      expect(g.view(who).answers.some((a) => a.bribed)).toBe(false);
    }
    expect(g.view(payer).you?.bribed).toBe(true);
    expect(g.view(g.answerers[1]).you?.bribed).toBe(false);
    expect(g.view(g.murubbi).you?.bribed).toBe(false);
  });

  it('Ghush: the Murubbi cannot tell who paid from scores, flags or pending lists', () => {
    const { g, payer } = setup();
    const v = g.view(g.murubbi);
    expect(v.players.find((p) => p.id === payer)?.score).toBe(2);
    const json = JSON.stringify(v);
    expect(json).not.toMatch(/ghushed|ghushUsed|payer/i);
    expect(json).not.toContain('"bribed":true,"writer"');
    expect(v.players.every((p) => !p.answered)).toBe(true);
    g.do({ type: 'pick', playerId: g.murubbi, answerId: 'a1' });
    expect(g.view(g.murubbi).answers.every((a) => a.writer === undefined)).toBe(true);
    expect(g.view(g.murubbi).players.find((p) => p.id === payer)?.score).toBe(2);
  });

  it('Ghush: the tag is public once the writer is revealed', () => {
    const { g, payer } = setup();
    g.do({ type: 'pick', playerId: g.murubbi, answerId: 'a1' }).closeNalish();
    const v = g.view('public');
    expect(v.answers.find((a) => a.writer === payer)?.bribed).toBe(true);
  });

  it('Ghush: a bribe made after answering is tagged too', () => {
    const g = new Game({}, 5);
    const [payer] = g.answerers;
    g.setScore(payer, 2);
    g.submitFor(payer);
    g.do({ type: 'ghush', playerId: payer });
    for (const id of g.answerers.slice(1)) g.submitFor(id);
    g.revealAll();
    expect(g.view(g.murubbi).answers.filter((a) => a.bribed)).toHaveLength(1);
  });
});

describe('Views: what each screen can do', () => {
  it('Screen flow: a player gets their own action flags', () => {
    const g = new Game({}, 4);
    const p = g.answerers[0];
    g.setScore(p, 1);
    const v = g.view(p).you!;
    expect(v).toMatchObject({ isMurubbi: false, canSwap: true, canGhush: true, bribed: false, ownLeft: 2, canNalish: false });
    expect(g.view(g.murubbi).you).toMatchObject({ isMurubbi: true, canSwap: false, canGhush: false });
    g.submitFor(p);
    expect(g.view(p).you).toMatchObject({ canSwap: false });
  });

  it('Screen flow: the TV and phones agree on the prompt, timer and scoreboard', () => {
    const g = new Game({}, 4);
    const pub = g.view('public');
    const pl = g.view(ids(4)[1]!);
    expect([pub.prompt, pub.deadline, pub.players]).toEqual([pl.prompt, pl.deadline, pl.players]);
    expect(pub.murubbiId).toBe(g.murubbi);
  });

  it('Screen flow (one phone): the view names whose turn it is', () => {
    const g = new Game({ mode: 'one-phone' }, 4);
    expect(g.view('public').turn).toBe(g.round.turnOrder[0]);
    expect(g.view('public').mode).toBe('one-phone');
  });

  it('Screen flow: the Nalish window is open for the right callers', () => {
    const g = new Game({}, 4);
    g.pickWinner(g.answerers[0]);
    const v = g.view('public');
    expect(v.nalish?.open).toBe(true);
    expect(v.deadline).toBe(g.now + 5000);
    g.closeNalish();
    expect(g.view('public').nalish).toBeNull();
  });

  it('Screen flow (own phones), Nalish: every phone sees which answer won, never who wrote it', () => {
    const g = new Game({}, 4);
    g.pickWinner(g.answerers[0]);
    for (const who of everyone(g)) {
      const v = g.view(who);
      expect(v.picked).toEqual([g.answerOf(g.answerers[0])]);
      expect(v.answers.every((a) => a.writer === undefined)).toBe(true);
    }
    expect(new Game({}, 4).view('public').picked).toBeNull();
  });

  it('Screen flow: result shows scores, who judges next and the Nalish outcome', () => {
    const g = new Game({}, 4);
    const [w, caller] = g.answerers;
    g.pickWinner(w);
    g.do({ type: 'nalish', playerId: caller, accused: w });
    const v = g.view('public');
    expect(v.phase).toBe('result');
    expect(v.result?.nalish).toEqual({ by: caller, accused: w, correct: true });
    expect(v.result?.deltas[caller]).toBe(1);
    expect(v.upcomingMurubbiId).toBeTruthy();
  });
});

describe('End screen', () => {
  const finish = (patch = {}) => {
    const g = new Game({ gameEnd: { kind: 'points', target: 1 }, ...patch }, 4);
    g.playRound(g.answerers[0]);
    return g;
  };

  it('End screen: titles, best answers, share image and loser’s dare, everything on by default', () => {
    const v = finish().view('public').end!;
    expect(v.winnerIds).toHaveLength(1);
    expect(v.titles).not.toBeNull();
    expect(v.bestAnswers?.length).toBe(1);
    expect(v.shareImage?.text).toBeTruthy();
    expect(v.loserDare?.options.length).toBeGreaterThan(0);
  });

  it('End screen: player names on the share image are off by default and a host toggle', () => {
    expect(finish().view('public').end?.shareImage?.writerName).toBeNull();
    const g = finish({ endScreen: { shareImageNames: true } });
    expect(g.view('public').end?.shareImage?.writerName).toBe(g.state.players.find((p) => p.id === g.state.result?.winnerIds[0])?.name);
  });

  it('End screen: each item has its own toggle', () => {
    const v = finish({ endScreen: { titles: false, bestAnswers: false, shareImage: false, loserDare: false } }).view('public').end!;
    expect([v.titles, v.bestAnswers, v.shareImage, v.loserDare]).toEqual([null, null, null, null]);
  });

  it('End screen: best answers replay the winning lines only', () => {
    const g = new Game({ gameEnd: { kind: 'points', target: 3 } }, 4, 9);
    const star = ids(4).find((id) => id !== g.murubbi)!;
    let lines = 0;
    while (g.phase !== 'over') {
      if (g.answerers.includes(star)) {
        g.playRound(star);
        lines++;
      } else g.playRound();
      if (g.phase !== 'over') g.nextRound();
    }
    expect(g.view('public').end?.bestAnswers?.length).toBeGreaterThanOrEqual(lines);
  });
});

describe('Hidden information: Murubbi Ashche! stays a surprise', () => {
  it('Surprise twists: no player phone or TV learns Murubbi Ashche! before the cough; the host does', () => {
    const g = new Game({ gameEnd: { kind: 'endless' } }, 4);
    g.do({ type: 'fireTwist', twist: 'murubbi-ashche' });
    expect(g.state.phase).toBe('submitting');
    for (const who of everyone(g)) {
      const v = g.view(who);
      if (who === 'host') expect(v.twist?.id).toBe('murubbi-ashche');
      else expect(v.twist).toBeNull();
    }
    for (const id of g.answerers) g.submitFor(id);
    expect(g.state.phase).toBe('ashche');
    for (const who of everyone(g)) expect(g.view(who).twist?.id).toBe('murubbi-ashche');
  });
});
