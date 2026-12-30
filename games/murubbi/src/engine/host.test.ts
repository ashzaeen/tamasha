import { describe, expect, it } from 'vitest';
import { Game, ids } from './test-kit';

describe('Play modes and round flow: game master controls', () => {
  it('Host control: pause and resume keep the clock where it was', () => {
    const g = new Game({}, 4);
    g.advance(15_000);
    g.do({ type: 'pause' });
    expect(g.view('public').paused).toBe('host');
    expect(() => g.submitFor(g.answerers[0])).toThrow(/paused/);
    g.advance(100_000);
    expect(g.state.phase).toBe('submitting');
    g.do({ type: 'resume' });
    expect(g.round.deadline).toBe(g.now + 30_000);
    g.submitFor(g.answerers[0]);
  });

  it('Host control: pause also holds the heckle clock', () => {
    const g = new Game({}, 4);
    g.submitAll().revealAll();
    const due = g.round.heckleAt!;
    g.do({ type: 'pause' });
    g.now += 50_000;
    g.do({ type: 'resume' });
    expect(g.round.heckleAt).toBe(due + 50_000);
  });

  it('Host control: extend the timer', () => {
    const g = new Game({}, 4);
    const before = g.round.deadline!;
    g.do({ type: 'extendTimer', ms: 20_000 });
    expect(g.round.deadline).toBe(before + 20_000);
    expect(() => g.do({ type: 'extendTimer', ms: 0 })).toThrow(/positive/);
    const off = new Game({ answerTimer: null }, 4);
    expect(() => off.do({ type: 'extendTimer', ms: 1000 })).toThrow(/no timer/);
  });

  it('Host control: extend the timer while paused', () => {
    const g = new Game({}, 4);
    g.do({ type: 'pause' }).do({ type: 'extendTimer', ms: 10_000 }).do({ type: 'resume' });
    expect(g.round.deadline).toBe(g.now + 55_000);
  });

  it('Host control: skip a prompt draws a new one and clears answers', () => {
    const g = new Game({ customAnswers: Array.from({ length: 5 }, (_, i) => `c${i}`) }, 4);
    const first = g.round.prompt.id;
    const p = g.answerers[0];
    g.setScore(p, 2);
    g.do({ type: 'ghush', playerId: p });
    g.submitFor(p);
    g.do({ type: 'skipPrompt' });
    expect(g.round.prompt.id).not.toBe(first);
    expect(g.round.submissions).toEqual({});
    expect(g.round.ghushed).toEqual([]);
    expect(g.state.phase).toBe('submitting');
    expect(g.state.prompts.discard.map((c) => c.id)).toContain(first);
    expect(g.round.deadline).toBe(g.now + 45_000);
    g.do({ type: 'ghush', playerId: p });
    expect(g.state.players.find((x) => x.id === p)?.ghushUsed).toBe(1);
  });

  it('Host control: restart a round keeps the prompt and the Murubbi but clears the answers', () => {
    const g = new Game({}, 4);
    const [prompt, murubbi] = [g.round.prompt.id, g.murubbi];
    g.submitAll().revealAll();
    g.do({ type: 'restartRound' });
    expect(g.state.phase).toBe('submitting');
    expect([g.round.prompt.id, g.murubbi]).toEqual([prompt, murubbi]);
    expect(g.round.answers).toBeNull();
    g.submitAll();
    expect(g.state.phase).toBe('reveal');
  });

  it('Host control: a scored round cannot be restarted or skipped', () => {
    const g = new Game({}, 4);
    g.playRound();
    expect(() => g.do({ type: 'restartRound' })).toThrow(/scored/);
    expect(() => g.do({ type: 'skipPrompt' })).toThrow(/scored/);
  });

  it('Host control: adjust scores', () => {
    const g = new Game({}, 4);
    g.do({ type: 'adjustScore', playerId: ids(4)[1]!, delta: 3 });
    expect(g.score(ids(4)[1]!)).toBe(3);
    expect(() => g.do({ type: 'adjustScore', playerId: ids(4)[1]!, delta: 0.5 })).toThrow(/whole/);
  });

  it('Host control: a score adjusted past the target ends the game when the next round starts', () => {
    const g = new Game({}, 4);
    g.playRound();
    g.do({ type: 'adjustScore', playerId: ids(4)[0]!, delta: 9 });
    g.nextRound();
    expect(g.state.phase).toBe('over');
    expect(g.state.result?.winnerIds).toEqual([ids(4)[0]]);
  });

  it('Host control: remove a player', () => {
    const g = new Game({}, 5);
    g.do({ type: 'leave', playerId: ids(5)[4]! });
    expect(g.view('public').players.find((p) => p.id === ids(5)[4])?.status).toBe('left');
  });

  it('Settings screen: host removing a card from a card setting rebuilds the piles from the next round', () => {
    const g = new Game({ customAnswers: Array.from({ length: 30 }, (_, i) => `c${i}`) }, 4);
    expect(() => g.do({ type: 'updateSettings', changes: { cardSource: 'custom' } })).toThrow(/no prompts/);
    g.do({ type: 'updateSettings', changes: { cardSource: 'custom', customPrompts: ['My own ___'] } });
    g.playRound().nextRound();
    const all = [...g.state.players.flatMap((p) => p.hand), ...g.state.answers.draw, ...g.state.answers.discard];
    expect(all.every((c) => c.custom)).toBe(true);
    expect(g.state.players.every((p) => p.hand.length === 7)).toBe(true);
  });

  it('Settings screen: invalid changes are refused and do not stick', () => {
    const g = new Game({}, 4);
    expect(() => g.do({ type: 'updateSettings', changes: { handSize: 99 } })).toThrow(/Hand size/);
    expect(g.state.pendingSettings).toBeNull();
  });
});
