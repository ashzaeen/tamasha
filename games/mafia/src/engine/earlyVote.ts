import type { PlayerId } from '@tamasha/core';
import { startVote, votingAllowedToday } from './day';
import { living, requireAlive } from './helpers';
import type { MafiaState } from './types';

/** Who has tapped Ready to vote today (spec, "Everyone's phones": Early vote). Empty outside a day's discussion. */
export function voteReadyToday(state: MafiaState): readonly PlayerId[] {
  if (state.phase.kind !== 'day' || state.voteReady?.day !== state.phase.day) return [];
  return state.voteReady.players.filter((id) => state.players.find((p) => p.id === id)?.alive);
}

/**
 * Spec, "Everyone's phones": "Early vote: discussion ends when most living players tap Ready to vote."
 * Most means more than half of the living. Tapping twice counts once.
 */
export function readyToVote(state: MafiaState, from: PlayerId): MafiaState {
  if (state.phase.kind !== 'day' || state.phase.step.kind !== 'discussion') throw new Error('Not during discussion');
  requireAlive(state, from);
  if (!votingAllowedToday(state)) throw new Error('Day one is talk only under these house rules');
  const players = [...new Set([...voteReadyToday(state), from])];
  const next: MafiaState = { ...state, voteReady: { day: state.phase.day, players } };
  return players.length * 2 > living(state.players).length ? startVote(next) : next;
}

/** Spec, "Day": the discussion timer. On everyone's phones the host phone sets when it ends; phones count down to it. */
export function setDayTimer(state: MafiaState, endsAt: number): MafiaState {
  if (state.phase.kind !== 'day' || state.phase.step.kind !== 'discussion') throw new Error('Not during discussion');
  if (!Number.isFinite(endsAt)) throw new Error('The timer needs a time');
  return { ...state, dayTimer: { day: state.phase.day, endsAt } };
}

/** When today's discussion ends, if the host phone has set it; null otherwise. */
export function dayEndsAt(state: MafiaState): number | null {
  return state.phase.kind === 'day' && state.dayTimer?.day === state.phase.day ? state.dayTimer.endsAt : null;
}
