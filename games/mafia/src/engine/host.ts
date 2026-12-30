import type { PlayerId } from '@tamasha/core';
import { applyDeaths, convertExecutioners, findPlayer, requireAlive, updatePlayer } from './helpers';
import type { MafiaSnapshot, MafiaState } from './types';
import { settleWin } from './win';

/** How many earlier states the host can step back through. */
export const UNDO_LIMIT = 50;

function requireInPlay(state: MafiaState): void {
  if (state.phase.kind !== 'night' && state.phase.kind !== 'day') throw new Error('Host tools work during play');
}

/**
 * Spec, "Host screens": Players, eliminate. Also covers a player who leaves
 * for good ("Role clashes": the host removes them and the app rechecks the win).
 */
export function hostEliminate(state: MafiaState, playerId: PlayerId): MafiaState {
  requireInPlay(state);
  requireAlive(state, playerId);
  const when = state.phase.kind === 'night' ? 'night' : 'day';
  const dead = applyDeaths(state, [playerId], when);
  return settleWin(
    convertExecutioners(
      { ...state, ...dead, events: [...dead.events, { kind: 'host-eliminated', visibility: 'host', player: playerId }] },
      [playerId],
    ),
  );
}

/** Spec, "Host screens": Players, revive. Lives and uses already spent stay spent. */
export function hostRevive(state: MafiaState, playerId: PlayerId): MafiaState {
  requireInPlay(state);
  const p = findPlayer(state, playerId);
  if (p.alive) throw new Error(`${p.name} is alive`);
  return settleWin({
    ...state,
    players: updatePlayer(state.players, playerId, (x) => ({ ...x, alive: true })),
    events: [...state.events, { kind: 'revived', visibility: 'public', player: playerId }],
  });
}

export function snapshot(state: MafiaState): MafiaSnapshot {
  const { history: _history, ...rest } = state;
  return rest;
}

/** Remembers `before` so the host can undo the action that produced `after`. */
export function remember(before: MafiaState, after: MafiaState): MafiaState {
  const history = [...before.history, snapshot(before)].slice(-UNDO_LIMIT);
  return { ...after, history };
}

/** Spec, "Host mode": every elimination and revival can be undone. Undo steps back one action of any kind. */
export function undo(state: MafiaState): MafiaState {
  const prev = state.history[state.history.length - 1];
  if (!prev) throw new Error('Nothing to undo');
  return { ...prev, history: state.history.slice(0, -1) };
}
