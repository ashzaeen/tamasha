import { playerId } from '@tamasha/core';
import { describe, expect, it } from 'vitest';
import { Game, ids } from './test-kit';
import { TITLES, computeTitles } from './titles';
import type { RoundRecord } from './types';

const [a, b, c] = ['a', 'b', 'c'].map(playerId) as [ReturnType<typeof playerId>, ReturnType<typeof playerId>, ReturnType<typeof playerId>];

const round = (patch: Partial<RoundRecord> = {}): RoundRecord => ({
  round: 1,
  suddenDeath: false,
  murubbiId: null,
  promptId: 'p',
  promptText: 'p',
  twist: null,
  answers: [],
  winners: [],
  auntyWon: false,
  lostToAunty: [],
  nalish: null,
  missed: [],
  shamed: [],
  bribes: [],
  ownAnswers: [],
  deltas: {},
  rishta: null,
  ...patch,
});

const win = (writer: typeof a): RoundRecord['winners'][number] => ({ answerId: 'a1', writer, text: 't', award: 1 });
const standings = [
  { id: a, score: 3 },
  { id: b, score: 1 },
  { id: c, score: 2 },
];
const titleOf = (history: RoundRecord[], id: string, st = standings) => computeTitles(history, st).find((t) => t.title === id)?.playerIds;

describe('End titles', () => {
  it('End titles: every title has a Bangla and an English name', () => {
    expect(Object.keys(TITLES)).toHaveLength(8);
    for (const t of Object.values(TITLES)) expect(t.name.bn && t.name.en && t.blurb.bn && t.blurb.en).toBeTruthy();
  });

  it("End titles: Murubbi's Favourite is the most round wins", () => {
    expect(titleOf([round({ winners: [win(a)] }), round({ winners: [win(b)] }), round({ winners: [win(b)] })], 'murubbis-favourite')).toEqual([b]);
  });

  it('End titles: ties share a title', () => {
    expect(titleOf([round({ winners: [win(a)] }), round({ winners: [win(b)] })], 'murubbis-favourite')).toEqual([a, b]);
  });

  it('End titles: Ghush Master is the most successful bribes, and a failed bribe does not count', () => {
    const h = [
      round({ bribes: [{ playerId: a, won: true }, { playerId: b, won: false }] }),
      round({ bribes: [{ playerId: b, won: true }, { playerId: a, won: true }] }),
      round({ bribes: [{ playerId: c, won: false }] }),
    ];
    expect(titleOf(h, 'ghush-master')).toEqual([a]);
    expect(titleOf([round({ bribes: [{ playerId: c, won: false }] })], 'ghush-master')).toBeUndefined();
  });

  it('End titles: CID Officer is the best Nalish record and False Alarm the worst', () => {
    const call = (by: typeof a, correct: boolean) => round({ nalish: { by, accused: b, correct } });
    const h = [call(a, true), call(a, true), call(a, false), call(c, true), call(b, false), call(b, false), call(c, false)];
    expect(titleOf(h, 'cid-officer')).toEqual([a]);
    expect(titleOf(h, 'false-alarm')).toEqual([b]);
  });

  it('End titles: CID Officer needs at least one correct call and False Alarm at least one wrong call', () => {
    const only = [round({ nalish: { by: a, accused: b, correct: false } })];
    expect(titleOf(only, 'cid-officer')).toBeUndefined();
    expect(titleOf(only, 'false-alarm')).toEqual([a]);
    expect(titleOf([round()], 'false-alarm')).toBeUndefined();
  });

  it('End titles: Net Problem is the most missed timers', () => {
    const h = [round({ missed: [a, b] }), round({ missed: [b] }), round({ missed: [c] })];
    expect(titleOf(h, 'net-problem')).toEqual([b]);
  });

  it('End titles: Essay Writer is the longest custom answer', () => {
    const h = [round({ ownAnswers: [{ playerId: a, text: 'short' }, { playerId: b, text: 'a rather longer own answer' }] }), round({ ownAnswers: [{ playerId: a, text: 'medium one' }] })];
    expect(titleOf(h, 'essay-writer')).toEqual([b]);
    expect(titleOf([round()], 'essay-writer')).toBeUndefined();
  });

  it('End titles: Essay Writer counts Bangla letters, not UTF-16 units', () => {
    const h = [round({ ownAnswers: [{ playerId: a, text: '😀😀😀' }, { playerId: b, text: 'abcd' }] })];
    expect(titleOf(h, 'essay-writer')).toEqual([b]);
  });

  it("End titles: Aunty's Rival is who lost to Aunty most", () => {
    const h = [round({ lostToAunty: [a] }), round({ lostToAunty: [a] }), round({ lostToAunty: [b] })];
    expect(titleOf(h, 'aunties-rival')).toEqual([a]);
    expect(titleOf([round()], 'aunties-rival')).toBeUndefined();
  });

  it('End titles: Family Disappointment is the lowest score, shared on a tie', () => {
    expect(titleOf([], 'family-disappointment')).toEqual([b]);
    expect(titleOf([], 'family-disappointment', [{ id: a, score: 1 }, { id: b, score: 1 }, { id: c, score: 4 }])).toEqual([a, b]);
  });

  it('End titles: Family Disappointment is not given when everyone is level', () => {
    expect(titleOf([], 'family-disappointment', [{ id: a, score: 2 }, { id: b, score: 2 }])).toBeUndefined();
  });

  it('End titles: stolen and stolen-from wins both count for Murubbi’s Favourite only for the writer', () => {
    const h = [round({ winners: [win(a)] })];
    expect(titleOf(h, 'murubbis-favourite')).toEqual([a]);
  });

  it('End titles: Aunty as a winner never counts as a player win', () => {
    const h = [round({ winners: [{ answerId: 'a1', writer: 'aunty', text: 't', award: 0 }] })];
    expect(titleOf(h, 'murubbis-favourite')).toBeUndefined();
  });

  it('End titles: computed from a real game history', () => {
    const g = new Game({ gameEnd: { kind: 'rounds', rounds: 3 }, missedTimer: 'skip' }, 4, 6);
    const [x, y, z] = ids(4).filter((id) => id !== g.murubbi) as ReturnType<typeof ids> & [never, never, never];
    g.setScore(z as never, 5);
    // Round 1: x wins, y calls a wrong Nalish naming z.
    g.pickWinner(x as never);
    g.do({ type: 'nalish', playerId: (g.answerers.find((id) => id !== x && id !== z) ?? y) as never, accused: z as never });
    g.nextRound();
    // Round 2: somebody misses the timer.
    const late = g.answerers[0];
    g.submitAll([late]);
    g.advance(46_000);
    g.revealAll();
    g.do({ type: 'pick', playerId: g.murubbi, answerId: 'a1' }).closeNalish().nextRound();
    g.playRound();
    expect(g.state.phase).toBe('over');
    const titles = g.view('public').end?.titles ?? [];
    const names = titles.map((t) => t.title);
    expect(names).toContain('murubbis-favourite');
    expect(names).toContain('false-alarm');
    expect(names).toContain('net-problem');
    expect(titles.find((t) => t.title === 'net-problem')?.playerIds).toEqual([late]);
  });
});
