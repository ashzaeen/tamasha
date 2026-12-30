import type { PlayerId } from '@tamasha/core';
import { living, requireAlive } from './helpers';
import type { RoleLimits } from './roles';
import type { HouseRules } from './settings';
import type { PlayerState, Vote, VoteOutcome } from './types';

/** Cards shown to everyone, by player id. */
export type Revealed = Readonly<Record<string, unknown>>;

/**
 * Spec, "Voting": Mayor votes count extra (Town table, Mayor: 2 votes), only
 * once the Mayor has revealed (DECISIONS #16).
 */
export function voteWeight(player: PlayerState, limits: RoleLimits, revealed: Revealed): number {
  if (player.role === 'hammerer') return limits.hammerer.votes;
  return player.role === 'mayor' && revealed[player.id] !== undefined ? limits.mayor.votes : 1;
}

/** What the table sees: like voteWeight, but a Hammerer's vote shows as one (spec: "secretly"). */
export function shownWeight(player: PlayerState, limits: RoleLimits, revealed: Revealed): number {
  return player.role === 'hammerer' ? 1 : voteWeight(player, limits, revealed);
}

/** Every vote the living players could cast, weighted ("Majority": more than half of the votes that can be cast). */
export function votesThatCanBeCast(
  players: readonly PlayerState[],
  limits: RoleLimits,
  revealed: Revealed,
  excluded: readonly PlayerId[] = [],
): number {
  return living(players)
    .filter((p) => !excluded.includes(p.id))
    .reduce((n, p) => n + voteWeight(p, limits, revealed), 0);
}

const NOBODY = '__nobody__';

export interface Tally {
  /** Weighted votes per player id; votes for nobody are under `nobody`. */
  readonly counts: Readonly<Record<string, number>>;
  /** Counts as shown publicly (a Hammerer counts once). */
  readonly shown: Readonly<Record<string, number>>;
  readonly nobody: number;
  readonly outcome: VoteOutcome;
}

/**
 * Counts one round of votes (spec, "Voting" and "House rules": Votes needed,
 * Tied vote, Voting for nobody).
 *
 * - Majority: a player leaves with more than half of the votes that can be cast.
 * - Most votes: the single highest count leaves.
 * - A tie at the top goes to a revote among the tied players on round 1 if
 *   the house rule says revote; a second tie, or the "nobody" rule, removes nobody.
 * - If nobody gets the votes needed, nobody leaves.
 */
export function tallyVotes(
  players: readonly PlayerState[],
  votes: readonly Vote[],
  rules: HouseRules,
  limits: RoleLimits,
  round: 1 | 2,
  candidates: readonly PlayerId[] | null,
  revealed: Revealed = {},
  /** Players who may not vote today (silenced or sent away). */
  excluded: readonly PlayerId[] = [],
): Tally {
  const seen = new Set<PlayerId>();
  const counts = new Map<string, number>();
  const shownCounts: Record<string, number> = {};
  for (const v of votes) {
    const voter = requireAlive({ players }, v.voter);
    if (seen.has(v.voter)) throw new Error(`${voter.name} voted twice`);
    if (excluded.includes(v.voter)) throw new Error(`${voter.name} cannot vote today`);
    seen.add(v.voter);
    if (v.choice === null) {
      if (!rules.voteForNobody) throw new Error('Voting for nobody is not allowed');
    } else {
      requireAlive({ players }, v.choice);
      if (candidates && !candidates.includes(v.choice)) throw new Error('The revote is only among the tied players');
    }
    const key = v.choice ?? NOBODY;
    counts.set(key, (counts.get(key) ?? 0) + voteWeight(voter, limits, revealed));
    if (key !== NOBODY) shownCounts[key] = (shownCounts[key] ?? 0) + shownWeight(voter, limits, revealed);
  }

  const nobody = counts.get(NOBODY) ?? 0;
  const playerCounts: Record<string, number> = {};
  for (const [k, n] of counts) if (k !== NOBODY) playerCounts[k] = n;

  const top = Math.max(0, ...counts.values());
  const leaders = [...counts.entries()].filter(([, n]) => n === top && top > 0).map(([k]) => k);
  const done = (outcome: VoteOutcome): Tally => ({ counts: playerCounts, shown: shownCounts, nobody, outcome });

  if (leaders.length === 0) return done({ kind: 'nobody' });
  if (leaders.length === 1) {
    const [only] = leaders as [string];
    const enough = rules.votesNeeded === 'most' || top > votesThatCanBeCast(players, limits, revealed, excluded) / 2;
    if (!enough || only === NOBODY) return done({ kind: 'nobody' });
    return done({ kind: 'out', target: only as PlayerId });
  }

  // A tie at the top.
  const tiedPlayers = players.filter((p) => leaders.includes(p.id)).map((p) => p.id);
  if (round === 1 && rules.tiedVote === 'revote' && tiedPlayers.length > 0) {
    return done({ kind: 'revote', candidates: tiedPlayers });
  }
  return done({ kind: 'nobody' });
}
