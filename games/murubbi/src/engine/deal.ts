import type { EngineContext } from '@tamasha/core';
import { drawCard } from './deck';
import { handSizeOf } from './settings';
import type { MurubbiState } from './state';
import { present } from './state';
import type { AnswerCard, PlayerState } from './types';

/** Fill every present hand up to the hand size, one card at a time round the table. */
export function dealHands(s: MurubbiState, ctx: EngineContext): void {
  const size = handSizeOf(s.settings);
  const ps = present(s);
  for (;;) {
    let dealt = false;
    for (const p of ps) {
      if (p.hand.length >= size) continue;
      const card = drawCard(s.answers, ctx.rng);
      if (!card) return;
      p.hand.push(card);
      dealt = true;
    }
    if (!dealt) return;
  }
}

export function discardCards(s: MurubbiState, cards: readonly AnswerCard[]): void {
  s.answers.discard.push(...cards);
}

export function removeFromHand(p: PlayerState, cardId: string): AnswerCard | null {
  const at = p.hand.findIndex((c) => c.id === cardId);
  if (at === -1) return null;
  return p.hand.splice(at, 1)[0] ?? null;
}
