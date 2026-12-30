// Helpers for the engine's tests. Not exported from the package.
import { createRng, playerId, type EngineContext, type Player, type PlayerId } from '@tamasha/core';
import { newGame } from './deal';
import { mafiaEngine } from './index';
import { DEFAULT_LIMITS, type RoleLimits, type Stage1RoleId } from './roles';
import { DEFAULT_SETTINGS, type HouseRules, type MafiaSettings } from './settings';
import type { RoleCounts } from './setups';
import type { MafiaAction, MafiaState, PlayerState } from './types';

export const ctx = (seed = 1): EngineContext => ({ rng: createRng(seed), now: 0 });

/** Seat n (1-based) has id "p<n>". */
export const id = (n: number): PlayerId => playerId(`p${n}`);

export function players(count: number): Player[] {
  return Array.from({ length: count }, (_, i) => ({ id: id(i + 1), name: `Player ${i + 1}` }));
}

export interface GameOptions {
  readonly rules?: Partial<HouseRules>;
  readonly limits?: Partial<RoleLimits>;
}

export function settingsWith(opts: GameOptions = {}): MafiaSettings {
  return {
    ...DEFAULT_SETTINGS,
    houseRules: { ...DEFAULT_SETTINGS.houseRules, ...opts.rules },
    limits: { ...DEFAULT_LIMITS, ...opts.limits },
  };
}

/** A game in the deal phase with fixed cards: seat 1 gets roles[0], and so on. */
export function game(roles: readonly Stage1RoleId[], opts: GameOptions = {}): MafiaState {
  const deck: Partial<Record<Stage1RoleId, number>> = {};
  for (const r of roles) deck[r] = (deck[r] ?? 0) + 1;
  const settings: MafiaSettings = { ...settingsWith(opts), setup: { kind: 'custom', roles: deck as RoleCounts } };
  return newGame(settings, players(roles.length), deck, roles);
}

export function play(state: MafiaState, ...actions: MafiaAction[]): MafiaState {
  return actions.reduce((s, a) => mafiaEngine.reduce(s, a, ctx()), state);
}

/** Dealt and started: night 1 with the default "Game starts with: Night". */
export function night1(roles: readonly Stage1RoleId[], opts: GameOptions = {}): MafiaState {
  return play(game(roles, opts), { type: 'start' });
}

export function p(state: MafiaState, n: number): PlayerState {
  const found = state.players.find((x) => x.id === id(n));
  if (!found) throw new Error(`No seat ${n}`);
  return found;
}

export const act = (actor: number, target: number | null): MafiaAction => ({
  type: 'night-action',
  actor: id(actor),
  target: target === null ? null : id(target),
});

export const kill = (target: number | null): MafiaAction => ({ type: 'mafia-kill', target: target === null ? null : id(target) });

export const resolve: MafiaAction = { type: 'resolve-night' };
export const endDay: MafiaAction = { type: 'end-day' };
export const startVote: MafiaAction = { type: 'start-vote' };

export const voteOut = (target: number | null): MafiaAction => ({ type: 'vote-out', target: target === null ? null : id(target) });

/** votes: [voter, choice] pairs; choice null votes for nobody. */
export const votes = (...pairs: [number, number | null][]): MafiaAction => ({
  type: 'submit-votes',
  votes: pairs.map(([v, c]) => ({ voter: id(v), choice: c === null ? null : id(c) })),
});
