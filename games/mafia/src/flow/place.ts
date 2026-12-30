import type { MafiaState } from '../engine';
import type { NightCall } from './night';

/**
 * Where the host was inside a night or a day, saved with the game so a resume
 * lands on the same screen (spec "Saving and reconnecting": resume after a
 * call, a crash or a dead battery). Host phone only.
 */
export type NightAt = { readonly kind: 'intro' | 'dawn' } | { readonly kind: 'call' | 'result'; readonly index: number };

export interface NightPlace {
  readonly kind: 'night';
  readonly night: number;
  /** The night's call list as it was built at nightfall; host tools may change who is alive mid-night. */
  readonly calls: readonly NightCall[];
  readonly at: NightAt;
}

export interface DayPlace {
  readonly kind: 'day';
  readonly day: number;
  /** Headlines already read this morning. */
  readonly headline: number;
  /** When the discussion timer runs out (epoch ms), or null before it starts. */
  readonly endsAt: number | null;
}

export type Place = NightPlace | DayPlace;

/** The saved night place, if it belongs to the night the game is in. */
export function nightPlaceFor(place: Place | null | undefined, state: MafiaState): NightPlace | null {
  if (!place || place.kind !== 'night' || state.phase.kind !== 'night' || state.phase.night !== place.night) return null;
  if (place.at.kind === 'call' || place.at.kind === 'result') {
    if (place.at.index < 0 || place.at.index >= place.calls.length) return null;
  }
  return place;
}

/** The saved day place, if it belongs to the day the game is in. */
export function dayPlaceFor(place: Place | null | undefined, state: MafiaState): DayPlace | null {
  if (!place || place.kind !== 'day' || state.phase.kind !== 'day' || state.phase.day !== place.day) return null;
  return place;
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;

/** Reads a saved place back; anything malformed means "start of the phase". */
export function parsePlace(v: unknown): Place | null {
  if (!isObj(v)) return null;
  if (v.kind === 'day') {
    if (typeof v.day !== 'number' || typeof v.headline !== 'number') return null;
    if (v.endsAt !== null && typeof v.endsAt !== 'number') return null;
    return { kind: 'day', day: v.day, headline: v.headline, endsAt: v.endsAt as number | null };
  }
  if (v.kind === 'night') {
    if (typeof v.night !== 'number' || !Array.isArray(v.calls) || !isObj(v.at)) return null;
    const at = v.at;
    if (at.kind === 'intro' || at.kind === 'dawn') return { kind: 'night', night: v.night, calls: v.calls as NightCall[], at: { kind: at.kind } };
    if ((at.kind === 'call' || at.kind === 'result') && typeof at.index === 'number')
      return { kind: 'night', night: v.night, calls: v.calls as NightCall[], at: { kind: at.kind, index: at.index } };
  }
  return null;
}
