import type { Rng } from '@tamasha/core';
import type { MurubbiSettings } from './settings';
import { TEST_DECKS } from './test-deck';
import type { AnswerCard, Deck, PromptCard } from './types';

/** A draw pile with a discard pile. Played cards are reshuffled when the draw pile runs out. */
export interface Pile<T> {
  draw: T[];
  discard: T[];
}

export const TWO_BLANK_CHANCE = 0.1;

const BLANK = /_{3,}/g;

/** Spec, "Two-blank prompts": count the blanks in a custom prompt (1 or 2). */
export function countBlanks(text: string): 1 | 2 {
  const n = (text.match(BLANK) ?? []).length;
  return n >= 2 ? 2 : 1;
}

export function getDeck(settings: MurubbiSettings): Deck {
  if (!settings.deckLanguage) throw new Error('Choose a deck language before every game.');
  return settings.decks[settings.deckLanguage] ?? TEST_DECKS[settings.deckLanguage];
}

export function customPromptCards(settings: MurubbiSettings): PromptCard[] {
  return settings.customPrompts.map((text, i) => ({
    id: `custom-p-${i + 1}`,
    text,
    blanks: countBlanks(text),
    theme: null,
    mature: false,
    custom: true,
  }));
}

export function customAnswerCards(settings: MurubbiSettings): AnswerCard[] {
  return settings.customAnswers.map((text, i) => ({
    id: `custom-a-${i + 1}`,
    text,
    theme: null,
    mature: false,
    custom: true,
  }));
}

/**
 * Every card the settings allow (spec, "Cards and decks"). Built-in cards obey
 * themes and Family friendly; custom cards are never filtered by those.
 */
export function allowedCards(settings: MurubbiSettings): { prompts: PromptCard[]; answers: AnswerCard[] } {
  const deck = getDeck(settings);
  const removed = new Set(settings.removedCardIds);
  const builtIn = (c: { theme: string | null; mature: boolean }) =>
    (c.theme === null || (settings.themes as string[]).includes(c.theme)) && (!settings.familyFriendly || !c.mature);

  let prompts: PromptCard[] = [];
  let answers: AnswerCard[] = [];
  if (settings.cardSource !== 'custom') {
    prompts = prompts.concat(deck.prompts.filter(builtIn).map((c) => ({ ...c, custom: false })));
    answers = answers.concat(deck.answers.filter(builtIn).map((c) => ({ ...c, custom: false })));
  }
  if (settings.cardSource !== 'built-in') {
    prompts = prompts.concat(customPromptCards(settings));
    answers = answers.concat(customAnswerCards(settings));
  }
  if (!settings.twoBlankPrompts) prompts = prompts.filter((p) => p.blanks === 1);
  return {
    prompts: prompts.filter((c) => !removed.has(c.id)),
    answers: answers.filter((c) => !removed.has(c.id)),
  };
}

export function newPile<T>(cards: readonly T[], rng: Rng): Pile<T> {
  return { draw: rng.shuffle(cards), discard: [] };
}

/** Take the next card, reshuffling played cards back in when the draw pile is empty. */
export function drawCard<T>(pile: Pile<T>, rng: Rng): T | null {
  if (pile.draw.length === 0 && pile.discard.length > 0) {
    pile.draw = rng.shuffle(pile.discard);
    pile.discard = [];
  }
  return pile.draw.pop() ?? null;
}

/**
 * Draw the next prompt. About 1 in 10 prompts needs two cards: when the dice
 * say so and one exists, a two-blank prompt is taken; otherwise a one-blank.
 */
export function drawPrompt(pile: Pile<PromptCard>, rng: Rng, allowTwoBlank: boolean): PromptCard | null {
  if (pile.draw.length === 0 && pile.discard.length > 0) {
    pile.draw = rng.shuffle(pile.discard);
    pile.discard = [];
  }
  if (pile.draw.length === 0) return null;
  const wantBlanks = allowTwoBlank && rng.next() < TWO_BLANK_CHANCE ? 2 : 1;
  let at = -1;
  for (let i = pile.draw.length - 1; i >= 0; i--) {
    if ((pile.draw[i] as PromptCard).blanks === wantBlanks) {
      at = i;
      break;
    }
  }
  if (at === -1) at = pile.draw.length - 1;
  return pile.draw.splice(at, 1)[0] ?? null;
}

/** Problems with the chosen cards for this many players; empty means playable. */
export function cardPoolErrors(settings: MurubbiSettings, players: number): string[] {
  const cards = allowedCards(settings);
  const errors: string[] = [];
  if (cards.prompts.length === 0) errors.push('The chosen cards have no prompts.');
  if (cards.answers.length < players * 2) errors.push('The chosen cards have too few answers.');
  return errors;
}
