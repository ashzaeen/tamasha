import type { SoundId } from '@tamasha/ui';
import type { MurubbiView } from '../engine';

/** Who plays which sounds: the whole set on the table (one phone's host phone, the TV), only the twist sounds on a player's own phone. */
export type CueScope = 'table' | 'player';

/**
 * DECISIONS #36: the game's sounds, read from two views in a row (before and
 * after an action or a tick), so every screen plays them the same way and a
 * phone never needs more than its own view. Sound is never the only signal:
 * each cue goes with something drawn on the screen.
 */
export function cueFor(prev: MurubbiView | null, next: MurubbiView, scope: CueScope): SoundId | null {
  if (!prev || next.paused) return null;
  // Spec, Twists: "A cough sounds and players get 5 seconds to swap".
  if (next.phase === 'ashche' && prev.phase !== 'ashche') return 'cough';
  if (scope === 'player') return null;
  const sameRound = prev.roundNumber === next.roundNumber;
  // The answer timer ran out on someone still choosing.
  if (sameRound && prev.phase === 'submitting' && next.phase !== 'submitting' && prev.pending.length > 0) return 'time-up';
  // Nalish: the shout lands or misses.
  if (sameRound && next.result?.nalish && !prev.result?.nalish) return next.result.nalish.correct ? 'gasp' : 'boo';
  // The writer's stamp.
  if (next.phase === 'result' && prev.phase !== 'result') return 'clap';
  if (next.phase === 'over' && prev.phase !== 'over') return 'drumroll';
  return null;
}

/** When a round's twist bursts in: Murubbi Ashche! waits for its cough, the rest arrive with the round. */
export function entranceKey(view: MurubbiView): string | null {
  const t = view.twist;
  if (!t || view.paused) return null;
  const at = t.id === 'murubbi-ashche' ? 'ashche' : 'submitting';
  return view.phase === at ? `${view.roundNumber}:${t.id}` : null;
}
