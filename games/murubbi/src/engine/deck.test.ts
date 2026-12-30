import { createRng } from '@tamasha/core';
import { describe, expect, it } from 'vitest';
import { TWO_BLANK_CHANCE, allowedCards, countBlanks, drawCard, drawPrompt, newPile } from './deck';
import { makeSettings } from './settings';
import { Game } from './test-kit';
import { TEST_DECKS } from './test-deck';
import type { Deck } from './types';

const mature: Deck = {
  language: 'en',
  prompts: [
    { id: 'p1', text: 'Mild ___', blanks: 1, theme: 'family', mature: false },
    { id: 'p2', text: 'Spicy ___', blanks: 1, theme: 'love', mature: true },
    { id: 'p3', text: 'Two ___ and ___', blanks: 2, theme: 'student', mature: false },
  ],
  answers: [
    { id: 'a1', text: 'mild', theme: 'family', mature: false },
    { id: 'a2', text: 'spicy', theme: 'love', mature: true },
    { id: 'a3', text: 'campus', theme: 'student', mature: false },
    { id: 'a4', text: 'traffic', theme: 'dhaka', mature: false },
  ],
  rishtaQuestions: [],
  dares: [],
};
const withDeck = (patch = {}) => makeSettings({ deckLanguage: 'en', decks: { en: mature }, ...patch });

describe('Test deck', () => {
  it('Test deck: each language has 10 prompts and 30 answers, all one-blank, none mature', () => {
    for (const lang of ['en', 'bn'] as const) {
      const d = TEST_DECKS[lang];
      expect(d.prompts).toHaveLength(10);
      expect(d.answers).toHaveLength(30);
      expect(d.prompts.every((p) => p.blanks === 1 && !p.mature)).toBe(true);
      expect(d.answers.every((a) => !a.mature)).toBe(true);
      expect(new Set([...d.prompts, ...d.answers].map((c) => c.id)).size).toBe(40);
    }
  });

  it('Test deck: Bangla and English are separate decks with their own text', () => {
    expect(TEST_DECKS.en.prompts[0]?.text).toBe('Ammu checked my phone and found ___.');
    expect(TEST_DECKS.bn.prompts[0]?.text).toBe('আম্মু আমার ফোন চেক করে পেল ___।');
    const g = new Game({ deckLanguage: 'bn' });
    const all = [...g.state.players.flatMap((p) => p.hand.map((c) => c.id)), g.round.prompt.id];
    expect(all.every((id) => id.startsWith('bn-'))).toBe(true);
  });

  it('Test deck: covers 3 players with 7 cards each', () => {
    const g = new Game({}, 3);
    expect(g.state.players.map((p) => p.hand.length)).toEqual([7, 7, 7]);
  });

  it('Test deck: every theme has cards in both languages', () => {
    for (const lang of ['en', 'bn'] as const) {
      for (const theme of ['family', 'student', 'dhaka', 'love'] as const) {
        expect(TEST_DECKS[lang].prompts.concat(TEST_DECKS[lang].answers as never).some((c) => c.theme === theme)).toBe(true);
      }
    }
  });
});

describe('Cards and decks', () => {
  it('Cards and decks: Family friendly keeps mature cards out, and turning it off unlocks them', () => {
    const safe = allowedCards(withDeck({ familyFriendly: true }));
    expect(safe.prompts.map((p) => p.id)).toEqual(['p1', 'p3']);
    expect(safe.answers.map((a) => a.id)).toEqual(['a1', 'a3', 'a4']);
    const spicy = allowedCards(withDeck({ familyFriendly: false }));
    expect(spicy.prompts.map((p) => p.id)).toEqual(['p1', 'p2', 'p3']);
    expect(spicy.answers.map((a) => a.id)).toEqual(['a1', 'a2', 'a3', 'a4']);
  });

  it('Cards and decks: themes can be any mix', () => {
    const s = allowedCards(withDeck({ familyFriendly: false, themes: ['love', 'dhaka'] }));
    expect(s.answers.map((a) => a.id)).toEqual(['a2', 'a4']);
    expect(s.prompts.map((p) => p.id)).toEqual(['p2']);
  });

  it('Cards and decks: Family friendly does not filter custom cards', () => {
    const s = allowedCards(withDeck({ familyFriendly: true, themes: ['family'], customAnswers: ['my spicy one'], customPrompts: ['Custom ___'] }));
    expect(s.answers.map((a) => a.text)).toContain('my spicy one');
    expect(s.prompts.map((p) => p.text)).toContain('Custom ___');
  });

  it('Cards and decks: card source is built-in, custom or both', () => {
    const custom = { customAnswers: ['c1', 'c2'], customPrompts: ['Cp ___'] };
    const both = allowedCards(withDeck(custom));
    expect(both.answers).toHaveLength(3 + 2);
    const builtIn = allowedCards(withDeck({ ...custom, cardSource: 'built-in' }));
    expect(builtIn.answers.every((a) => !a.custom)).toBe(true);
    const only = allowedCards(withDeck({ ...custom, cardSource: 'custom' }));
    expect(only.answers.map((a) => a.text)).toEqual(['c1', 'c2']);
    expect(only.prompts.map((p) => p.text)).toEqual(['Cp ___']);
  });

  it('Cards and decks: the host can remove any card', () => {
    const s = allowedCards(withDeck({ removedCardIds: ['a1', 'p1'] }));
    expect(s.answers.map((a) => a.id)).not.toContain('a1');
    expect(s.prompts.map((p) => p.id)).not.toContain('p1');
  });

  it('Cards and decks: removing a card mid-game takes it out of piles and hands', () => {
    const g = new Game({}, 3);
    const gone = g.hand(g.state.players[0]!.id)[0]!.id;
    g.do({ type: 'removeCard', cardId: gone });
    const everywhere = [
      ...g.state.players.flatMap((p) => p.hand),
      ...g.state.answers.draw,
      ...g.state.answers.discard,
    ];
    expect(everywhere.some((c) => c.id === gone)).toBe(false);
    expect(g.state.players.every((p) => p.hand.length === 7)).toBe(true);
  });

  it('Two-blank prompts: counted from the blanks in the text, custom ones too', () => {
    expect(countBlanks('One ___ here')).toBe(1);
    expect(countBlanks('One ___ and two ___')).toBe(2);
    expect(countBlanks('No blank at all')).toBe(1);
    const s = allowedCards(makeSettings({ deckLanguage: 'en', cardSource: 'custom', customPrompts: ['A ___ and a ___'] }));
    expect(s.prompts[0]?.blanks).toBe(2);
  });

  it('Two-blank prompts: about 1 in 10, and the host can turn them off', () => {
    const rng = createRng(3);
    const prompts = [
      ...Array.from({ length: 90 }, (_, i) => ({ id: `o${i}`, text: 'one ___', blanks: 1 as const, theme: null, mature: false, custom: false })),
      ...Array.from({ length: 90 }, (_, i) => ({ id: `t${i}`, text: 'two ___ ___', blanks: 2 as const, theme: null, mature: false, custom: false })),
    ];
    let two = 0;
    const n = 1000;
    for (let i = 0; i < n; i++) {
      const pile = newPile(prompts, rng);
      if (drawPrompt(pile, rng, true)?.blanks === 2) two++;
    }
    expect(two / n).toBeGreaterThan(TWO_BLANK_CHANCE - 0.04);
    expect(two / n).toBeLessThan(TWO_BLANK_CHANCE + 0.04);
    for (let i = 0; i < 200; i++) expect(drawPrompt(newPile(prompts, rng), rng, false)?.blanks).toBe(1);
    const off = allowedCards(withDeck({ twoBlankPrompts: false, familyFriendly: false }));
    expect(off.prompts.every((p) => p.blanks === 1)).toBe(true);
  });

  it('Two-blank prompts: a two-blank prompt needs two cards, and one is refused', () => {
    const two: Deck = { ...mature, prompts: [{ id: 'p', text: 'A ___ and a ___', blanks: 2, theme: null, mature: false }] };
    const g = new Game({ decks: { en: two }, twoBlankPrompts: true, customAnswers: Array.from({ length: 12 }, (_, i) => `c${i}`) }, 3);
    const p = g.answerers[0]!;
    const [a, b] = g.hand(p);
    expect(() => g.do({ type: 'submit', playerId: p, plays: [{ card: a!.id }] })).toThrow(/2 card/);
    expect(() => g.do({ type: 'submit', playerId: p, plays: [{ card: a!.id }, { card: a!.id }] })).toThrow(/twice/);
    g.do({ type: 'submit', playerId: p, plays: [{ card: a!.id }, { own: 'my own' }] });
    expect(g.round.submissions[p]?.slots).toHaveLength(2);
    void b;
  });

  it('Test deck: played cards are reshuffled when the deck runs out', () => {
    const rng = createRng(5);
    const pile = newPile([1, 2, 3], rng);
    const seen = new Set<number>();
    for (let i = 0; i < 3; i++) seen.add(drawCard(pile, rng)!);
    expect(seen.size).toBe(3);
    expect(drawCard(pile, rng)).toBeNull();
    pile.discard.push(...seen);
    expect(drawCard(pile, rng)).not.toBeNull();
    expect(pile.discard).toEqual([]);
  });

  it('Test deck: a long game on the 30-answer deck keeps refilling hands from reshuffled cards', () => {
    const g = new Game({ gameEnd: { kind: 'endless' } }, 3, 11);
    for (let i = 0; i < 20; i++) {
      g.playRound().nextRound();
      expect(g.state.players.every((p) => p.hand.length === 7)).toBe(true);
      const all = [...g.state.players.flatMap((p) => p.hand), ...g.state.answers.draw, ...g.state.answers.discard];
      expect(new Set(all.map((c) => c.id)).size).toBe(all.length);
    }
  });
});
