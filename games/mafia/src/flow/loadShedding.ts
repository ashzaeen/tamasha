import { BLACKOUT_CHANCE, mafiaEngine, type BuiltRoleId, type MafiaPublicView, type MafiaState } from '../engine';
import type { NightCall } from './night';

/**
 * Load-shedding events (spec "Drama"; Table rulings: "Load-shedding trigger:
 * random or a host button, as the host chooses"). Off unless the house rule is on.
 *
 * - Blackout night: one random power fails. The engine picks it; only the host sees which.
 * - Silent Day: only gestures for one round.
 */
export function loadSheddingOn(state: MafiaState): boolean {
  return state.settings.houseRules.loadShedding;
}

/** Can the host still trigger tonight's blackout? Once per night, before dawn. */
export function canBlackout(state: MafiaState): boolean {
  return loadSheddingOn(state) && state.phase.kind === 'night' && state.choices.blackout === undefined;
}

/** The power that failed tonight, host only. Null when the lights stayed on. */
export function failedPower(state: MafiaState): BuiltRoleId | 'mafia' | null {
  return state.phase.kind === 'night' ? (state.choices.blackout ?? null) : null;
}

/** Does tonight's blackout cut this call's power? The call still runs the same way, so the table hears nothing. */
export function callCut(state: MafiaState, call: NightCall): boolean {
  const failed = failedPower(state);
  return failed !== null && call.kind === 'act' && call.role === failed;
}

/** Can the host call a Silent Day now? Only while the day's talk is on, once a day. */
export function canSilentDay(state: MafiaState): boolean {
  return loadSheddingOn(state) && state.phase.kind === 'day' && state.phase.step.kind === 'discussion' && !state.silentDay;
}

/** Is today a Silent Day? Read from the public view, the same thing the table sees. */
export function isSilentDay(state: MafiaState): boolean {
  return (mafiaEngine.view(state, { kind: 'public' }) as MafiaPublicView).silentDay;
}

/**
 * A random Silent Day rolls the same chance as a random blackout. `roll` is a
 * number in [0, 1) read by the screen, never inside the engine.
 */
export function silentDayRolls(roll: number): boolean {
  return roll < BLACKOUT_CHANCE;
}
