import { hasUniqueNames, playerId, type Player } from '@tamasha/core';
import { meta } from '../meta';

/**
 * The Players step of setup (spec "Setup and dealing" step 2 and
 * "Screen flows: stage 1" step 1). Pure: the screen keeps one of these in state.
 */
export interface PlayersDraft {
  /** Names in table order. Empty when `numbered` is on. */
  readonly names: readonly string[];
  /** No-names option: everyone is "Player 1", "Player 2" and so on. */
  readonly numbered: boolean;
  /** How many numbered players, used only when `numbered` is on. */
  readonly count: number;
}

export type PlayersIssue = 'too-few' | 'too-many' | 'duplicate' | 'empty-name';

export const emptyDraft: PlayersDraft = { names: [], numbered: false, count: meta.players.min };

const clampCount = (n: number) => Math.max(meta.players.min, Math.min(meta.players.max, Math.round(n)));

export function addName(draft: PlayersDraft, name: string): PlayersDraft {
  const clean = name.trim().replace(/\s+/g, ' ');
  if (!clean || draft.names.length >= meta.players.max) return draft;
  return { ...draft, names: [...draft.names, clean] };
}

export function removeName(draft: PlayersDraft, index: number): PlayersDraft {
  return { ...draft, names: draft.names.filter((_, i) => i !== index) };
}

export function renameAt(draft: PlayersDraft, index: number, name: string): PlayersDraft {
  return { ...draft, names: draft.names.map((n, i) => (i === index ? name.trim().replace(/\s+/g, ' ') : n)) };
}

export function setNumbered(draft: PlayersDraft, numbered: boolean): PlayersDraft {
  return { ...draft, numbered, count: numbered && draft.names.length >= meta.players.min ? clampCount(draft.names.length) : draft.count };
}

export function setCount(draft: PlayersDraft, count: number): PlayersDraft {
  return { ...draft, count: clampCount(count) };
}

/** True when `name` would clash with a name already on the list (case and spacing ignored). */
export function isDuplicate(draft: PlayersDraft, name: string): boolean {
  const key = name.trim().replace(/\s+/g, ' ').toLocaleLowerCase();
  return !!key && draft.names.some((n) => n.toLocaleLowerCase() === key);
}

/** Every reason the list cannot start a game yet. Empty means ready. */
export function issues(draft: PlayersDraft): PlayersIssue[] {
  const out: PlayersIssue[] = [];
  const n = playerCount(draft);
  if (n < meta.players.min) out.push('too-few');
  if (n > meta.players.max) out.push('too-many');
  if (!draft.numbered) {
    if (draft.names.some((name) => !name.trim())) out.push('empty-name');
    if (!hasUniqueNames(toPlayers(draft, (i) => String(i + 1)))) out.push('duplicate');
  }
  return out;
}

export function playerCount(draft: PlayersDraft): number {
  return draft.numbered ? draft.count : draft.names.length;
}

/**
 * The players handed to the engine. Numbered players get their number as a
 * name; `numberedName` lets the screen localise it ("Player 3" / "প্লেয়ার ৩").
 */
export function toPlayers(draft: PlayersDraft, numberedName: (index: number) => string): Player[] {
  if (draft.numbered) {
    return Array.from({ length: draft.count }, (_, i) => ({ id: playerId(`p${i + 1}`), name: numberedName(i) }));
  }
  return draft.names.map((name, i) => ({ id: playerId(`p${i + 1}`), name }));
}
