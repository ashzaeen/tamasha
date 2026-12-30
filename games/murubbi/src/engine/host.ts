import type { EngineContext, PlayerId } from '@tamasha/core';
import { drawCard, drawPrompt, getDeck } from './deck';
import { discardCards } from './deal';
import { dealHands } from './deal';
import { endConditionMet, evaluateEnd } from './judging';
import { pauseGame, resumeGame, settle } from './membership';
import { addScore, leaders, lowest } from './scoring';
import { LOCKED_MID_GAME, applyPreset, deepMerge, mergeSettings, validateSettings } from './settings';
import type { DeepPartial, MurubbiSettings, PresetId } from './settings';
import type { MurubbiState } from './state';
import { player, requireNotPaused, requireRound } from './state';
import { applyTwist } from './twist-effects';
import { twistAvailable } from './twists';
import type { AnswerCard, TwistId } from './types';

/** Clear everything players did this round so it can be played again. Cards never left the hands. */
function clearRound(s: MurubbiState, ctx: EngineContext): void {
  const round = requireRound(s);
  if (round.writersRevealed) throw new Error('The round is already scored.');
  for (const sub of Object.values(round.submissions)) {
    player(s, sub.playerId).ownUsed -= sub.slots.filter((x) => x.kind === 'own').length;
  }
  for (const id of round.ghushed) {
    const p = player(s, id);
    p.ghushUsed = Math.max(0, p.ghushUsed - 1);
  }
  round.submissions = {};
  round.missed = [];
  round.shamed = [];
  round.ghushed = [];
  round.blankOpenedBy = [];
  round.innocentSwapped = [];
  round.answers = null;
  round.revealed = 0;
  round.votes = {};
  round.winners = [];
  round.nalish = null;
  round.heckleAt = null;
  const ms = s.settings.answerTimer;
  round.deadline = ms === null ? null : ctx.now + ms * 1000;
  s.phase = 'submitting';
}

/** Host: play this round again from the start (same prompt, same Murubbi). */
export function restartRound(s: MurubbiState, ctx: EngineContext): void {
  requireNotPaused(s);
  if (s.phase === 'result' || s.phase === 'over' || s.phase === 'rishta') throw new Error('The round is already scored.');
  clearRound(s, ctx);
}

/** Host: swap this round's prompt for a new one. */
export function skipPrompt(s: MurubbiState, ctx: EngineContext): void {
  requireNotPaused(s);
  const round = requireRound(s);
  if (s.phase === 'result' || s.phase === 'over' || s.phase === 'rishta') throw new Error('The round is already scored.');
  clearRound(s, ctx);
  s.prompts.discard.push(round.prompt);
  const next = drawPrompt(s.prompts, ctx.rng, s.settings.twoBlankPrompts);
  if (!next) throw new Error('Out of prompts.');
  round.prompt = next;
  if (round.aunty) {
    // Aunty's extra card has to match the new prompt.
    discardCards(s, round.aunty.flatMap((sl) => (sl.kind === 'card' ? [sl.card] : [])));
    const cards: AnswerCard[] = [];
    for (let i = 0; i < next.blanks; i++) {
      const c = drawCard(s.answers, ctx.rng);
      if (c) cards.push(c);
    }
    round.aunty = cards.map((card) => ({ kind: 'card' as const, card }));
  }
}

/** Host: add time to the clock (or to the paused clock). */
export function extendTimer(s: MurubbiState, ms: number): void {
  const round = requireRound(s);
  if (!(ms > 0)) throw new Error('Add a positive amount of time.');
  if (s.pause && s.pause.remaining !== null) s.pause.remaining += ms;
  else if (round.deadline !== null) round.deadline += ms;
  else throw new Error('There is no timer running.');
}

export function adjustScore(s: MurubbiState, id: PlayerId, delta: number): void {
  if (!Number.isInteger(delta)) throw new Error('Adjust by whole points.');
  addScore(s, id, delta);
}

/** Host: fire a twist now, before anyone has answered. */
export function fireTwist(s: MurubbiState, ctx: EngineContext, id: TwistId): void {
  requireNotPaused(s);
  const round = requireRound(s);
  if (s.phase !== 'submitting' || Object.keys(round.submissions).length > 0) throw new Error('Fire a twist before anyone answers.');
  if (round.twist) throw new Error('This round already has a twist.');
  if (round.suddenDeath) throw new Error('No twists in sudden death.');
  if (!twistAvailable(id, s.settings)) throw new Error('That twist is not available in this mode.');
  if (!applyTwist(s, ctx, id)) throw new Error('That twist cannot happen right now.');
}

/** Host: take a card out of the game for good. */
export function removeCard(s: MurubbiState, ctx: EngineContext, cardId: string): void {
  if (!s.settings.removedCardIds.includes(cardId)) s.settings.removedCardIds.push(cardId);
  s.answers.draw = s.answers.draw.filter((c) => c.id !== cardId);
  s.answers.discard = s.answers.discard.filter((c) => c.id !== cardId);
  s.prompts.draw = s.prompts.draw.filter((c) => c.id !== cardId);
  s.prompts.discard = s.prompts.discard.filter((c) => c.id !== cardId);
  const inPlay = new Set(Object.values(s.round?.submissions ?? {}).flatMap((x) => x.slots.flatMap((sl) => (sl.kind === 'card' ? [sl.card.id] : []))));
  for (const p of s.players) if (!inPlay.has(cardId)) p.hand = p.hand.filter((c) => c.id !== cardId);
  dealHands(s, ctx);
}

/** Spec, "Settings screen": anything but mode and language, applied from the next round. */
export function updateSettings(s: MurubbiState, changes: DeepPartial<MurubbiSettings>): void {
  for (const k of LOCKED_MID_GAME) {
    if (k in changes && JSON.stringify((changes as any)[k]) !== JSON.stringify(s.settings[k])) {
      throw new Error(`"${k}" cannot change mid-game.`);
    }
  }
  const merged = mergeSettings(mergeSettings(s.settings, (s.pendingSettings ?? {}) as DeepPartial<MurubbiSettings>), changes);
  const errors = validateSettings(merged);
  if (errors.length > 0) throw new Error(errors[0]);
  s.pendingSettings = deepMerge(s.pendingSettings ?? {}, changes);
}

export function choosePreset(s: MurubbiState, id: PresetId): void {
  const next = applyPreset(mergeSettings(s.settings, (s.pendingSettings ?? {}) as DeepPartial<MurubbiSettings>), id);
  updateSettings(s, next);
}

/** Host: end the game now. Whoever leads wins. */
export function endGame(s: MurubbiState): void {
  if (s.phase === 'over') throw new Error('The game is over.');
  const top = leaders(s) as PlayerId[];
  s.suddenDeath = null;
  s.result = { winnerIds: top, loserIds: lowest(s).filter((id) => !top.includes(id as PlayerId)) as PlayerId[], dare: null };
  s.phase = 'over';
}

/** Spec, "Ending and edge cases": the winner picks a harmless dare for the loser. */
export function chooseDare(s: MurubbiState, by: PlayerId, dare: number): void {
  if (s.phase !== 'over' || !s.result) throw new Error('The game is not over.');
  if (!s.result.winnerIds.includes(by)) throw new Error('Only a winner picks the dare.');
  const dares = getDeck(s.settings).dares;
  if (!Number.isInteger(dare) || dare < 0 || dare >= dares.length) throw new Error('Pick one of the dares.');
  s.result.dare = dare;
}

export { endConditionMet, evaluateEnd, pauseGame, resumeGame, settle };
