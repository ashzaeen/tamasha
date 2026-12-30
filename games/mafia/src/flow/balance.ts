import { balanceMeter, type RoleCounts } from '../engine';

/**
 * Balance meter (spec "Beginners": shows whether a custom setup favours Town
 * or Mafia). The engine scores the deck; this places the needle on a bar from
 * 0 (all Town) to 1 (all Mafia), with 0.5 dead even.
 */
export interface Needle {
  readonly position: number;
  readonly leans: 'town' | 'even' | 'mafia';
}

export function needleFor(deck: RoleCounts): Needle {
  const { tilt, leans } = balanceMeter(deck);
  const position = Math.min(1, Math.max(0, (tilt + 1) / 2));
  return { position, leans };
}
