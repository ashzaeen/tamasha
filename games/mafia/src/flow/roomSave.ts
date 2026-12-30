import type { HostSnapshot } from '@tamasha/core';
import type { MafiaState } from '../engine';
import { parseNotes, type HostNotes } from './notes';

/**
 * Everyone's phones (spec "Saving and reconnecting"; DECISIONS #1): the host phone saves the room
 * after every change, so a call, a crash or a closed app does not end the game. The room comes back
 * with the same code and players; phones that kept their token reconnect without asking.
 *
 * The snapshot holds every card and every phone's token, so it stays on the host phone only.
 */
export const ROOM_SAVE_VERSION = 1;

export interface SavedRoom {
  readonly version: typeof ROOM_SAVE_VERSION;
  readonly snapshot: HostSnapshot<MafiaState>;
  /** The host's own seat in the room (no card). */
  readonly hostId: string;
  readonly hostNotes?: HostNotes;
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;

export function serializeRoom(save: SavedRoom): string {
  return JSON.stringify(save);
}

/** Reads a saved room, or null when there is none, it is from another version, or it is broken. */
export function parseRoomSave(raw: string | null | undefined): SavedRoom | null {
  if (!raw) return null;
  let v: unknown;
  try {
    v = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!isObj(v) || v.version !== ROOM_SAVE_VERSION || typeof v.hostId !== 'string') return null;
  const snap = v.snapshot;
  if (!isObj(snap) || snap.v !== 1 || typeof snap.code !== 'string' || typeof snap.roomKey !== 'string' || !Array.isArray(snap.players)) return null;
  const hostSeat = snap.players.find((p: unknown) => isObj(p) && p.id === v.hostId);
  if (!isObj(hostSeat) || hostSeat.local !== true) return null;
  const state = snap.state;
  if (state !== null && (!isObj(state) || !Array.isArray(state.players) || !isObj(state.phase))) return null;
  return { version: ROOM_SAVE_VERSION, snapshot: snap as unknown as HostSnapshot<MafiaState>, hostId: v.hostId, hostNotes: parseNotes(v.hostNotes) };
}

/**
 * Worth offering "resume"? Only a dealt game that is not over: a lobby is cheap to open again,
 * and a finished game has nothing left to play.
 */
export function isRoomResumable(save: SavedRoom | null): save is SavedRoom {
  const state = save?.snapshot.state;
  return !!state && save.snapshot.phase === 'playing' && state.phase.kind !== 'over';
}

/** Save now? Only once the game is dealt; a finished game clears the save instead. */
export function roomSaveAction(snapshot: Pick<HostSnapshot<MafiaState>, 'phase' | 'state'>): 'write' | 'clear' | 'skip' {
  if (!snapshot.state || snapshot.phase === 'lobby') return 'skip';
  if (snapshot.phase === 'over' || snapshot.state.phase.kind === 'over') return 'clear';
  return 'write';
}
