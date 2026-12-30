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
