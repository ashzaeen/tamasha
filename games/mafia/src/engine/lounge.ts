import type { PlayerId } from '@tamasha/core';
import { countsAsMafia, findPlayer } from './helpers';
import { REACTION_COOLDOWNS } from './settings';
import type { Lounge, MafiaState } from './types';

/** Spec, "Out of the game": harmless reactions only, with a cooldown (the host's setting; this is the default). */
export const REACTION_COOLDOWN_MS = 3000;
/** The host's cooldown (house rule "Reaction cooldown"), or the default. */
export function reactionCooldownMs(state: Pick<MafiaState, 'settings'>): number {
  return REACTION_COOLDOWNS[state.settings.houseRules.reactionCooldown ?? 'short'] ?? REACTION_COOLDOWN_MS;
}
export const REACTIONS = ['clap', 'laugh', 'gasp', 'boo', 'fire', 'sob'] as const;
export const LOUNGE_MAX = 200;

const empty: Lounge = { messages: [], bets: {}, lastReaction: {} };

function requireGhost(state: MafiaState, id: PlayerId): Lounge {
  const p = findPlayer(state, id);
  if (p.alive) throw new Error('Only the dead are in the Ghost Lounge');
  return state.lounge ?? empty;
}

/** Spec, "Ghost Lounge": ghosts chat with each other. */
export function ghostChat(state: MafiaState, from: PlayerId, text: string, now: number): MafiaState {
  const lounge = requireGhost(state, from);
  const body = text.trim();
  if (!body || body.length > LOUNGE_MAX) throw new Error(`A message is 1 to ${LOUNGE_MAX} characters`);
  return { ...state, lounge: { ...lounge, messages: [...lounge.messages, { from, kind: 'chat', text: body, at: now }] } };
}

export function ghostReact(state: MafiaState, from: PlayerId, reaction: string, now: number): MafiaState {
  const lounge = requireGhost(state, from);
  // Spec, "What works where": no reactions with the app narrator.
  if (state.settings.narrator === 'app') throw new Error('Reactions need a human host');
  if (!(REACTIONS as readonly string[]).includes(reaction)) throw new Error('Unknown reaction');
  const last = lounge.lastReaction[from];
  if (last !== undefined && now - last < reactionCooldownMs(state)) throw new Error('Wait a moment before reacting again');
  return {
    ...state,
    lounge: {
      ...lounge,
      messages: [...lounge.messages, { from, kind: 'reaction', text: reaction, at: now }],
      lastReaction: { ...lounge.lastReaction, [from]: now },
    },
  };
}

/** Spec, "Ghost Lounge": ghosts bet on who the Mafia are, for bragging rights only. */
export function ghostBet(state: MafiaState, from: PlayerId, suspects: readonly PlayerId[]): MafiaState {
  const lounge = requireGhost(state, from);
  for (const s of suspects) findPlayer(state, s);
  return { ...state, lounge: { ...lounge, bets: { ...lounge.bets, [from]: [...new Set(suspects)] } } };
}

export interface BetResult {
  readonly ghost: PlayerId;
  readonly right: number;
  readonly wrong: number;
}

/** Bragging rights at the end: how many of each ghost's guesses were Mafia. Does not score. */
export function betResults(state: MafiaState): BetResult[] {
  return Object.entries(state.lounge?.bets ?? {}).map(([ghost, suspects]) => {
    const right = suspects.filter((s) => countsAsMafia(findPlayer(state, s))).length;
    return { ghost: ghost as PlayerId, right, wrong: suspects.length - right };
  });
}
