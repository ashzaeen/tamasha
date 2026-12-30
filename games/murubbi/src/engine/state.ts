import type { Player, PlayerId } from '@tamasha/core';
import type { Pile } from './deck';
import type { MurubbiSettings, DeepPartial } from './settings';
import type { AnswerCard, GameResult, PauseState, Phase, PlayerState, PromptCard, RoundRecord, RoundState } from './types';

export interface MurubbiState {
  settings: MurubbiSettings;
  /** Applied at the start of the next round (spec, "Settings screen"). */
  pendingSettings: DeepPartial<MurubbiSettings> | null;
  /** Join order. Players who left stay in the list, flagged. */
  players: PlayerState[];
  /** Waiting for the host to approve (Joining mid-game: host approval). */
  pendingJoins: Player[];
  phase: Phase;
  roundNumber: number;
  round: RoundState | null;
  prompts: Pile<PromptCard>;
  answers: Pile<AnswerCard>;
  /** The Murubbi who actually judged the last round. */
  lastMurubbiId: PlayerId | null;
  history: RoundRecord[];
  /** Rounds until the next surprise twist. */
  twistsIn: number;
  lastTwist: string | null;
  pause: PauseState | null;
  /** Tied leaders who play a sudden-death prompt. */
  suddenDeath: PlayerId[] | null;
  result: GameResult | null;
}

export const SUBMIT_MS_BLANK_BONUS = 30_000;
export const NALISH_MS = 5_000;
export const ASHCHE_MS = 5_000;
export const HECKLE_MS = 30_000;
export const RISHTA_MS = 20_000;
export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 10;
export const MAX_OWN_LENGTH = 140;

export function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

export function player(s: MurubbiState, id: PlayerId | string): PlayerState {
  const p = s.players.find((x) => x.id === id);
  if (!p) throw new Error(`Unknown player "${id}"`);
  return p;
}

/** Players currently in the game: connected, not left. A host-only game master is never in `players`. */
export function present(s: MurubbiState): PlayerState[] {
  return s.players.filter((p) => p.status === 'active');
}

export function requireRound(s: MurubbiState): RoundState {
  if (!s.round) throw new Error('No round in progress.');
  return s.round;
}

export function requirePhase(s: MurubbiState, ...phases: Phase[]): void {
  if (!phases.includes(s.phase)) throw new Error(`Not allowed in the "${s.phase}" phase.`);
}

export function requireNotPaused(s: MurubbiState): void {
  if (s.pause) throw new Error('The game is paused.');
}
