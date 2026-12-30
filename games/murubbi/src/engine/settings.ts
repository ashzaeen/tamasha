import type { Locale, LocalizedText, PlayerId } from '@tamasha/core';
import { THEMES, TWIST_IDS, type Deck, type Theme, type TwistId } from './types';

/** Spec, "Settings and defaults". */
export type PlayMode = 'own-phones' | 'one-phone';
export type Judging = 'murubbi' | 'group-vote';
export type CardSource = 'built-in' | 'custom' | 'both';
export type MissedTimer = 'random-card' | 'skip' | 'shame' | 'lose-point';
export type TwistFrequency = 'rarely' | 'sometimes' | 'often';
export type JoinMidGame = 'anytime' | 'at-zero' | 'host-approval' | 'lobby-only';
export type HostRole = 'plays' | 'host-only';
export type GameEnd =
  | { kind: 'points'; target: number }
  | { kind: 'rounds'; rounds: number }
  | { kind: 'endless' };

export interface TwistPoints {
  /** Rishta Uncle: thumbs up. */
  rishtaUp: number;
  /** Rishta Uncle: thumbs down (a positive number that is subtracted). */
  rishtaDown: number;
  /** Naming Aunty in a Nalish when she wins. */
  auntyNalish: number;
}

export interface EndScreenSettings {
  titles: boolean;
  bestAnswers: boolean;
  shareImage: boolean;
  /** Spec: player names on the shareable image are a host toggle, off by default. */
  shareImageNames: boolean;
  loserDare: boolean;
}

export interface MurubbiSettings {
  mode: PlayMode;
  tv: boolean;
  /** null until the game master picks one: it is chosen before every game. */
  deckLanguage: Locale | null;
  themes: Theme[];
  familyFriendly: boolean;
  cardSource: CardSource;
  /** 'auto' is 7 on own phones and 4 on one phone. Otherwise 3-10. */
  handSize: 'auto' | number;
  /** Write-your-own answers per player per game. null is unlimited, 0 is none. */
  writeYourOwn: number | null;
  judging: Judging;
  gameEnd: GameEnd;
  /** Seconds. null is off. */
  answerTimer: number | null;
  missedTimer: MissedTimer;
  /** Two-blank prompts (about 1 in 10). */
  twoBlankPrompts: boolean;
  twists: {
    enabled: boolean;
    frequency: TwistFrequency;
    toggles: Record<TwistId, boolean>;
    points: TwistPoints;
  };
  joinMidGame: JoinMidGame;
  endScreen: EndScreenSettings;
  hostRole: HostRole;
  /** The host's player id, so a host-only game master can be left out of play. */
  hostId: PlayerId | null;
  allowNegativeScores: boolean;
  /**
   * How often one player may use Nalish or Ghush per game. null is no limit.
   * The spec says "once per game" in one place and counts bribes and Nalish
   * records in the end titles; see the status file for the ruling.
   */
  moveLimit: number | null;
  /** Players' own prompts and answers, added before a game. Family friendly does not filter them. */
  customPrompts: string[];
  customAnswers: string[];
  /** Host removed these card ids. */
  removedCardIds: string[];
  /** Replace the built-in deck for a language (packs). */
  decks: Partial<Record<Locale, Deck>>;
}

export type DeepPartial<T> = T extends readonly unknown[]
  ? T
  : T extends object
    ? { [K in keyof T]?: DeepPartial<T[K]> }
    : T;

const allToggles = (on: boolean): Record<TwistId, boolean> =>
  Object.fromEntries(TWIST_IDS.map((id) => [id, on])) as Record<TwistId, boolean>;

export const DEFAULT_SETTINGS: MurubbiSettings = {
  mode: 'own-phones',
  tv: false,
  deckLanguage: null,
  themes: [...THEMES],
  familyFriendly: true,
  cardSource: 'both',
  handSize: 'auto',
  writeYourOwn: 2,
  judging: 'murubbi',
  gameEnd: { kind: 'points', target: 5 },
  answerTimer: 45,
  missedTimer: 'random-card',
  twoBlankPrompts: true,
  twists: {
    enabled: false,
    frequency: 'sometimes',
    toggles: allToggles(true),
    points: { rishtaUp: 1, rishtaDown: 1, auntyNalish: 1 },
  },
  joinMidGame: 'anytime',
  endScreen: { titles: true, bestAnswers: true, shareImage: true, shareImageNames: false, loserDare: true },
  hostRole: 'plays',
  hostId: null,
  allowNegativeScores: false,
  moveLimit: null,
  customPrompts: [],
  customAnswers: [],
  removedCardIds: [],
  decks: {},
};

/** Deep-merge plain objects. Arrays and primitives in the patch replace. */
export function deepMerge<T>(a: T, b: unknown): T {
  if (b === undefined) return a;
  if (Array.isArray(b) || b === null || typeof b !== 'object') return b as T;
  if (a === null || typeof a !== 'object' || Array.isArray(a)) return b as T;
  const out: any = { ...a };
  for (const k of Object.keys(b as object)) out[k] = deepMerge((a as any)[k], (b as any)[k]);
  return out;
}

/** Merge a partial over a base. */
export function mergeSettings(base: MurubbiSettings, patch: DeepPartial<MurubbiSettings>): MurubbiSettings {
  return deepMerge(base, patch);
}

/** Build full settings from defaults plus changes. */
export function makeSettings(patch: DeepPartial<MurubbiSettings> = {}): MurubbiSettings {
  return mergeSettings(DEFAULT_SETTINGS, patch);
}

export const DEFAULT_HAND_OWN_PHONES = 7;
export const DEFAULT_HAND_ONE_PHONE = 4;
export const MIN_HAND = 3;
export const MAX_HAND = 10;

export function handSizeOf(s: MurubbiSettings): number {
  if (s.handSize === 'auto') return s.mode === 'one-phone' ? DEFAULT_HAND_ONE_PHONE : DEFAULT_HAND_OWN_PHONES;
  return s.handSize;
}

/** Returns a list of problems; empty means the settings are playable. */
export function validateSettings(s: MurubbiSettings): string[] {
  const errors: string[] = [];
  if (s.deckLanguage !== 'bn' && s.deckLanguage !== 'en') errors.push('Choose a deck language before every game.');
  if (s.mode !== 'own-phones' && s.mode !== 'one-phone') errors.push('Unknown mode.');
  if (s.handSize !== 'auto' && (!Number.isInteger(s.handSize) || s.handSize < MIN_HAND || s.handSize > MAX_HAND)) {
    errors.push(`Hand size is ${MIN_HAND}-${MAX_HAND}.`);
  }
  if (s.themes.length === 0) errors.push('Pick at least one theme.');
  if (s.writeYourOwn !== null && (!Number.isInteger(s.writeYourOwn) || s.writeYourOwn < 0)) {
    errors.push('Write-your-own is none, a number or unlimited.');
  }
  if (s.answerTimer !== null && !(s.answerTimer > 0)) errors.push('The answer timer is a positive number of seconds or off.');
  if (s.gameEnd.kind === 'points' && !(s.gameEnd.target >= 1)) errors.push('The point target must be at least 1.');
  if (s.gameEnd.kind === 'rounds' && !(s.gameEnd.rounds >= 1)) errors.push('Rounds must be at least 1.');
  if (s.moveLimit !== null && !(s.moveLimit >= 1)) errors.push('The move limit is a positive number or none.');
  return errors;
}

/** Settings that cannot change mid-game (spec, "Settings screen"). */
export const LOCKED_MID_GAME = ['mode', 'deckLanguage'] as const;

export type PresetId = 'classic' | 'pura-pagol' | 'quick-adda' | 'dawat-safe';

export interface Preset {
  readonly id: PresetId;
  readonly name: LocalizedText;
  readonly summary: LocalizedText;
  readonly changes: DeepPartial<MurubbiSettings>;
}

/** Spec, "Settings screen": the four presets. */
export const PRESETS: readonly Preset[] = [
  {
    id: 'classic',
    name: { bn: 'ক্লাসিক', en: 'Classic' },
    summary: { bn: 'সব ডিফল্ট: টুইস্ট বন্ধ, ৫ পয়েন্ট', en: 'All defaults: no twists, 5 points' },
    changes: {},
  },
  {
    id: 'pura-pagol',
    name: { bn: 'পুরা পাগল', en: 'Pura Pagol' },
    summary: { bn: 'সব টুইস্ট চালু, ঘন ঘন', en: 'All twists on, often' },
    changes: { twists: { enabled: true, frequency: 'often', toggles: allToggles(true) } },
  },
  {
    id: 'quick-adda',
    name: { bn: 'কুইক আড্ডা', en: 'Quick Adda' },
    summary: { bn: '৩ পয়েন্ট, ৩০ সেকেন্ডের টাইমার', en: '3 points, 30-second timer' },
    changes: { gameEnd: { kind: 'points', target: 3 }, answerTimer: 30 },
  },
  {
    id: 'dawat-safe',
    name: { bn: 'দাওয়াত সেইফ', en: 'Dawat Safe' },
    summary: { bn: 'ফ্যামিলি ফ্রেন্ডলি, সব টুইস্ট চালু, মাঝেসাঝে', en: 'Family friendly, all twists on, rarely' },
    changes: { familyFriendly: true, twists: { enabled: true, frequency: 'rarely', toggles: allToggles(true) } },
  },
];

/** The room, the language and the cards are not part of a preset. */
const PRESET_KEEPS = [
  'mode',
  'tv',
  'deckLanguage',
  'hostRole',
  'hostId',
  'customPrompts',
  'customAnswers',
  'removedCardIds',
  'decks',
] as const;

/** Apply a preset to the current settings: everything resets to defaults plus the preset, except the room and cards. */
export function applyPreset(current: MurubbiSettings, id: PresetId): MurubbiSettings {
  const preset = PRESETS.find((p) => p.id === id);
  if (!preset) throw new Error(`Unknown preset "${id}"`);
  const next = mergeSettings(DEFAULT_SETTINGS, preset.changes);
  for (const k of PRESET_KEEPS) (next as any)[k] = (current as any)[k];
  return next;
}
