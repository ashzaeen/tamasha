import type { LocalizedText, PlayerId } from '@tamasha/core';
import { MODAL_ROLES, NOTE_MAX, mafiaEngine, resolveNight, ROLES, TWO_TARGET_ROLES, type MafiaHostView, type PowerMode, type MafiaState, type NightResult, type ScriptStep } from '../engine';
import { act, contextFor } from './game';

/**
 * The host's night (spec "Night", one phone with a host; "Screen flows: stage 1"
 * step 5): one call per screen in wake order. A role whose holders are all dead,
 * or a Mafia kill the house rules forbid tonight, is still called with a fake
 * pause ("Table rulings": Dead roles), so the table hears no difference.
 */
export type NightCall =
  | { readonly kind: 'act'; readonly role: ScriptStep['role']; readonly actor: PlayerId | null; readonly custom?: CustomCall }
  | { readonly kind: 'fake'; readonly role: ScriptStep['role']; readonly custom?: CustomCall };

/**
 * A custom card with a free-text power (spec "Custom cards"; "Host mode": free-text powers are host
 * tasks): woken by its own name after the script; the pick is any living player or nobody, and the
 * host rules on it before the morning. It plays as a Vanilla Townie otherwise.
 */
export interface CustomCall {
  readonly name: LocalizedText;
  readonly power: string;
}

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
  // Free-text custom cards wake last, by their own name. A dead holder still gets a fake call.
  const seen = new Set<string>();
  for (const p of state.players) {
    const card = p.custom;
    if (card?.freeText === undefined || seen.has(card.id)) continue;
    const holders = state.players.filter((q) => q.custom?.id === card.id);
    seen.add(card.id);
    const custom: CustomCall = { name: card.name, power: card.freeText };
    const alive = holders.filter((q) => q.alive);
    if (alive.length === 0) out.push({ kind: 'fake', role: 'vanilla-townie', custom });
    for (const q of alive) out.push({ kind: 'act', role: 'vanilla-townie', actor: q.id, custom });
  }
  return out;
}

/** Transporter, Mafia Driver and Witch pick two players (spec, Night resolution order step 1). */
export function needsTwo(call: NightCall): boolean {
  return call.kind === 'act' && call.role !== 'mafia' && (TWO_TARGET_ROLES as readonly string[]).includes(call.role);
}

/** One recorded night choice. `target` null means no action (or no kill). */
export interface Pick {
  readonly target: PlayerId | null;
  /** Second player for two-target roles. */
  readonly second?: PlayerId;
  /** Jailor executes the prisoner; Arsonist ignites (with no target). */
  readonly execute?: boolean;
  /** Which power a Jack of All Trades / Scums or Witch potions uses tonight. */
  readonly mode?: PowerMode;
  /** The Announcer's note. */
  readonly text?: string;
}

/** What extra the host must ask this call for, besides a target. */
export type CallShape = 'one' | 'two' | 'modal' | 'jail' | 'arson' | 'note' | 'forge';

export function callShape(call: NightCall): CallShape {
  if (call.kind === 'fake' || call.role === 'mafia') return 'one';
  if (call.role === 'announcer') return 'note';
  // Mafia table, Forger: pick a player and write the will shown if they die tonight.
  if (call.role === 'forger') return 'forge';
  if (call.role === 'jailor') return 'jail';
  if (call.role === 'arsonist') return 'arson';
  if (MODAL_ROLES[call.role]) return 'modal';
  return needsTwo(call) ? 'two' : 'one';
}

export { NOTE_MAX };

/** Powers a modal role may still use (spec, Town/Mafia tables: "each once"). */
export function modesLeft(state: MafiaState, call: NightCall): PowerMode[] {
  if (call.kind === 'fake' || call.actor === null || call.role === 'mafia') return [];
  const modes = MODAL_ROLES[call.role];
  if (!modes) return [];
  const used = state.players.find((p) => p.id === call.actor)?.used ?? [];
  return (Object.keys(modes) as PowerMode[]).filter((m) => !used.includes(m));
}

/** Record one pick. Throws on an illegal pick. */
export function recordCall(state: MafiaState, call: NightCall, pick: Pick, seed: number): MafiaState {
  if (call.kind === 'fake') return state;
  if (call.actor === null) return act(state, { type: 'mafia-kill', target: pick.target }, seed, 0);
  const { target, second, execute, mode, text } = pick;
  return act(
    state,
    {
      type: 'night-action',
      actor: call.actor,
      target,
      ...(second !== undefined ? { second } : {}),
      ...(execute ? { execute } : {}),
      ...(mode !== undefined && target !== null ? { mode } : {}),
      ...(text !== undefined ? { text } : {}),
    },
    seed,
    0,
  );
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
 * in one place). For a two-target role, pass `first` to get the legal second
 * picks; for a modal role, pass the `mode` being used.
 */
export function legalTargets(state: MafiaState, call: NightCall, opts: { first?: PlayerId; mode?: PowerMode; execute?: boolean } = {}): PlayerId[] {
  if (call.kind === 'fake' || callShape(call) === 'note') return [];
  const { first, mode, execute } = opts;
  // Every seat, living or dead: the engine decides (the Amnesiac and Retributionist pick the dead).
  const alive = state.players.map((p) => p.id);
  // A Forger's pick is legal with some will text; the text is asked after the pick.
  const text = callShape(call) === 'forge' ? 'x' : undefined;
  const ok = (target: PlayerId, second?: PlayerId) => legal(() => recordCall(state, call, { target, second, mode, execute, text }, 1));
  if (!needsTwo(call)) return alive.filter((t) => ok(t));
  if (first !== undefined) return alive.filter((t) => ok(first, t));
  return alive.filter((t) => alive.some((u) => ok(t, u)));
}

/** Can the Jailor execute tonight? Asked of the engine with any legal prisoner. */
export function canExecute(state: MafiaState, call: NightCall): boolean {
  return callShape(call) === 'jail' && legalTargets(state, call, { execute: true }).length > 0;
}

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
