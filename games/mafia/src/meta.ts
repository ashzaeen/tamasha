import type { GameMeta } from '@tamasha/core';

export const meta: GameMeta = {
  id: 'mafia',
  name: { bn: 'মাফিয়া', en: 'Mafia' },
  tagline: { bn: 'Mafia', en: 'Trust no one' },
  players: { min: 5, max: 20 },
  modes: ['one-phone', 'own-phones'],
};
