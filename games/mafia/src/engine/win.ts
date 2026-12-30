import type { PlayerId } from '@tamasha/core';
import { living, teamOfPlayer } from './helpers';
import type { MafiaState, Outcome, PlayerState } from './types';

/**
 * Spec, "Winning", for the stage 1 teams:
 * - nobody alive: draw ("Role clashes": Nobody is left alive).
 * - Town wins when no Mafia member is alive.
 * - Mafia win when they equal or outnumber everyone else.
 * The Jester wins on being voted out and the game continues, so Jester wins
 * are added to whichever side wins at the end.
 */
export function checkWin(players: readonly PlayerState[], jesterWins: readonly PlayerId[] = []): Outcome | null {
  const alive = living(players);
  if (alive.length === 0) return { result: 'draw', winners: [...jesterWins] };
  const mafia = alive.filter((p) => teamOfPlayer(p) === 'mafia').length;
  const others = alive.length - mafia;
  if (mafia === 0) return { result: 'town', winners: [...teamMembers(players, 'town'), ...jesterWins] };
  if (mafia >= others) return { result: 'mafia', winners: [...teamMembers(players, 'mafia'), ...jesterWins] };
  return null;
}

/** Every member of a side, dead or alive (spec, "Night scoreboard"). */
function teamMembers(players: readonly PlayerState[], team: 'town' | 'mafia'): PlayerId[] {
  return players.filter((p) => teamOfPlayer(p) === team).map((p) => p.id);
}

/** Runs the win check and ends the game if someone has won (spec, "Winning": after every death). */
export function settleWin(state: MafiaState): MafiaState {
  const outcome = checkWin(state.players, state.jesterWins);
  if (!outcome) return state;
  return {
    ...state,
    outcome,
    phase: { kind: 'over' },
    events: [...state.events, { kind: 'game-over', visibility: 'public', outcome }],
  };
}
