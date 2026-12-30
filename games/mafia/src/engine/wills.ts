import type { PlayerId } from '@tamasha/core';
import { requireAlive } from './helpers';
import { WILL_MAX } from './roles';
import type { MafiaState } from './types';

/** Spec, "Player screens" and "Wills": editable while alive, locked at death, up to 280 characters; only when the house rule is on. */
export function setWill(state: MafiaState, player: PlayerId, text: string): MafiaState {
  if (state.phase.kind === 'deal' || state.phase.kind === 'over') throw new Error('Wills can be written while the game is on');
  if (!state.settings.houseRules.wills) throw new Error('Wills are off');
  requireAlive(state, player);
  if (text.length > WILL_MAX) throw new Error(`A will is at most ${WILL_MAX} characters`);
  return { ...state, wills: { ...(state.wills ?? {}), [player]: text } };
}
