import type { PlayerId } from '@tamasha/core';
import { countsAsMafia, living, teamOfPlayer } from './helpers';
import type { MafiaState, Outcome, PlayerState } from './types';

/** Third Party roles that win by being last (spec, "Winning"). */
const SOLO_KILLERS: readonly string[] = ['serial-killer', 'arsonist'];

/**
 * Spec, "Winning":
 * - nobody alive: draw ("Role clashes": Nobody is left alive).
 * - Town wins when no Mafia, Serial Killer, Arsonist or Lone Wolf is alive.
 * - Mafia win when they equal or outnumber everyone else, with no Serial Killer or Arsonist alive.
 *   The Minion is not counted as Mafia (Mafia table, Minion).
 * - A Serial Killer or Lone Wolf wins as the last player or one of the final two.
 * Jester and Executioner wins happen mid-game and are added to whichever side
 * wins; a living Survivor wins alongside, and a Guardian Angel wins if their
 * assigned player is alive.
 */
export function checkWin(players: readonly PlayerState[], jesterWins: readonly PlayerId[] = [], cult: readonly PlayerId[] = []): Outcome | null {
  const alive = living(players);
  if (alive.length === 0) return { result: 'draw', winners: [...jesterWins] };
  const mafia = alive.filter(countsAsMafia).length;
  const others = alive.length - mafia;
  const add = [...jesterWins, ...alongside(players)];
  // Spec, "Winning": the Cult Leader wins when every living player is in the cult; a dead leader turns the win off.
  if (cult.length > 0 && alive.some((p) => p.role === 'cult-leader') && alive.every((p) => cult.includes(p.id))) {
    return { result: 'third-party', winners: [...cult, ...add] };
  }
  // A Serial Killer wins as the last player alive or one of the final two; until then nobody else can win.
  const killers = alive.filter((p) => SOLO_KILLERS.includes(p.role));
  if (killers.length > 0) {
    if (alive.length <= 2) return { result: 'third-party', winners: [...killers.map((p) => p.id), ...add] };
    return null;
  }
  const wolves = alive.filter((p) => p.role === 'lone-wolf');
  if (wolves.length > 0 && alive.length <= 2) return { result: 'third-party', winners: [...wolves.map((p) => p.id), ...add] };
  if (mafia === 0 && wolves.length === 0) return { result: 'town', winners: [...teamMembers(players, 'town'), ...add] };
  if (mafia >= others && mafia > 0) return { result: 'mafia', winners: [...teamMembers(players, 'mafia'), ...add] };
  return null;
}

/** Survivors alive, and Guardian Angels whose assigned player is alive (spec, "Winning"). */
function alongside(players: readonly PlayerState[]): PlayerId[] {
  const aliveIds = new Set(living(players).map((p) => p.id as string));
  return players
    .filter((p) => (p.role === 'survivor' && p.alive) || (p.role === 'guardian-angel' && p.assigned !== undefined && aliveIds.has(p.assigned)))
    .map((p) => p.id);
}

/** Every member of a side, dead or alive (spec, "Night scoreboard"). */
function teamMembers(players: readonly PlayerState[], team: 'town' | 'mafia'): PlayerId[] {
  return players.filter((p) => teamOfPlayer(p) === team).map((p) => p.id);
}

/** Runs the win check and ends the game if someone has won (spec, "Winning": after every death). */
export function settleWin(state: MafiaState): MafiaState {
  const outcome = checkWin(state.players, state.jesterWins, state.cult);
  if (!outcome) return state;
  return {
    ...state,
    outcome,
    phase: { kind: 'over' },
    events: [...state.events, { kind: 'game-over', visibility: 'public', outcome }],
  };
}
