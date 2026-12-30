import type { Locale, LocalizedText, PlayerId } from '@tamasha/core';

/** Spec, "Cards and decks": the four themes. */
export const THEMES = ['family', 'student', 'dhaka', 'love'] as const;
export type Theme = (typeof THEMES)[number];

/** Spec, "Twists". */
export const TWIST_IDS = [
  'murubbi-ashche',
  'pasher-basar-aunty',
  'current-gese',
  'mehman-ashche',
  'choto-bhai',
  'bua',
  'rishta-uncle',
] as const;
export type TwistId = (typeof TWIST_IDS)[number];

export interface PromptCard {
  readonly id: string;
  readonly text: string;
  /** Spec, "Two-blank prompts": 1 or 2 cards needed. */
  readonly blanks: 1 | 2;
  readonly theme: Theme | null;
  /** Mature cards only appear when Family friendly is off. */
  readonly mature: boolean;
  readonly custom: boolean;
}

export interface AnswerCard {
  readonly id: string;
  readonly text: string;
  readonly theme: Theme | null;
  readonly mature: boolean;
  readonly custom: boolean;
}

/** One language's deck, as data (spec, "Cards and decks"). Packs will supply these later. */
export interface Deck {
  readonly language: Locale;
  readonly prompts: readonly Omit<PromptCard, 'custom'>[];
  readonly answers: readonly Omit<AnswerCard, 'custom'>[];
  /** Awkward questions for Rishta Uncle. */
  readonly rishtaQuestions: readonly string[];
  /** Harmless loser's dares (spec, "Ending and edge cases"). */
  readonly dares: readonly string[];
}

export type Phase =
  | 'submitting'
  | 'ashche'
  | 'reveal'
  | 'pick'
  | 'vote'
  | 'nalish'
  | 'rishta'
  | 'result'
  | 'over';

/** A card played into a blank: from the hand, or written by the player. */
export type Slot =
  | { readonly kind: 'card'; readonly card: AnswerCard }
  | { readonly kind: 'own'; readonly text: string };

/** What a player asks to play into one blank. */
export type Play = { readonly card: string } | { readonly own: string };

export type PlayerStatus = 'active' | 'disconnected' | 'left';

export interface PlayerState {
  id: PlayerId;
  name: string;
  score: number;
  hand: AnswerCard[];
  status: PlayerStatus;
  /** Swap is once per game. */
  swapUsed: boolean;
  /** Write-your-own answers used. */
  ownUsed: number;
  ghushUsed: number;
  nalishUsed: number;
  joinedRound: number;
  /** Optional, cosmetic, public (an id from the screens' avatar list). */
  avatar?: string;
}

export interface Submission {
  playerId: PlayerId;
  slots: Slot[];
  bribed: boolean;
}

export interface AnswerEntry {
  /** Opaque, assigned after the shuffle: reveals nothing about the writer or submit order. */
  id: string;
  writer: PlayerId | 'aunty';
  slots: Slot[];
  bribed: boolean;
}

export interface NalishClaim {
  by: PlayerId;
  accused: PlayerId | 'aunty';
  correct: boolean;
}

export interface RishtaState {
  target: PlayerId;
  question: string | null;
  votes: Record<string, 'up' | 'down'>;
}

export interface RoundState {
  number: number;
  suddenDeath: boolean;
  prompt: PromptCard;
  /** null in group vote (everyone answers and votes) */
  murubbiId: PlayerId | null;
  participants: PlayerId[];
  /** One phone: the order of turns. */
  turnOrder: PlayerId[];
  submissions: Record<string, Submission>;
  /** Players who missed the timer and sit out (Skip, shaming, lose a point). */
  missed: PlayerId[];
  shamed: PlayerId[];
  ghushed: PlayerId[];
  /** One phone: who opened the blank card this turn. */
  blankOpenedBy: PlayerId[];
  innocentSwapped: PlayerId[];
  /** The one deadline of the current timed phase; null when untimed. */
  deadline: number | null;
  heckleAt: number | null;
  /** Waiting players' heckle reactions, newest last (spec, "Screen flow (own phones)": Waiting). Absent until the first. */
  heckles?: Heckle[];
  twist: TwistId | null;
  aunty: Slot[] | null;
  blackout: boolean;
  exposed: { playerId: PlayerId; card: AnswerCard } | null;
  rishtaQuestion: string | null;
  answers: AnswerEntry[] | null;
  revealed: number;
  votes: Record<string, string>;
  winners: string[];
  nalish: NalishClaim | null;
  writersRevealed: boolean;
  rishta: RishtaState | null;
  /** Filled in by resolveRound. */
  deltas: Record<string, number>;
}

export interface RoundRecord {
  round: number;
  suddenDeath: boolean;
  murubbiId: PlayerId | null;
  promptId: string;
  promptText: string;
  twist: TwistId | null;
  answers: { answerId: string; writer: PlayerId | 'aunty'; text: string; bribed: boolean; own: boolean }[];
  winners: { answerId: string; writer: PlayerId | 'aunty'; text: string; award: number }[];
  auntyWon: boolean;
  /** Who "lost to Aunty": the Murubbi who picked her, or the voters in group vote. */
  lostToAunty: PlayerId[];
  nalish: NalishClaim | null;
  missed: PlayerId[];
  shamed: PlayerId[];
  bribes: { playerId: PlayerId; won: boolean }[];
  ownAnswers: { playerId: PlayerId; text: string }[];
  deltas: Record<string, number>;
  rishta: { target: PlayerId; delta: number } | null;
}

export interface PauseState {
  reason: 'host' | 'few-players';
  at: number;
  remaining: number | null;
}

export interface GameResult {
  winnerIds: PlayerId[];
  loserIds: PlayerId[];
  /** Index into the deck's dares, picked by a winner. */
  dare: number | null;
}

export type { Locale, LocalizedText };

/** A waiting player's reaction: an index into the screens' fixed heckle list. Public, like a shout across the room. */
export interface Heckle {
  by: PlayerId;
  heckle: number;
  at: number;
}
