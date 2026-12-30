import type { EngineContext, PlayerId } from '@tamasha/core';
import { dealHands, discardCards, removeFromHand } from './deal';
import { allowedCards, drawCard, drawPrompt, newPile } from './deck';
import { resolveRound, startReveal } from './judging';
import { addScore } from './scoring';
import { mergeSettings } from './settings';
import type { MurubbiState } from './state';
import {
  ASHCHE_MS,
  MAX_OWN_LENGTH,
  SUBMIT_MS_BLANK_BONUS,
  player,
  present,
  requireNotPaused,
  requirePhase,
  requireRound,
} from './state';
import { applyTwist } from './twist-effects';
import { enabledTwists, nextTwistGap } from './twists';
import type { AnswerCard, Play, PlayerState, RoundState, Slot, TwistId } from './types';

/** Spec, "Turn rules": the first Murubbi is random, then the role follows join order. */
export function nextInRotation(s: MurubbiState, candidates: readonly PlayerState[], ctx: EngineContext): PlayerState | null {
  if (candidates.length === 0) return null;
  if (s.lastMurubbiId === null) return candidates[ctx.rng.int(candidates.length)] as PlayerState;
  const from = Math.max(0, s.players.findIndex((p) => p.id === s.lastMurubbiId));
  for (let step = 1; step <= s.players.length; step++) {
    const p = s.players[(from + step) % s.players.length] as PlayerState;
    if (candidates.some((c) => c.id === p.id)) return p;
  }
  return null;
}

/** Who judges next, if the game goes on (for "who judges next" on the TV). */
export function upcomingMurubbi(s: MurubbiState): PlayerId | null {
  if (s.settings.judging !== 'murubbi' || s.lastMurubbiId === null) return null;
  const from = s.players.findIndex((p) => p.id === s.lastMurubbiId);
  const ps = present(s);
  for (let step = 1; step <= s.players.length; step++) {
    const p = s.players[(from + step) % s.players.length] as PlayerState;
    if (ps.some((c) => c.id === p.id)) return p.id;
  }
  return null;
}

/** Rebuild the piles after card settings changed. Cards in hands stay unless the new settings drop them. */
export function rebuildPiles(s: MurubbiState, ctx: EngineContext): void {
  const { prompts, answers } = allowedCards(s.settings);
  const allowed = new Set(answers.map((c) => c.id));
  for (const p of s.players) p.hand = p.hand.filter((c) => allowed.has(c.id));
  const held = new Set(s.players.flatMap((p) => p.hand.map((c) => c.id)));
  const inRound = new Set([s.round?.prompt.id]);
  s.answers = newPile(answers.filter((c) => !held.has(c.id)), ctx.rng);
  s.prompts = newPile(prompts.filter((c) => !inRound.has(c.id)), ctx.rng);
}

const CARD_SETTINGS = ['themes', 'familyFriendly', 'cardSource', 'removedCardIds', 'customPrompts', 'customAnswers', 'twoBlankPrompts'] as const;

/** Spec, "Settings screen": changes apply from the next round. */
export function applyPendingSettings(s: MurubbiState, ctx: EngineContext): void {
  if (!s.pendingSettings) return;
  const before = s.settings;
  s.settings = mergeSettings(before, s.pendingSettings);
  s.pendingSettings = null;
  if (CARD_SETTINGS.some((k) => JSON.stringify(before[k]) !== JSON.stringify(s.settings[k]))) rebuildPiles(s, ctx);
}

function timerMs(s: MurubbiState): number | null {
  return s.settings.answerTimer === null ? null : s.settings.answerTimer * 1000;
}

/** Spec, "Each round" step 1: a prompt appears and everyone but the Murubbi gets to answer. */
export function startRound(s: MurubbiState, ctx: EngineContext): void {
  applyPendingSettings(s, ctx);
  const sudden = s.suddenDeath !== null;
  s.roundNumber += 1;
  dealHands(s, ctx);
  const ps = present(s);

  let murubbi: PlayerState | null = null;
  let participants: PlayerState[];
  if (sudden) {
    // Sudden death: the tied leaders answer, a Murubbi who is not tied judges. If everybody is tied, they vote.
    const tied = ps.filter((p) => (s.suddenDeath as PlayerId[]).includes(p.id));
    murubbi = nextInRotation(s, ps.filter((p) => !tied.includes(p)), ctx);
    participants = tied;
  } else if (s.settings.judging === 'murubbi') {
    murubbi = nextInRotation(s, ps, ctx);
    participants = ps.filter((p) => p !== murubbi);
  } else {
    participants = ps;
  }

  // One phone: turns go round the table starting after the Murubbi.
  const order = s.players.filter((p) => participants.includes(p));
  const startAt = murubbi ? Math.max(0, order.findIndex((p) => s.players.indexOf(p) > s.players.indexOf(murubbi as PlayerState))) : 0;
  const turnOrder = order.slice(startAt).concat(order.slice(0, startAt)).map((p) => p.id);

  const prompt = drawPrompt(s.prompts, ctx.rng, s.settings.twoBlankPrompts);
  if (!prompt) throw new Error('Out of prompts.');
  const ms = timerMs(s);
  const round: RoundState = {
    number: s.roundNumber,
    suddenDeath: sudden,
    prompt,
    murubbiId: murubbi?.id ?? null,
    participants: participants.map((p) => p.id),
    turnOrder,
    submissions: {},
    missed: [],
    shamed: [],
    ghushed: [],
    blankOpenedBy: [],
    innocentSwapped: [],
    deadline: ms === null ? null : ctx.now + ms,
    heckleAt: null,
    twist: null,
    aunty: null,
    blackout: false,
    exposed: null,
    rishtaQuestion: null,
    answers: null,
    revealed: 0,
    votes: {},
    winners: [],
    nalish: null,
    writersRevealed: false,
    rishta: null,
    deltas: {},
  };
  s.round = round;
  s.phase = 'submitting';

  // Surprise twists: at most one a round, spaced by the frequency setting with a little randomness.
  if (!sudden && s.settings.twists.enabled) {
    s.twistsIn -= 1;
    if (s.twistsIn <= 0) {
      const options = enabledTwists(s.settings);
      const fresh = options.filter((t) => t !== s.lastTwist);
      const pool = fresh.length > 0 ? fresh : options;
      while (pool.length > 0) {
        const [id] = pool.splice(ctx.rng.int(pool.length), 1) as [TwistId];
        if (applyTwist(s, ctx, id)) {
          s.twistsIn = nextTwistGap(s.settings.twists.frequency, ctx.rng);
          break;
        }
      }
    }
  }
}

export function isResolved(round: RoundState, id: PlayerId): boolean {
  return round.submissions[id] !== undefined || round.missed.includes(id);
}

/** Participants still choosing: connected, no answer and no missed timer. */
export function pendingSubmitters(s: MurubbiState): PlayerId[] {
  const round = requireRound(s);
  return round.participants.filter((id) => !isResolved(round, id) && player(s, id).status === 'active');
}

/** One phone: whose turn it is. */
export function currentTurn(s: MurubbiState): PlayerId | null {
  const round = requireRound(s);
  const pending = pendingSubmitters(s);
  return round.turnOrder.find((id) => pending.includes(id)) ?? null;
}

function requireSubmitter(s: MurubbiState, id: PlayerId): { round: RoundState; p: PlayerState } {
  requireNotPaused(s);
  requirePhase(s, 'submitting');
  const round = requireRound(s);
  const p = player(s, id);
  if (p.status !== 'active' || !round.participants.includes(id)) throw new Error('You are not answering this round.');
  if (isResolved(round, id) && round.submissions[id] === undefined) throw new Error('You missed the timer this round.');
  if (s.settings.mode === 'one-phone' && currentTurn(s) !== id) throw new Error('It is not your turn.');
  return { round, p };
}

function parsePlays(s: MurubbiState, p: PlayerState, round: RoundState, plays: readonly Play[], refund: number): Slot[] {
  if (plays.length !== round.prompt.blanks) throw new Error(`This prompt needs ${round.prompt.blanks} card(s).`);
  const slots: Slot[] = [];
  const used = new Set<string>();
  let own = 0;
  for (const play of plays) {
    if ('card' in play) {
      const card = p.hand.find((c) => c.id === play.card);
      if (!card) throw new Error('That card is not in your hand.');
      if (used.has(card.id)) throw new Error('You cannot play the same card twice.');
      used.add(card.id);
      slots.push({ kind: 'card', card });
    } else {
      const text = play.own.trim();
      if (text.length === 0 || text.length > MAX_OWN_LENGTH) throw new Error(`Write 1-${MAX_OWN_LENGTH} characters.`);
      own += 1;
      slots.push({ kind: 'own', text });
    }
  }
  const quota = s.settings.writeYourOwn;
  if (quota !== null && p.ownUsed - refund + own > quota) throw new Error('You have used all your write-your-own answers.');
  return slots;
}

const ownCount = (slots: readonly Slot[]) => slots.filter((sl) => sl.kind === 'own').length;

/** Spec, "Each round" step 2: one card, or two for a two-blank prompt, or your own words. */
export function submit(s: MurubbiState, ctx: EngineContext, id: PlayerId, plays: readonly Play[]): void {
  const { round, p } = requireSubmitter(s, id);
  if (round.submissions[id]) throw new Error('You already answered.');
  const slots = parsePlays(s, p, round, plays, 0);
  p.ownUsed += ownCount(slots);
  round.submissions[id] = { playerId: id, slots, bribed: round.ghushed.includes(id) };
  progress(s, ctx);
}

/** Spec, "Turn rules": once per game, swap up to 3 cards before submitting. */
export function swap(s: MurubbiState, ctx: EngineContext, id: PlayerId, cardIds: readonly string[]): void {
  const { round, p } = requireSubmitter(s, id);
  if (round.submissions[id]) throw new Error('Swap before you submit.');
  if (p.swapUsed) throw new Error('You already used your swap.');
  const unique = [...new Set(cardIds)];
  if (unique.length < 1 || unique.length > 3) throw new Error('Swap 1 to 3 cards.');
  if (!unique.every((cid) => p.hand.some((c) => c.id === cid))) throw new Error('That card is not in your hand.');
  const fresh: AnswerCard[] = [];
  for (let i = 0; i < unique.length; i++) {
    const c = drawCard(s.answers, ctx.rng);
    if (c) fresh.push(c);
  }
  if (fresh.length < unique.length) {
    s.answers.draw.push(...fresh);
    throw new Error('Not enough cards left to swap.');
  }
  const old = unique.map((cid) => removeFromHand(p, cid) as AnswerCard);
  p.hand.push(...fresh);
  discardCards(s, old);
  p.swapUsed = true;
}

/**
 * Spec, "Player moves": pay 1 point to mark your answer with a bribe the
 * Murubbi can see. The point is paid when the writer is revealed, so scores on
 * screen never show who paid.
 */
export function ghush(s: MurubbiState, _ctx: EngineContext, id: PlayerId): void {
  const { round, p } = requireSubmitter(s, id);
  if (round.murubbiId === null || round.suddenDeath) throw new Error('Ghush is off when the group votes.');
  if (round.ghushed.includes(id)) throw new Error('You already bribed this round.');
  if (p.score < 1) throw new Error('Ghush needs at least 1 point.');
  const limit = s.settings.moveLimit;
  if (limit !== null && p.ghushUsed >= limit) throw new Error('You have used Ghush the most times you can.');
  p.ghushUsed += 1;
  round.ghushed.push(id);
  const sub = round.submissions[id];
  if (sub) sub.bribed = true;
}

/** Spec, "Screen flow (one phone)" step 5: opening the blank card adds 30 seconds to the turn timer. */
export function openBlank(s: MurubbiState, _ctx: EngineContext, id: PlayerId): void {
  const { round } = requireSubmitter(s, id);
  if (s.settings.mode !== 'one-phone') throw new Error('The blank card timer bonus is for one phone.');
  if (round.blankOpenedBy.includes(id)) throw new Error('You already opened the blank card.');
  round.blankOpenedBy.push(id);
  if (round.deadline !== null) round.deadline += SUBMIT_MS_BLANK_BONUS;
}

/** Murubbi Ashche!: after the cough, swap your answer for an innocent card. */
export function innocentSwap(s: MurubbiState, _ctx: EngineContext, id: PlayerId, plays: readonly Play[]): void {
  requireNotPaused(s);
  requirePhase(s, 'ashche');
  const round = requireRound(s);
  const sub = round.submissions[id];
  if (!sub) throw new Error('You have no answer to swap.');
  if (round.innocentSwapped.includes(id)) throw new Error('You already swapped.');
  const p = player(s, id);
  const slots = parsePlays(s, p, round, plays, ownCount(sub.slots));
  p.ownUsed += ownCount(slots) - ownCount(sub.slots);
  sub.slots = slots;
  round.innocentSwapped.push(id);
}

/** Spec, "Missed timer": random card plays (default), skip, public shaming, lose a point. */
function missTimer(s: MurubbiState, ctx: EngineContext, ids: readonly PlayerId[]): void {
  const round = requireRound(s);
  const how = s.settings.missedTimer;
  for (const id of ids) {
    round.missed.push(id);
    const p = player(s, id);
    if (how === 'random-card') {
      const pool = p.hand.slice();
      if (pool.length >= round.prompt.blanks) {
        const cards = ctx.rng.shuffle(pool).slice(0, round.prompt.blanks);
        round.submissions[id] = {
          playerId: id,
          slots: cards.map((card): Slot => ({ kind: 'card', card })),
          bribed: round.ghushed.includes(id),
        };
      }
    } else if (how === 'shame') {
      round.shamed.push(id);
    } else if (how === 'lose-point') {
      const actual = addScore(s, id, -1);
      round.deltas[id] = (round.deltas[id] ?? 0) + actual;
    }
  }
}

/** After any change in who is still choosing. */
function progress(s: MurubbiState, ctx: EngineContext): void {
  if (s.phase !== 'submitting') return;
  if (pendingSubmitters(s).length === 0) {
    closeSubmitting(s, ctx);
    return;
  }
  // One phone: each turn gets its own timer.
  const round = requireRound(s);
  const ms = timerMs(s);
  if (s.settings.mode === 'one-phone' && ms !== null) round.deadline = ctx.now + ms;
}

export function checkSubmitting(s: MurubbiState, ctx: EngineContext): void {
  progress(s, ctx);
}

/** Everyone is in (or out). Murubbi Ashche! gets its five seconds, then the answers are shuffled. */
function closeSubmitting(s: MurubbiState, ctx: EngineContext): void {
  const round = requireRound(s);
  round.deadline = null;
  if (round.twist === 'murubbi-ashche' && Object.keys(round.submissions).length > 0) {
    s.phase = 'ashche';
    round.deadline = ctx.now + ASHCHE_MS;
    return;
  }
  startReveal(s, ctx);
}

/** Time passes: the answer timer and the Murubbi Ashche! window. */
export function tickSubmitting(s: MurubbiState, ctx: EngineContext): void {
  const round = requireRound(s);
  if (round.deadline === null || ctx.now < round.deadline) return;
  if (s.phase === 'ashche') {
    startReveal(s, ctx);
    return;
  }
  if (s.settings.mode === 'one-phone') {
    const turn = currentTurn(s);
    if (turn) missTimer(s, ctx, [turn]);
  } else {
    missTimer(s, ctx, pendingSubmitters(s));
  }
  progress(s, ctx);
}

/** Resolve a round that ended with nothing to judge. Exposed for the host's skip controls. */
export function endRoundEmpty(s: MurubbiState, ctx: EngineContext): void {
  resolveRound(s, ctx);
}
