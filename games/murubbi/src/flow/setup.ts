import type { AvatarId } from '@tamasha/ui';
import { hasUniqueNames, playerId, type Locale, type Player } from '@tamasha/core';
import { applyPreset, makeSettings, mergeSettings, validateSettings, type DeepPartial, type MurubbiSettings, type PresetId } from '../engine';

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
  /** Optional avatar per name row, same index as `names` (spec, "Screen flow (one phone)" step 1). */
  readonly avatars: readonly (AvatarId | null)[];
  readonly familyFriendly: boolean;
  /** Changes made in the settings sheet on top of the preset. Choosing a preset clears them. */
  readonly changes: DeepPartial<MurubbiSettings>;
  /** Spec, "Custom cards": players add prompts and answers before a game. */
  readonly customPrompts: readonly string[];
  readonly customAnswers: readonly string[];
}

export const EMPTY_DRAFT: SetupDraft = {
  mode: 'one-phone',
  deckLanguage: null,
  preset: 'classic',
  names: ['', '', ''],
  avatars: [],
  familyFriendly: true,
  changes: {},
  customPrompts: [],
  customAnswers: [],
};

/** Longest custom card, matching the engine's write-your-own limit. */
export const MAX_CARD = 140;
const BLANK = /_{3,}/;

/** A custom prompt always has a blank to fill: add one at the end if the writer left it out. */
export function normalizePrompt(raw: string): string {
  const text = raw.replace(/\s+/g, ' ').trim().slice(0, MAX_CARD);
  if (!text) return '';
  if (BLANK.test(text)) return text;
  const stop = /[\u0980-\u09FF]/.test(text) ? '।' : '.';
  return `${text.replace(/[.।?!]$/, '')} ___${stop}`;
}

export function normalizeAnswer(raw: string): string {
  return raw.replace(/\s+/g, ' ').trim().slice(0, MAX_CARD);
}

export type SetupProblem = 'language' | 'few' | 'many' | 'duplicate' | 'name';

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
  } else if (cleanName(draft.names[0] ?? '') === '') {
    // Everyone's phones: only the host types a name here; the rest join from their phones.
    out.push('name');
  }
  return out;
}

/** Players in the order typed: that is the join order the Murubbi role follows. */
export function draftPlayers(draft: SetupDraft): Player[] {
  return filledNames(draft).map((name, i) => ({ id: playerId(`p${i + 1}`), name }));
}

/** Avatars by player id, for the players `draftPlayers` makes. Rows without a name are skipped. */
export function draftAvatars(draft: SetupDraft): Record<string, AvatarId> {
  const out: Record<string, AvatarId> = {};
  let n = 0;
  draft.names.forEach((raw, i) => {
    if (!cleanName(raw)) return;
    n += 1;
    const a = draft.avatars[i];
    if (a) out[`p${n}`] = a;
  });
  return out;
}

/** Name rows with their avatars: removing a row removes its avatar too. */
export function removeRow(draft: SetupDraft, i: number): SetupDraft {
  return { ...draft, names: draft.names.filter((_, j) => j !== i), avatars: draft.avatars.filter((_, j) => j !== i) };
}

export function setRowAvatar(draft: SetupDraft, i: number, avatar: AvatarId | null): SetupDraft {
  const avatars = draft.names.map((_, j) => (j === i ? avatar : (draft.avatars[j] ?? null)));
  return { ...draft, avatars };
}

/** Full engine settings from the draft: defaults, then the preset, then the room, then the sheet's changes. */
export function draftSettings(draft: SetupDraft): MurubbiSettings {
  const settings = previewSettings(draft);
  const errors = validateSettings(settings);
  if (errors.length > 0) throw new Error(errors[0]);
  return settings;
}

/** The settings the sheet shows, without validating (the language may still be unset). */
export function previewSettings(draft: SetupDraft): MurubbiSettings {
  const base = makeSettings({ mode: draft.mode, deckLanguage: draft.deckLanguage, familyFriendly: draft.familyFriendly });
  const withPreset = applyPreset(base, draft.preset);
  const room = {
    ...withPreset,
    familyFriendly: draft.preset === 'dawat-safe' || draft.familyFriendly,
    customPrompts: [...draft.customPrompts],
    customAnswers: [...draft.customAnswers],
  };
  return mergeSettings(room, draft.changes);
}

/** Merge two partial changes: objects merge, arrays and values replace. */
export function mergeChanges<T>(a: DeepPartial<T>, b: DeepPartial<T>): DeepPartial<T> {
  if (b === null || typeof b !== 'object' || Array.isArray(b)) return b;
  if (a === null || typeof a !== 'object' || Array.isArray(a)) return b;
  const out: Record<string, unknown> = { ...(a as object) };
  for (const [k, v] of Object.entries(b as object)) out[k] = mergeChanges((a as Record<string, unknown>)[k] as never, v as never);
  return out as DeepPartial<T>;
}
