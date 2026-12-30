import type { LocalizedText } from '@tamasha/core';
import type { REACTIONS } from '../engine';

/** The out-of-game reactions (engine REACTIONS): what the button shows and what a screen reader says. */
export const REACTION_FACES: Readonly<Record<(typeof REACTIONS)[number], { readonly emoji: string; readonly label: LocalizedText }>> = {
  clap: { emoji: '👏', label: { bn: 'তালি', en: 'Clap' } },
  laugh: { emoji: '😂', label: { bn: 'হাসি', en: 'Laugh' } },
  gasp: { emoji: '😱', label: { bn: 'আঁতকে ওঠা', en: 'Gasp' } },
  boo: { emoji: '👎', label: { bn: 'দুয়ো', en: 'Boo' } },
  fire: { emoji: '🔥', label: { bn: 'আগুন', en: 'Fire' } },
  sob: { emoji: '😭', label: { bn: 'কান্না', en: 'Sob' } },
};
