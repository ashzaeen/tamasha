import type { PlayerId } from '@tamasha/core';
import { applyDeaths, convertExecutioners, requireAlive, updatePlayer } from './helpers';
import type { DayRecord, DayStep, GameEvent, MafiaState, Vote, VoteOutcome, VoteRound } from './types';
import { tallyVotes } from './voting';
import { settleWin } from './win';

function requireDay(state: MafiaState): { day: number; step: DayStep } {
  if (state.phase.kind !== 'day') throw new Error('Not day');
  return { day: state.phase.day, step: state.phase.step };
}

function withStep(state: MafiaState, step: DayStep): MafiaState {
  const { day } = requireDay(state);
  return { ...state, phase: { kind: 'day', day, step } };
}

function updateDay(state: MafiaState, change: (d: DayRecord) => DayRecord): MafiaState {
  const { day } = requireDay(state);
  const existing = state.days.find((d) => d.day === day);
  const base: DayRecord = existing ?? { day, rounds: [], votedOut: null, proxy: null, eliminated: null };
  const next = change(base);
  const days = existing ? state.days.map((d) => (d.day === day ? next : d)) : [...state.days, next];
  return { ...state, days };
}

/** Spec, "House rules": Vote on day one (day start) is talk only by default. */
export function votingAllowedToday(state: MafiaState): boolean {
  const rules = state.settings.houseRules;
  const dayOneOfDayStart = rules.startsWith === 'day' && state.dayCount === 1;
  return !(dayOneOfDayStart && rules.dayOneVote === 'talk-only');
}

function requireVotingAllowed(state: MafiaState): void {
  if (!votingAllowedToday(state)) throw new Error('Day one is talk only under these house rules');
}

/** Discussion ends and hands go up (spec, "Day" step 4). */
export function startVote(state: MafiaState): MafiaState {
  const { step } = requireDay(state);
  if (step.kind !== 'discussion') throw new Error('The vote has already started');
  requireVotingAllowed(state);
  return withStep(state, { kind: 'voting', round: 1, candidates: null });
}

/** The host enters the counted hands; the engine applies the house rules. */
export function submitVotes(state: MafiaState, votes: readonly Vote[]): MafiaState {
  const { step } = requireDay(state);
  if (step.kind !== 'voting') throw new Error('No vote is open');
  const tally = tallyVotes(state.players, votes, state.settings.houseRules, state.settings.limits, step.round, step.candidates, state.revealed, Object.keys(state.dayMarks ?? {}) as PlayerId[]);
  const round: VoteRound = { round: step.round, votes, tally: tally.counts, shown: tally.shown, outcome: tally.outcome };
  const logged = updateDay(state, (d) => ({ ...d, rounds: [...d.rounds, round] }));
  return applyOutcome(logged, tally.outcome);
}

/** The host taps who is out, or nobody (spec, "Screen flows: stage 1": Vote). */
export function hostVoteOut(state: MafiaState, target: PlayerId | null): MafiaState {
  const { step } = requireDay(state);
  if (step.kind !== 'discussion' && step.kind !== 'voting') throw new Error('The vote is already settled');
  requireVotingAllowed(state);
  if (target !== null) requireAlive(state, target);
  const outcome: VoteOutcome = target === null ? { kind: 'nobody' } : { kind: 'out', target };
  const round: VoteRound = { round: step.kind === 'voting' ? step.round : 1, votes: null, tally: {}, outcome };
  return applyOutcome(updateDay(state, (d) => ({ ...d, rounds: [...d.rounds, round] })), outcome);
}

function applyOutcome(state: MafiaState, outcome: VoteOutcome): MafiaState {
  const { day } = requireDay(state);
  if (outcome.kind === 'revote') return withStep(state, { kind: 'voting', round: 2, candidates: outcome.candidates });
  const announced: MafiaState = {
    ...state,
    events: [...state.events, { kind: 'voted-out', visibility: 'public', player: outcome.kind === 'out' ? outcome.target : null, day }],
  };
  if (outcome.kind === 'nobody') {
    return withStep(announced, { kind: 'after-vote', eliminated: null, lastWords: null });
  }
  const accused = outcome.target;
  const withVoted = updateDay(announced, (d) => ({ ...d, votedOut: accused }));
  // Spec, "Day" step 5: the Proxy may step in before the card is shown. The
  // verdict step happens on every vote-out, so the table cannot tell whether
  // a Proxy is alive; the host confirms or records the Proxy.
  return withStep(withVoted, { kind: 'verdict', accused });
}

/** A living Proxy with a use left, who is not the voted-out player (Town table, Proxy: once). */
export function proxyCanStepIn(state: MafiaState, accused: PlayerId): boolean {
  return state.players.some((p) => p.role === 'proxy' && p.alive && p.charges > 0 && p.id !== accused);
}

/** The voted-out player leaves. A voted-out Jester wins and the game continues (spec, "Winning"). */
function eliminateByVote(state: MafiaState, accused: PlayerId): MafiaState {
  const player = requireAlive(state, accused);
  // Spec, "Table rulings": the Prince survives being voted out once. Nobody was voted out, so no Jester or Executioner win.
  if (player.role === 'prince' && player.charges > 0) {
    const spared: MafiaState = {
      ...state,
      players: updatePlayer(state.players, accused, (p) => ({ ...p, charges: p.charges - 1 })),
      events: [...state.events, { kind: 'prince-survived', visibility: 'public', player: accused }],
    };
    return withStep(spared, { kind: 'after-vote', eliminated: null, lastWords: null });
  }
  const dead = applyDeaths(state, [accused], 'day');
  const jester = player.role === 'jester';
  const events: GameEvent[] = [
    ...dead.events,
    { kind: 'cause-of-death', visibility: 'host', player: accused, causes: ['vote'] },
    ...(jester ? [{ kind: 'jester-win', visibility: 'host', player: accused } as const] : []),
  ];
  const next = updateDay(
    {
      ...state,
      ...dead,
      events,
      jesterWins: jester ? [...state.jesterWins, accused] : state.jesterWins,
    },
    (d) => ({ ...d, eliminated: accused }),
  );
  // Spec, "Winning": the Executioner wins when their target is voted out, and the game continues.
  const hunters = state.players.filter((p) => p.alive && p.role === 'executioner' && p.assigned === accused);
  const won: MafiaState = {
    ...next,
    jesterWins: [...next.jesterWins, ...hunters.map((h) => h.id)],
    events: [...next.events, ...hunters.map((h) => ({ kind: 'executioner-win', visibility: 'host', player: h.id }) as const)],
  };
  // A lover who dies with the voted-out player may have been someone's Executioner target.
  const partner = state.players.filter((p) => p.alive && p.id !== accused && !won.players.find((x) => x.id === p.id)?.alive).map((p) => p.id);
  const converted = convertExecutioners(won, partner);
  const lastWords = state.settings.houseRules.lastWords ? accused : null;
  return settleWin(withStep(converted, { kind: 'after-vote', eliminated: accused, lastWords }));
}

/** No Proxy steps in: the voted-out player leaves. */
export function confirmVoteOut(state: MafiaState): MafiaState {
  const { step } = requireDay(state);
  if (step.kind !== 'verdict') throw new Error('Nobody is waiting on a verdict');
  return eliminateByVote(state, step.accused);
}

/**
 * The Proxy dies in place of the voted-out player, announced openly before
 * the card is shown ("Table rulings": Proxy). The voted-out player was not
 * eliminated, so a Jester saved this way does not win ("Role clashes").
 * The Proxy's death is like any other: last words and card reveal follow the
 * house rules (DECISIONS #19).
 */
export function proxyStepIn(state: MafiaState, proxyId: PlayerId): MafiaState {
  const { step } = requireDay(state);
  if (step.kind !== 'verdict') throw new Error('Nobody is waiting on a verdict');
  const proxy = requireAlive(state, proxyId);
  if (proxy.role !== 'proxy' || proxy.charges <= 0 || proxyId === step.accused) {
    throw new Error(`${proxy.name} cannot step in`);
  }
  const spent: MafiaState = {
    ...state,
    players: updatePlayer(state.players, proxyId, (p) => ({ ...p, charges: p.charges - 1 })),
    events: [...state.events, { kind: 'proxy-stepped-in', visibility: 'public', proxy: proxyId, accused: step.accused }],
  };
  const dead = applyDeaths(spent, [proxyId], 'day');
  const next = updateDay(
    {
      ...spent,
      ...dead,
      events: [...dead.events, { kind: 'cause-of-death', visibility: 'host', player: proxyId, causes: ['proxy'] }],
    },
    (d) => ({ ...d, proxy: proxyId, eliminated: proxyId }),
  );
  const lastWords = state.settings.houseRules.lastWords ? proxyId : null;
  return settleWin(withStep(convertExecutioners(next, [proxyId]), { kind: 'after-vote', eliminated: proxyId, lastWords }));
}

/** Mayor: can reveal as Mayor (Town table). The card becomes public. */
export function revealMayor(state: MafiaState, playerId: PlayerId): MafiaState {
  requireDay(state);
  const p = requireAlive(state, playerId);
  if (p.role !== 'mayor') throw new Error(`${p.name} is not the Mayor`);
  if (state.revealed[playerId]) return state;
  return {
    ...state,
    revealed: { ...state.revealed, [playerId]: 'mayor' },
    events: [...state.events, { kind: 'mayor-revealed', visibility: 'public', player: playerId }],
  };
}

/** Day ends and night falls (spec, "Gameplay": the game alternates night and day). */
export function endDay(state: MafiaState): MafiaState {
  const { step } = requireDay(state);
  if (step.kind === 'voting' || step.kind === 'verdict') throw new Error('Finish the vote first');
  // Spec, "Table rulings": a Tough Guy attacked in the night dies when the day ends.
  const doomed = (state.doomed ?? []).filter((id) => state.players.find((p) => p.id === id)?.alive);
  if (doomed.length > 0) {
    const dead = applyDeaths(state, doomed, 'day');
    const hit = settleWin(convertExecutioners({
      ...state,
      ...dead,
      doomed: [],
      events: [...dead.events, ...doomed.map((player) => ({ kind: 'cause-of-death', visibility: 'host', player, causes: ['tough-guy'] }) as const)],
    }, doomed));
    return hit.phase.kind === 'over' ? hit : startNight(hit);
  }
  return startNight({ ...state, doomed: [] });
}

export function startNight(state: MafiaState): MafiaState {
  const night = state.nightCount + 1;
  return {
    ...state,
    nightCount: night,
    choices: { byActor: {} },
    silentDay: false,
    dayMarks: {},
    phase: { kind: 'night', night },
    events: [...state.events, { kind: 'phase', visibility: 'public', phase: 'night', number: night }],
  };
}

export function startDay(state: MafiaState): MafiaState {
  const day = state.dayCount + 1;
  return {
    ...state,
    dayCount: day,
    phase: { kind: 'day', day, step: { kind: 'discussion' } },
    events: [...state.events, { kind: 'phase', visibility: 'public', phase: 'day', number: day }],
  };
}
