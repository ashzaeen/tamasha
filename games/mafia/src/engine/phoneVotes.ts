import type { PlayerId } from '@tamasha/core';
import { submitVotes } from './day';
import { findPlayer, living, requireAlive } from './helpers';
import { shownWeight, voteWeight, votesThatCanBeCast } from './voting';
import type { MafiaState, Vote } from './types';

function requireOpenVote(state: MafiaState): { round: 1 | 2; candidates: readonly PlayerId[] | null } {
  if (state.phase.kind !== 'day' || state.phase.step.kind !== 'voting') throw new Error('No vote is open');
  return { round: state.phase.step.round, candidates: state.phase.step.candidates };
}

/** Who may not vote today: silenced, vote-banned and sent-away players (spec, "Day" step 2). */
export function barredVoters(state: MafiaState): PlayerId[] {
  return Object.keys(state.dayMarks ?? {}) as PlayerId[];
}

/**
 * Spec, "Voting": on everyone's phones votes are public and live. Until the
 * timer ends a vote can be changed, unless the house rule locks it. With
 * "majority ends the day early", a majority closes the vote at once.
 */
export function castVote(state: MafiaState, from: PlayerId, choice: PlayerId | null): MafiaState {
  const { candidates } = requireOpenVote(state);
  const voter = requireAlive(state, from);
  if (barredVoters(state).includes(from)) throw new Error(`${voter.name} cannot vote today`);
  const rules = state.settings.houseRules;
  if (choice === null) {
    if (!rules.voteForNobody) throw new Error('Voting for nobody is not allowed');
  } else {
    requireAlive(state, choice);
    if (candidates && !candidates.includes(choice)) throw new Error('The revote is only among the tied players');
  }
  const live = state.liveVotes ?? {};
  if (from in live && rules.voteChanging === 'locked') throw new Error('Votes are locked');
  const next: MafiaState = { ...state, liveVotes: { ...live, [from]: choice } };
  if (rules.majorityEndsDayEarly && majorityReached(next)) return closeVote(next);
  return next;
}

function liveList(state: MafiaState): Vote[] {
  return Object.entries(state.liveVotes ?? {}).map(([voter, choice]) => ({ voter: voter as PlayerId, choice }));
}

function majorityReached(state: MafiaState): boolean {
  const counts = new Map<string, number>();
  for (const v of liveList(state)) {
    if (v.choice === null) continue;
    const who = findPlayer(state, v.voter);
    counts.set(v.choice, (counts.get(v.choice) ?? 0) + voteWeight(who, state.settings.limits, state.revealed));
  }
  const need = votesThatCanBeCast(state.players, state.settings.limits, state.revealed, barredVoters(state)) / 2;
  return [...counts.values()].some((n) => n > need);
}

/** Counts the live votes (spec, "Voting"). Players who never voted did not vote. */
export function closeVote(state: MafiaState): MafiaState {
  requireOpenVote(state);
  const votes = liveList(state);
  return { ...submitVotes(state, votes), liveVotes: {} };
}

export interface LiveVoteView {
  readonly voter: PlayerId;
  readonly choice: PlayerId | null;
}

/** What the table sees while a vote is open: who has voted for whom, and each name's count (a Hammerer counts once). */
export function liveVoteView(state: MafiaState): { votes: LiveVoteView[]; counts: Record<string, number>; waiting: PlayerId[] } {
  const open = state.phase.kind === 'day' && state.phase.step.kind === 'voting';
  if (!open) return { votes: [], counts: {}, waiting: [] };
  const votes = liveList(state);
  const counts: Record<string, number> = {};
  for (const v of votes) {
    if (v.choice === null) continue;
    const who = findPlayer(state, v.voter);
    counts[v.choice] = (counts[v.choice] ?? 0) + shownWeight(who, state.settings.limits, state.revealed);
  }
  const barred = barredVoters(state);
  const waiting = living(state.players).filter((p) => !barred.includes(p.id) && !(p.id in (state.liveVotes ?? {}))).map((p) => p.id);
  return { votes, counts, waiting };
}
