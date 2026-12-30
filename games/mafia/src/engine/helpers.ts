import type { PlayerId } from '@tamasha/core';
import { ROLES, type Team } from './roles';
import type { GameEvent, MafiaState, PlayerState } from './types';

export function findPlayer(state: Pick<MafiaState, 'players'>, id: PlayerId): PlayerState {
  const p = state.players.find((x) => x.id === id);
  if (!p) throw new Error(`Unknown player ${id}`);
  return p;
}

export function requireAlive(state: Pick<MafiaState, 'players'>, id: PlayerId): PlayerState {
  const p = findPlayer(state, id);
  if (!p.alive) throw new Error(`${p.name} is not alive`);
  return p;
}

export function teamOfPlayer(p: PlayerState): Team {
  return ROLES[p.role].team;
}

/**
 * Counts as Mafia for killing, wake order and winning (spec, Mafia table,
 * Minion: "not counted as Mafia for winning"; the Mafia do not know the Minion).
 */
export function countsAsMafia(p: PlayerState): boolean {
  return teamOfPlayer(p) === 'mafia' && p.role !== 'minion';
}

export function living(players: readonly PlayerState[]): PlayerState[] {
  return players.filter((p) => p.alive);
}

export function updatePlayer(
  players: readonly PlayerState[],
  id: PlayerId,
  change: (p: PlayerState) => PlayerState,
): PlayerState[] {
  return players.map((p) => (p.id === id ? change(p) : p));
}

/**
 * Marks players dead and reveals their cards if the house rule says so
 * (spec, "House rules": Reveal a dead player's card).
 */
export function applyDeaths(
  state: MafiaState,
  ids: readonly PlayerId[],
  when: 'night' | 'day',
): Pick<MafiaState, 'players' | 'revealed' | 'events'> {
  let players = state.players;
  let revealed = state.revealed;
  const events: GameEvent[] = [];
  for (const id of ids) {
    const p = findPlayer({ players }, id);
    if (!p.alive) continue;
    players = updatePlayer(players, id, (x) => ({ ...x, alive: false }));
    const show = state.settings.houseRules.revealDeadCard || revealed[id] !== undefined;
    if (show) revealed = { ...revealed, [id]: p.role };
    events.push({ kind: 'death', visibility: 'public', player: id, when, revealedRole: show ? p.role : null });
  }
  return { players, revealed, events: [...state.events, ...events] };
}

/**
 * Spec, Third Party table, Executioner: "Becomes Jester if the target dies
 * another way". Call after any death that was not a vote-out of the target.
 */
export function convertExecutioners(state: MafiaState, deadIds: readonly PlayerId[]): MafiaState {
  const converts = state.players.filter((p) => p.alive && p.role === 'executioner' && p.assigned !== undefined && deadIds.includes(p.assigned));
  if (converts.length === 0) return state;
  return {
    ...state,
    players: state.players.map((p) => (converts.some((c) => c.id === p.id) ? { ...p, role: 'jester' as const, assigned: undefined } : p)),
    events: [...state.events, ...converts.map((c) => ({ kind: 'executioner-became-jester', visibility: 'host', player: c.id }) as const)],
  };
}
