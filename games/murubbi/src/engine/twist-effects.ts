import type { EngineContext } from '@tamasha/core';
import { discardCards, removeFromHand } from './deal';
import { drawCard, getDeck } from './deck';
import type { MurubbiState } from './state';
import { player, present, requireRound } from './state';
import type { AnswerCard, Slot, TwistId } from './types';

/**
 * Put a twist into the current round (spec, "Surprise twists"). Returns false,
 * and leaves the round untouched, when the twist cannot happen right now.
 */
export function applyTwist(s: MurubbiState, ctx: EngineContext, id: TwistId): boolean {
  const round = requireRound(s);
  const ps = present(s);
  switch (id) {
    case 'murubbi-ashche':
      if (round.murubbiId === null) return false;
      break;
    case 'pasher-basar-aunty': {
      const cards: AnswerCard[] = [];
      for (let i = 0; i < round.prompt.blanks; i++) {
        const c = drawCard(s.answers, ctx.rng);
        if (c) cards.push(c);
      }
      if (cards.length < round.prompt.blanks) {
        s.answers.draw.push(...cards);
        return false;
      }
      round.aunty = cards.map((card): Slot => ({ kind: 'card', card }));
      break;
    }
    case 'current-gese':
      round.blackout = true;
      break;
    case 'mehman-ashche': {
      // Every hand passes to the left: the next player in join order.
      if (ps.length < 2) return false;
      const hands = ps.map((p) => p.hand);
      ps.forEach((p, i) => {
        p.hand = hands[(i - 1 + ps.length) % ps.length] as AnswerCard[];
      });
      break;
    }
    case 'choto-bhai': {
      const candidates = round.participants
        .map((pid) => player(s, pid))
        .filter((p) => p.status === 'active' && p.hand.length > round.prompt.blanks);
      if (candidates.length === 0) return false;
      const victim = candidates[ctx.rng.int(candidates.length)] as (typeof candidates)[number];
      const card = victim.hand[ctx.rng.int(victim.hand.length)] as AnswerCard;
      removeFromHand(victim, card.id);
      discardCards(s, [card]);
      round.exposed = { playerId: victim.id, card };
      break;
    }
    case 'bua': {
      for (const p of ps) {
        if (p.hand.length === 0) continue;
        const incoming = drawCard(s.answers, ctx.rng);
        if (!incoming) break;
        const at = ctx.rng.int(p.hand.length);
        const [out] = p.hand.splice(at, 1, incoming);
        if (out) discardCards(s, [out]);
      }
      break;
    }
    case 'rishta-uncle': {
      const qs = getDeck(s.settings).rishtaQuestions;
      round.rishtaQuestion = qs.length > 0 ? (qs[ctx.rng.int(qs.length)] as string) : null;
      break;
    }
  }
  round.twist = id;
  s.lastTwist = id;
  return true;
}
