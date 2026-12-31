import type { EngineContext, Player } from '@tamasha/core';
import type { MafiaState, PlayerState } from './types';

/**
 * DECISIONS #30 and spec, "Leavers and latecomers": someone who joins a game already in progress
 * enters as a ghost (in the Ghost Lounge) until the next game. The seat holds no real card: it
 * is a dead Vanilla Townie, so wins, votes and night scripts never count it.
 */
export function lateJoin(state: MafiaState, player: Player, _ctx: EngineContext): MafiaState {
  if (state.phase.kind === 'deal') throw new Error('The game has not started: join the lobby instead');
  if (state.phase.kind === 'over') throw new Error('The game is over');
  if (state.players.some((p) => p.id === player.id)) return state;
  const taken = state.players.some((p) => p.name.trim().toLowerCase() === player.name.trim().toLowerCase());
  if (taken) throw new Error('Player names must be unique');
  const ghost: PlayerState = { id: player.id, name: player.name, ...(player.avatar ? { avatar: player.avatar } : {}), role: 'vanilla-townie', alive: false, extraLives: 0, charges: 0, lastTarget: null };
  return { ...state, players: [...state.players, ghost] };
}
