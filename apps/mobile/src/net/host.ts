import { HostRoom, type AnyGameModule, type HostRoomOptions } from '@tamasha/core';
import { createAppTransport, secureRandom } from './transport';

/**
 * Opens a room for a game module on the app's transport. The host phone keeps the full state;
 * everyone else is sent engine.view(state, viewer) only.
 */
export function openGameRoom(game: AnyGameModule, options: Partial<HostRoomOptions<any, any, any, any>> = {}) {
  return HostRoom.open({
    transport: createAppTransport(undefined, 'host'),
    engine: game.engine,
    gameId: game.meta.id,
    maxPlayers: game.meta.players.max,
    random: secureRandom,
    ...options,
  });
}
