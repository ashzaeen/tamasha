import type { MurubbiState } from './state';
import { player } from './state';

/** Spec, "Lowest score": stops at zero unless negatives are on. */
export function addScore(s: MurubbiState, playerId: string, delta: number): number {
  const p = player(s, playerId);
  const before = p.score;
  const next = before + delta;
  p.score = s.settings.allowNegativeScores ? next : Math.max(0, next);
  return p.score - before;
}

/** Points a wrong Nalish costs: 1, but a player on 0 or less risks nothing (spec, "Player moves"). */
export function nalishPenalty(score: number): number {
  return score >= 1 ? 1 : 0;
}

export function leaders(s: MurubbiState): string[] {
  const ps = s.players.filter((p) => p.status !== 'left');
  const top = Math.max(...ps.map((p) => p.score));
  return ps.filter((p) => p.score === top).map((p) => p.id);
}

export function lowest(s: MurubbiState): string[] {
  const ps = s.players.filter((p) => p.status !== 'left');
  const low = Math.min(...ps.map((p) => p.score));
  return ps.filter((p) => p.score === low).map((p) => p.id);
}
