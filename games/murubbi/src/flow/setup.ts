import { hasUniqueNames, playerId, type Locale, type Player } from '@tamasha/core';
import { applyPreset, makeSettings, validateSettings, type MurubbiSettings, type PresetId } from '../engine';

/** Spec, "Overview": 3-10 players. */
export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 10;
/** Long names break the cups and the hold key. */
export const MAX_NAME = 16;

/** What the setup screen collects before a game. */
export interface SetupDraft {
  readonly mode: MurubbiSettings['mode'];
  /** Spec, "Cards and decks": chosen before every game, so it starts empty. */
  readonly deckLanguage: Locale | null;
  readonly preset: PresetId;
  readonly names: readonly string[];
  readonly familyFriendly: boolean;
}

export const EMPTY_DRAFT: SetupDraft = {
  mode: 'one-phone',
  deckLanguage: null,
  preset: 'classic',
  names: ['', '', ''],
  familyFriendly: true,
};

export type SetupProblem = 'language' | 'few' | 'many' | 'duplicate';

export function cleanName(raw: string): string {
  return raw.replace(/\s+/g, ' ').trim().slice(0, MAX_NAME);
}

export function filledNames(draft: SetupDraft): string[] {
  return draft.names.map(cleanName).filter((n) => n.length > 0);
}

/** Why the game cannot start yet, first problem first; empty when it can. */
export function setupProblems(draft: SetupDraft): SetupProblem[] {
  const out: SetupProblem[] = [];
  if (draft.deckLanguage === null) out.push('language');
  const names = filledNames(draft);
  if (draft.mode === 'one-phone') {
    if (names.length < MIN_PLAYERS) out.push('few');
    if (names.length > MAX_PLAYERS) out.push('many');
    if (!hasUniqueNames(names.map((name, i) => ({ id: playerId(String(i)), name })))) out.push('duplicate');
  }
  return out;
}

/** Players in the order typed: that is the join order the Murubbi role follows. */
export function draftPlayers(draft: SetupDraft): Player[] {
  return filledNames(draft).map((name, i) => ({ id: playerId(`p${i + 1}`), name }));
}

/** Full engine settings from the draft: defaults, then the preset, then the room. */
export function draftSettings(draft: SetupDraft): MurubbiSettings {
  const base = makeSettings({ mode: draft.mode, deckLanguage: draft.deckLanguage, familyFriendly: draft.familyFriendly });
  const withPreset = applyPreset(base, draft.preset);
  // Presets keep the room and language. Family friendly follows the draft, except Dawat Safe forces it on.
  const settings = { ...withPreset, familyFriendly: draft.preset === 'dawat-safe' || draft.familyFriendly };
  const errors = validateSettings(settings);
  if (errors.length > 0) throw new Error(errors[0]);
  return settings;
}
