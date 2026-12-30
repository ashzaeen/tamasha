import { ashtesiGame } from '@tamasha/ashtesi';
import type { AnyGameModule, GameId } from '@tamasha/core';
import { mafiaGame } from '@tamasha/mafia';
import { murubbiGame } from '@tamasha/murubbi';

/**
 * The only place games are registered. Adding a game means adding its package
 * under games/ and one line here; nothing else in the shell changes.
 * Order is the order of the cards on the home screen.
 */
export const GAMES: readonly AnyGameModule[] = [ashtesiGame, murubbiGame, mafiaGame];

export function findGame(id: string): AnyGameModule | undefined {
  return GAMES.find((g) => g.meta.id === (id as GameId));
}
