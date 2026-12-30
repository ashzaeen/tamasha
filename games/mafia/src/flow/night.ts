import type { PlayerId } from '@tamasha/core';
import { mafiaEngine, resolveNight, ROLES, TWO_TARGET_ROLES, type MafiaHostView, type MafiaState, type NightResult, type ScriptStep } from '../engine';
import { act, contextFor } from './game';

/**
 * The host's night (spec "Night", one phone with a host; "Screen flows: stage 1"
 * step 5): one call per screen in wake order. A role whose holders are all dead,
 * or a Mafia kill the house rules forbid tonight, is still called with a fake
 * pause ("Table rulings": Dead roles), so the table hears no difference.
 */
export type NightCall =
  | { readonly kind: 'act'; readonly role: ScriptStep['role']; readonly actor: PlayerId | null }
  | { readonly kind: 'fake'; readonly role: ScriptStep['role'] };

/** How long a fake call keeps the host on screen, in ms. About as long as a real pick. */
export const FAKE_PAUSE_MS = 6000;

export function nightCalls(state: MafiaState): NightCall[] {
  const view = mafiaEngine.view(state, { kind: 'host' }) as MafiaHostView;
  const out: NightCall[] = [];
  for (const step of view.script) {
    if (!step.active) {
      out.push({ kind: 'fake', role: step.role });
    } else if (step.role === 'mafia') {
      out.push({ kind: 'act', role: 'mafia', actor: null });
    } else {
      for (const id of step.players) {
        if (state.players.find((p) => p.id === id)?.alive) out.push({ kind: 'act', role: step.role, actor: id });
      }
    }
  }
  return out;
}

/** Transporter, Mafia Driver and Witch pick two players (spec, Night resolution order step 1). */
export function needsTwo(call: NightCall): boolean {
  return call.kind === 'act' && call.role !== 'mafia' && (TWO_TARGET_ROLES as readonly string[]).includes(call.role);
}

/** Record one pick. `target` null means no action (or no kill). Throws on an illegal pick. */
export function recordCall(state: MafiaState, call: NightCall, target: PlayerId | null, seed: number, second?: PlayerId): MafiaState {
  if (call.kind === 'fake') return state;
  if (call.actor === null) return act(state, { type: 'mafia-kill', target }, seed, 0);
  return act(state, { type: 'night-action', actor: call.actor, target, ...(second !== undefined ? { second } : {}) }, seed, 0);
}

const legal = (fn: () => unknown): boolean => {
  try {
    fn();
    return true;
  } catch {
    return false;
  }
};

/**
 * Living players this call may pick, found by asking the engine (so limits stay
 * in one place). For a two-target role, pass `first` to get the legal second picks.
 */
export function legalTargets(state: MafiaState, call: NightCall, first?: PlayerId): PlayerId[] {
  if (call.kind === 'fake') return [];
  const alive = state.players.filter((p) => p.alive).map((p) => p.id);
  if (!needsTwo(call)) return alive.filter((t) => legal(() => recordCall(state, call, t, 1)));
  if (first !== undefined) return alive.filter((t) => legal(() => recordCall(state, call, first, 1, t)));
  return alive.filter((t) => alive.some((u) => legal(() => recordCall(state, call, t, 1, u))));
}

/** Can this call pass with no pick? Veterans and the Mafia may sit a night out; so may anyone else. */
export const canSkip = (_call: NightCall): boolean => true;

/**
 * What the host signals back to an informing role right after their pick
 * ("Table rulings": Detective result, thumbs up or down). Read from a dry run
 * of tonight's resolution with the same seed that will resolve it at dawn.
 */
export function informResult(state: MafiaState, call: NightCall, seed: number): NightResult | null {
  if (call.kind === 'fake' || call.actor === null) return null;
  if (ROLES[call.role as keyof typeof ROLES]?.nightStep !== 'inform') return null;
  const { record } = resolveNight(state, contextFor(seed, 0));
  return record.results.find((r) => r.player === call.actor) ?? null;
}

/** Dawn: resolve the night in spec order with the night's seed. */
export function dawn(state: MafiaState, seed: number, now: number): MafiaState {
  return act(state, { type: 'resolve-night' }, seed, now);
}
