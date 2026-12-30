import type { PlayerId } from '@tamasha/core';
import type { MurubbiView } from '../engine';

/** Spec, "Turn rules": the Nalish window is 5 seconds. */
export const NALISH_SECONDS = 5;

/**
 * Who a Nalish caller can name: anyone else still in the game except the
 * Murubbi, plus Pasher Basar Aunty when she played this round.
 */
export function nalishSuspects(view: MurubbiView, by: PlayerId): (PlayerId | 'aunty')[] {
  const out: (PlayerId | 'aunty')[] = view.players
    .filter((p) => p.status === 'active' && p.id !== by && p.id !== view.murubbiId)
    .map((p) => p.id);
  if (view.twist?.id === 'pasher-basar-aunty') out.push('aunty');
  return out;
}

