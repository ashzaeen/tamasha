import type { PlayMode } from '@tamasha/core';

/** Spec "Modes": two ways to use phones and two kinds of narrator. */
export type Narrator = 'host' | 'app';

export interface ModeChoice {
  readonly phones: PlayMode;
  readonly narrator: Narrator;
}

export const DEFAULT_MODE: ModeChoice = { phones: 'one-phone', narrator: 'host' };

/** Which setups can be played today: one phone, with a human host (stage 1) or the app narrating (stage 2, spec "Build order"). */
export function isBuilt(mode: ModeChoice): boolean {
  return mode.phones === 'one-phone';
}
