import type { HouseRules, MafiaState, PresetId } from '../engine';
import type { DealState } from './deal';
import type { HostNotes } from './notes';
import type { Place } from './place';
import type { PlayersDraft } from './players';

/**
 * Saving and reconnecting (spec): the game saves after every action and can
 * resume after a call, a crash or a dead battery. This is the whole saved
 * record, kept on the host phone only (it holds every card, so it never leaves it).
 */
export const SAVE_VERSION = 1;

export type SavedStep = { readonly kind: 'deal'; readonly deal: DealState } | { readonly kind: 'play' };

export interface SavedGame {
  readonly version: typeof SAVE_VERSION;
  readonly draft: PlayersDraft;
  readonly preset: PresetId;
  readonly rules: HouseRules;
  readonly pin: string;
  readonly game: MafiaState;
  readonly step: SavedStep;
  readonly nightSeed: number;
  /** Set when the PIN was reset by a long hold; the table sees a warning (Host mode). */
  readonly pinWasReset?: boolean;
  /** The host's notes and markers (Host screens: Notes, Markers). */
  readonly hostNotes?: HostNotes;
  /** Where the host was inside the night or day (resume lands on the same call, timer kept). */
  readonly place?: Place | null;
}

export function serialize(save: SavedGame): string {
  return JSON.stringify(save);
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;

/** Reads a saved game, or null when there is none, it is from another version, or it is broken. */
export function parseSave(raw: string | null | undefined): SavedGame | null {
  if (!raw) return null;
  let v: unknown;
  try {
    v = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!isObj(v) || v.version !== SAVE_VERSION) return null;
  const game = v.game;
  if (!isObj(game) || !Array.isArray(game.players) || !isObj(game.phase) || typeof game.phase.kind !== 'string') return null;
  if (!isObj(v.step) || (v.step.kind !== 'deal' && v.step.kind !== 'play')) return null;
  if (typeof v.pin !== 'string' || typeof v.nightSeed !== 'number' || !isObj(v.draft) || !isObj(v.rules)) return null;
  return v as unknown as SavedGame;
}

/** Worth offering "resume"? A finished game is not. */
export function isResumable(save: SavedGame | null): save is SavedGame {
  return !!save && save.game.phase.kind !== 'over';
}
