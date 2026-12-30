import type { PlayMode } from '@tamasha/core';

/** Spec "Modes": two ways to use phones and two kinds of narrator. */
export type Narrator = 'host' | 'app';

export interface ModeChoice {
  readonly phones: PlayMode;
  readonly narrator: Narrator;
}

export const DEFAULT_MODE: ModeChoice = { phones: 'one-phone', narrator: 'host' };

/**
 * Which setups can be played today (spec "Build order"): one phone with a human host (stage 1) or the
 * app narrating (stage 2), and everyone's phones with a human host (stage 3) when the app can open a room.
 */
export function isBuilt(mode: ModeChoice, canJoin = false): boolean {
  if (mode.phones === 'one-phone') return true;
  // Everyone's phones works with a human host (stage 3) and with the app narrating (stage 4).
  return canJoin;
}
