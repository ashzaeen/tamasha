import type { PlayerId } from '@tamasha/core';
import { mafiaTask, nightTask, pendingActors, type MafiaAction, type MafiaState } from '../engine';
import { readyGate } from './lobby';

/**
 * Everyone's phones, "Disconnects" (spec): the game pauses for a player whose phone dropped off,
 * with a skip button after a short wait. The game is "paused for" someone when it is waiting on
 * them (their night choice, or Ready after the deal) and their phone is away.
 */
export const SKIP_AFTER_MS = 30_000;

/** When each away player was first seen away. Players who came back drop out of the map. */
export type AwaySince = Readonly<Record<string, number>>;

export function trackAway(prev: AwaySince, away: readonly PlayerId[], now: number): AwaySince {
  const next: Record<string, number> = {};
  for (const id of away) next[id] = prev[id] ?? now;
  return next;
}

/** Who the game is waiting on right now (night choices, or Ready during the deal). */
export function waitingOn(state: MafiaState): readonly PlayerId[] {
  if (state.phase.kind === 'night') return pendingActors(state);
  if (state.phase.kind === 'deal') return readyGate(state).waiting;
  return [];
}

export interface Paused {
  readonly id: PlayerId;
  /** The skip button shows once the player has been away for SKIP_AFTER_MS. */
  readonly canSkip: boolean;
  /** Milliseconds until the skip button shows (0 once it does). */
  readonly skipIn: number;
}

/** The players the game is paused for, in seat order. */
export function pausedFor(state: MafiaState, since: AwaySince, now: number, everyone = false): readonly Paused[] {
  // `everyone`: the viewer also plays (app narrator), so at night list every living away player,
  // or the list would show who has a power (hidden information).
  const waiting = new Set(everyone && state.phase.kind === 'night' ? state.players.filter((p) => p.alive).map((p) => p.id) : waitingOn(state));
  return state.players
    .filter((p) => waiting.has(p.id) && since[p.id] !== undefined)
    .map((p) => {
      const skipIn = Math.max(0, since[p.id]! + SKIP_AFTER_MS - now);
      return { id: p.id, canSkip: skipIn === 0, skipIn };
    });
}

/**
 * What Skip sends for an away player: at night, "nobody" for their own power and for the Mafia pick
 * (the same as the player tapping nobody, so the rest of the table cannot tell); during the deal,
 * Ready on their behalf. The host phone may send these for any seat.
 */
export function skipActions(state: MafiaState, id: PlayerId): readonly MafiaAction[] {
  if (state.phase.kind === 'deal') return readyGate(state).waiting.includes(id) ? [{ type: 'phone-ready', from: id }] : [];
  if (state.phase.kind !== 'night') return [];
  const out: MafiaAction[] = [];
  const task = nightTask(state, id);
  if (task?.kind === 'act' && state.choices.byActor[id] === undefined) out.push({ type: 'phone-night-action', from: id, target: null });
  const mt = mafiaTask(state, id);
  if (mt && mt.myPick === undefined) out.push({ type: 'phone-mafia-pick', from: id, target: null });
  return out;
}
