import type { EngineContext } from '@tamasha/core';
import { countsAsMafia, living } from './helpers';
import { mafiaMayKill } from './night';
import { ROLES, type BuiltRoleId } from './roles';
import type { MafiaState } from './types';

/** Spec, "Drama": on a blackout night one random power fails. A random trigger rolls this chance. */
export const BLACKOUT_CHANCE = 0.25;

/**
 * Spec, "Drama" and "Table rulings" (load-shedding trigger: random or a host
 * button). With `random`, a roll can come up empty; otherwise the host forces it.
 * One power in play fails, chosen with ctx.rng; the table only learns "lights out".
 */
export function triggerBlackout(state: MafiaState, random: boolean, ctx: EngineContext): MafiaState {
  if (!state.settings.houseRules.loadShedding) throw new Error('Load-shedding is off');
  if (state.phase.kind !== 'night') throw new Error('A blackout happens at night');
  if (state.choices.blackout !== undefined) throw new Error('The lights are already out');
  if (random && ctx.rng.next() >= BLACKOUT_CHANCE) return state;
  const powers: (BuiltRoleId | 'mafia')[] = [];
  for (const p of living(state.players)) {
    if (ROLES[p.role].timing === 'night' && !powers.includes(p.role)) powers.push(p.role);
  }
  if (mafiaMayKill(state) && living(state.players).some(countsAsMafia)) powers.push('mafia');
  if (powers.length === 0) return state;
  const failed = powers[ctx.rng.int(powers.length)] as BuiltRoleId | 'mafia';
  return {
    ...state,
    choices: { ...state.choices, blackout: failed },
    events: [...state.events, { kind: 'blackout', visibility: 'public', night: state.nightCount }],
  };
}

/** Spec, "Drama": a Silent Day allows only gestures for one round. */
export function triggerSilentDay(state: MafiaState): MafiaState {
  if (!state.settings.houseRules.loadShedding) throw new Error('Load-shedding is off');
  if (state.phase.kind !== 'day') throw new Error('A Silent Day happens by day');
  if (state.silentDay) return state;
  return { ...state, silentDay: true, events: [...state.events, { kind: 'silent-day', visibility: 'public', day: state.dayCount }] };
}
