import type { LocalizedText } from '@tamasha/core';
import type { REACTIONS } from '../engine';

/**
 * Sounds for the host phone (DECISIONS #36; spec "Host screens": Sounds,
 * "Table rulings": discussion timer alarm and night sound). Players' phones
 * never play sounds at night (spec "Player screens": Night).
 * Ids match @tamasha/ui's SoundId; this module stays free of the player.
 */
export type BoardSound = 'gong' | 'morning' | 'drumroll' | 'sting' | 'crow' | 'whoosh';

/** The host's sound effects board, in the order the keys show. */
export const BOARD_SOUNDS: readonly { readonly id: BoardSound; readonly label: LocalizedText }[] = [
  { id: 'gong', label: { bn: 'রাত নামলো (ঘণ্টা)', en: 'Night falls (gong)' } },
  { id: 'morning', label: { bn: 'সকাল হলো', en: 'Morning' } },
  { id: 'drumroll', label: { bn: 'ঢোলের বাড়ি', en: 'Drum roll' } },
  { id: 'sting', label: { bn: 'টানটান উত্তেজনা', en: 'Drama' } },
  { id: 'crow', label: { bn: 'কাকের ডাক', en: 'Crow' } },
  { id: 'whoosh', label: { bn: 'হুশ!', en: 'Whoosh' } },
];

/** Each out-of-game reaction plays its own sound on the host phone (spec "Player screens": sound reactions). */
export const REACTION_SOUNDS: Readonly<Record<(typeof REACTIONS)[number], 'clap' | 'laugh' | 'gasp' | 'boo' | 'fire' | 'sob'>> = {
  clap: 'clap',
  laugh: 'laugh',
  gasp: 'gasp',
  boo: 'boo',
  fire: 'fire',
  sob: 'sob',
};

export function reactionSound(reaction: string): (typeof REACTION_SOUNDS)[keyof typeof REACTION_SOUNDS] | null {
  return (REACTION_SOUNDS as Record<string, (typeof REACTION_SOUNDS)[keyof typeof REACTION_SOUNDS]>)[reaction] ?? null;
}

/** True once, on the tick a countdown reaches zero (not when a screen opens already at zero). */
export function crossedZero(previous: number | null, left: number): boolean {
  return previous !== null && previous > 0 && left === 0;
}

/** Ambient night track (spec "Table rulings": Night sound). On by default; the host switches it on the sounds board. */
export const NIGHT_AMBIENT_VOLUME = 0.6;

type Listener = (on: boolean) => void;
let nightSoundOn = true;
const listeners = new Set<Listener>();

export function nightSound(): boolean {
  return nightSoundOn;
}

export function setNightSound(on: boolean): void {
  if (on === nightSoundOn) return;
  nightSoundOn = on;
  for (const l of listeners) l(on);
}

export function onNightSound(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
