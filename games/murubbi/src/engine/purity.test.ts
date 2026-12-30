import { describe, expect, it } from 'vitest';
import type { MurubbiAction } from './actions';
import { murubbiEngine } from './index';
import { makeSettings } from './settings';
import { Game, roster } from './test-kit';
import { createRng } from '@tamasha/core';

function deepFreeze<T>(o: T): T {
  if (o && typeof o === 'object' && !Object.isFrozen(o)) {
    Object.freeze(o);
    for (const v of Object.values(o as object)) deepFreeze(v);
  }
  return o;
}

describe('Game engines: pure and replayable', () => {
  it('Game engines: reduce never mutates the state it is given', () => {
    const g = new Game({ twists: { enabled: true, frequency: 'often' }, gameEnd: { kind: 'endless' } }, 4, 5);
    for (let i = 0; i < 6; i++) {
      const steps: MurubbiAction[] = [];
      for (const id of g.round.participants) steps.push({ type: 'submit', playerId: id, plays: [{ card: g.hand(id)[0]!.id }] });
      for (const a of steps) {
        deepFreeze(g.state);
        expect(() => g.do(a)).not.toThrow(/read only|frozen|Cannot assign/);
      }
      if (g.state.phase === 'ashche') g.advance(6000);
      g.revealAll();
      deepFreeze(g.state);
      g.do({ type: 'pick', playerId: g.murubbi, answerId: 'a1' });
      g.closeNalish();
      deepFreeze(g.state);
      if (g.state.phase === 'rishta') g.advance(21_000);
      g.nextRound();
    }
  });

  it('Game engines: an illegal action throws and leaves the state alone', () => {
    const g = new Game({}, 4);
    const before = JSON.stringify(g.state);
    expect(() => g.do({ type: 'pick', playerId: g.murubbi, answerId: 'a1' })).toThrow();
    expect(() => g.do({ type: 'nextRound' })).toThrow();
    expect(JSON.stringify(g.state)).toBe(before);
  });

  it('Game engines: the same seed and actions replay the same game', () => {
    const play = () => {
      const g = new Game({ twists: { enabled: true, frequency: 'often' }, gameEnd: { kind: 'rounds', rounds: 8 } }, 4, 99);
      while (g.phase !== 'over') {
        g.playRound();
        if (g.phase !== 'over') g.nextRound();
      }
      return JSON.stringify(g.state);
    };
    expect(play()).toBe(play());
  });

  it('Game engines: the state is plain JSON, so the host phone can save and restore it', () => {
    const g = new Game({}, 4);
    g.submitAll();
    const restored = JSON.parse(JSON.stringify(g.state));
    expect(restored).toEqual(g.state);
    const next = murubbiEngine.reduce(restored, { type: 'revealNext' }, { rng: createRng(1), now: 0 });
    expect(next.round?.revealed).toBe(1);
  });

  it('Game engines: setup does not keep a reference to the settings it is given', () => {
    const settings = makeSettings({ deckLanguage: 'en' });
    const state = murubbiEngine.setup(settings, roster(4), { rng: createRng(1), now: 0 });
    settings.themes.push('family');
    settings.answerTimer = 1;
    expect(state.settings.answerTimer).toBe(45);
    expect(state.settings.themes).toHaveLength(4);
  });

  it('Game engines: a long mixed game stays consistent (no lost or duplicated cards)', () => {
    const g = new Game({ twists: { enabled: true, frequency: 'often' }, gameEnd: { kind: 'endless' }, customAnswers: Array.from({ length: 20 }, (_, i) => `c${i}`) }, 4, 21);
    for (let i = 0; i < 40; i++) {
      g.playRound();
      g.nextRound();
      const cards = [
        ...g.state.players.flatMap((p) => p.hand),
        ...g.state.answers.draw,
        ...g.state.answers.discard,
        ...(g.round.aunty ?? []).flatMap((s) => (s.kind === 'card' ? [s.card] : [])),
      ];
      expect(new Set(cards.map((c) => c.id)).size).toBe(cards.length);
      expect(cards.length).toBe(50);
    }
  });
});
