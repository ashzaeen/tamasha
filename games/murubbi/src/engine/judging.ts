import type { EngineContext, PlayerId } from '@tamasha/core';
import { dealHands, discardCards, removeFromHand } from './deal';
import { addScore, leaders, lowest, nalishPenalty } from './scoring';
import type { MurubbiState } from './state';
import { HECKLE_MS, NALISH_MS, RISHTA_MS, player, present, requireNotPaused, requirePhase, requireRound } from './state';
import type { AnswerEntry, RoundRecord, RoundState, Slot } from './types';

export function slotText(slot: Slot): string {
  return slot.kind === 'card' ? slot.card.text : slot.text;
}

export function answerText(a: { slots: readonly Slot[] }): string {
  return a.slots.map(slotText).join(' / ');
}

export function findAnswer(round: RoundState, answerId: string): AnswerEntry {
  const a = round.answers?.find((x) => x.id === answerId);
  if (!a) throw new Error(`Unknown answer "${answerId}".`);
  return a;
}

/** Credit points to a player and remember the real change for the round. */
function award(s: MurubbiState, round: RoundState, id: string, delta: number): number {
  const actual = addScore(s, id, delta);
  round.deltas[id] = (round.deltas[id] ?? 0) + actual;
  return actual;
}

/** Spec, "Each round" step 3: shuffled, nameless answers. Ids are given after the shuffle. */
export function startReveal(s: MurubbiState, ctx: EngineContext): void {
  const round = requireRound(s);
  const entries: Omit<AnswerEntry, 'id'>[] = [];
  for (const pid of round.participants) {
    const sub = round.submissions[pid];
    if (sub) entries.push({ writer: sub.playerId, slots: sub.slots, bribed: sub.bribed });
  }
  if (round.aunty) entries.push({ writer: 'aunty', slots: round.aunty, bribed: false });
  round.deadline = null;
  if (entries.length === 0) {
    round.answers = [];
    resolveRound(s, ctx);
    return;
  }
  round.answers = ctx.rng.shuffle(entries).map((e, i) => ({ ...e, id: `a${i + 1}` }));
  round.revealed = 0;
  s.phase = 'reveal';
}

/** The Murubbi (or, in group vote, anyone in the round or the host) shows the next answer. */
export function revealNext(s: MurubbiState, ctx: EngineContext, by?: PlayerId): void {
  requireNotPaused(s);
  requirePhase(s, 'reveal');
  const round = requireRound(s);
  if (by !== undefined) {
    if (round.murubbiId !== null ? by !== round.murubbiId : !round.participants.includes(by)) {
      throw new Error('Only the Murubbi shows the answers.');
    }
  }
  const answers = round.answers as AnswerEntry[];
  round.revealed += 1;
  if (round.revealed < answers.length) return;
  if (round.murubbiId !== null) {
    s.phase = 'pick';
    round.heckleAt = ctx.now + HECKLE_MS;
  } else if (answers.length < 2) {
    resolveRound(s, ctx);
  } else {
    s.phase = 'vote';
  }
}

/** Spec, "Each round" step 4: the Murubbi picks. The pick is never forced. */
export function pick(s: MurubbiState, ctx: EngineContext, playerId: PlayerId, answerId: string): void {
  requireNotPaused(s);
  requirePhase(s, 'pick');
  const round = requireRound(s);
  if (playerId !== round.murubbiId) throw new Error('Only the Murubbi picks the winner.');
  findAnswer(round, answerId);
  round.winners = [answerId];
  enterNalish(s, ctx);
}

/** Group vote: not for your own card. Votes can be changed until voting closes. */
export function vote(s: MurubbiState, ctx: EngineContext, playerId: PlayerId, answerId: string): void {
  requireNotPaused(s);
  requirePhase(s, 'vote');
  const round = requireRound(s);
  const voter = player(s, playerId);
  if (voter.status !== 'active' || !round.participants.includes(playerId)) throw new Error('You are not voting this round.');
  const answer = findAnswer(round, answerId);
  if (answer.writer === playerId) throw new Error('You cannot vote for your own card.');
  round.votes[playerId] = answerId;
  if (voters(s).every((id) => round.votes[id] !== undefined)) closeVoting(s, ctx);
}

export function voters(s: MurubbiState): PlayerId[] {
  const round = requireRound(s);
  return round.participants.filter((id) => player(s, id).status === 'active');
}

/** Spec, "Judging": the most votes scores, and ties all score. */
export function closeVoting(s: MurubbiState, ctx: EngineContext): void {
  requirePhase(s, 'vote');
  const round = requireRound(s);
  const tally: Record<string, number> = {};
  for (const answerId of Object.values(round.votes)) tally[answerId] = (tally[answerId] ?? 0) + 1;
  const top = Math.max(0, ...Object.values(tally));
  round.winners = top === 0 ? [] : Object.keys(tally).filter((id) => tally[id] === top);
  enterNalish(s, ctx);
}

export function voteTally(round: RoundState): Record<string, number> {
  const tally: Record<string, number> = {};
  for (const a of round.answers ?? []) tally[a.id] = 0;
  for (const answerId of Object.values(round.votes)) tally[answerId] = (tally[answerId] ?? 0) + 1;
  return tally;
}

function winnerWriters(round: RoundState): (PlayerId | 'aunty')[] {
  return round.winners.map((id) => findAnswer(round, id).writer);
}

/** Who may call Nalish: everyone except the Murubbi and the writer. */
export function nalishCallers(s: MurubbiState): PlayerId[] {
  const round = requireRound(s);
  const writers = winnerWriters(round);
  return present(s)
    .map((p) => p.id)
    .filter((id) => id !== round.murubbiId && !writers.includes(id));
}

function enterNalish(s: MurubbiState, ctx: EngineContext): void {
  const round = requireRound(s);
  // No Nalish with no winner, in sudden death, or with nobody left to call it.
  if (round.winners.length === 0 || round.suddenDeath || nalishCallers(s).length === 0) {
    resolveRound(s, ctx);
    return;
  }
  s.phase = 'nalish';
  round.deadline = ctx.now + NALISH_MS;
}

/**
 * Spec, "Player moves": before the writer is revealed, name who wrote the
 * winning answer. Only the first call each round counts.
 */
export function callNalish(
  s: MurubbiState,
  ctx: EngineContext,
  by: PlayerId,
  accused: PlayerId | 'aunty',
): void {
  requireNotPaused(s);
  requirePhase(s, 'nalish');
  const round = requireRound(s);
  if (round.deadline !== null && ctx.now > round.deadline) throw new Error('The Nalish window is closed.');
  if (round.nalish) throw new Error('Someone already called Nalish this round.');
  if (!nalishCallers(s).includes(by)) throw new Error('You cannot call Nalish this round.');
  if (accused === by) throw new Error('You cannot name yourself.');
  if (accused === 'aunty') {
    if (!round.aunty) throw new Error('There is no Aunty this round.');
  } else if (!round.participants.includes(accused)) {
    throw new Error('That player did not answer this round.');
  }
  const caller = player(s, by);
  const limit = s.settings.moveLimit;
  if (limit !== null && caller.nalishUsed >= limit) throw new Error('You have used Nalish the most times you can.');
  caller.nalishUsed += 1;
  round.nalish = { by, accused, correct: winnerWriters(round).includes(accused) };
  resolveRound(s, ctx);
}

/** The window closed with no call. */
export function closeNalish(s: MurubbiState, ctx: EngineContext): void {
  requirePhase(s, 'nalish');
  resolveRound(s, ctx);
}

/** Reveal the writers, score the round, discard played cards and refill hands. */
export function resolveRound(s: MurubbiState, ctx: EngineContext): void {
  const round = requireRound(s);
  const answers = round.answers ?? [];
  round.writersRevealed = true;
  round.deadline = null;
  const twists = s.settings.twists.points;
  const winners = round.winners.map((id) => findAnswer(round, id));
  const bribesLive = round.murubbiId !== null && !round.suddenDeath;

  // Ghush: the point is paid whether or not the bribe works (spec, "Player moves").
  const bribes: RoundRecord['bribes'] = [];
  for (const a of answers) {
    if (!a.bribed || a.writer === 'aunty') continue;
    award(s, round, a.writer, -1);
    bribes.push({ playerId: a.writer, won: round.winners.includes(a.id) });
  }

  const awards: RoundRecord['winners'] = [];
  const claim = round.nalish;
  for (const w of winners) {
    if (w.writer === 'aunty') {
      awards.push({ answerId: w.id, writer: 'aunty', text: answerText(w), award: 0 });
      continue;
    }
    // A bribe that wins scores 2 instead of 1.
    const base = bribesLive && w.bribed ? 2 : 1;
    // A correct Nalish takes the writer's point, even if it wins the game.
    const stolen = claim?.correct === true && claim.accused === w.writer;
    const got = award(s, round, stolen ? (claim as NonNullable<typeof claim>).by : w.writer, base);
    awards.push({ answerId: w.id, writer: w.writer, text: answerText(w), award: got });
  }

  const auntyWon = winners.some((w) => w.writer === 'aunty');
  if (claim) {
    const caller = player(s, claim.by);
    if (claim.correct) {
      // Naming Aunty still earns points, and the bribes are lost.
      if (claim.accused === 'aunty') award(s, round, claim.by, twists.auntyNalish);
    } else {
      award(s, round, claim.by, -nalishPenalty(caller.score));
    }
  }

  const lostToAunty: PlayerId[] = [];
  if (auntyWon) {
    if (round.murubbiId !== null) lostToAunty.push(round.murubbiId);
    else {
      const auntyIds = winners.filter((w) => w.writer === 'aunty').map((w) => w.id);
      for (const [voter, answerId] of Object.entries(round.votes)) if (auntyIds.includes(answerId)) lostToAunty.push(voter as PlayerId);
    }
  }

  // Played cards go to the discard pile and are reshuffled when the deck runs out.
  for (const a of answers) {
    if (a.writer === 'aunty') {
      discardCards(s, a.slots.flatMap((sl) => (sl.kind === 'card' ? [sl.card] : [])));
      continue;
    }
    const writer = player(s, a.writer);
    for (const sl of a.slots) {
      if (sl.kind === 'card' && removeFromHand(writer, sl.card.id)) discardCards(s, [sl.card]);
    }
  }
  s.prompts.discard.push(round.prompt);
  dealHands(s, ctx);

  const record: RoundRecord = {
    round: round.number,
    suddenDeath: round.suddenDeath,
    murubbiId: round.murubbiId,
    promptId: round.prompt.id,
    promptText: round.prompt.text,
    twist: round.twist,
    answers: answers.map((a) => ({
      answerId: a.id,
      writer: a.writer,
      text: answerText(a),
      bribed: a.bribed,
      own: a.slots.some((sl) => sl.kind === 'own'),
    })),
    winners: awards,
    auntyWon,
    lostToAunty,
    nalish: claim,
    missed: [...round.missed],
    shamed: [...round.shamed],
    bribes,
    ownAnswers: answers.flatMap((a) =>
      a.writer === 'aunty'
        ? []
        : a.slots.flatMap((sl) => (sl.kind === 'own' ? [{ playerId: a.writer as PlayerId, text: sl.text }] : [])),
    ),
    deltas: { ...round.deltas },
    rishta: null,
  };
  s.history.push(record);
  if (round.murubbiId !== null) s.lastMurubbiId = round.murubbiId;

  // Rishta Uncle: the room judges the winner's answer to an awkward question.
  const first = winners.find((w) => w.writer !== 'aunty');
  if (round.twist === 'rishta-uncle' && first && !round.suddenDeath) {
    const pool = winners.filter((w) => w.writer !== 'aunty');
    const target = (pool[ctx.rng.int(pool.length)] as AnswerEntry).writer as PlayerId;
    if (present(s).some((p) => p.id !== target)) {
      round.rishta = { target, question: round.rishtaQuestion, votes: {} };
      s.phase = 'rishta';
      round.deadline = ctx.now + RISHTA_MS;
      return;
    }
  }
  finishRound(s, ctx);
}

export function rishtaVoters(s: MurubbiState): PlayerId[] {
  const round = requireRound(s);
  return present(s)
    .map((p) => p.id)
    .filter((id) => id !== round.rishta?.target);
}

export function rishtaVote(s: MurubbiState, ctx: EngineContext, by: PlayerId, v: 'up' | 'down'): void {
  requireNotPaused(s);
  requirePhase(s, 'rishta');
  const round = requireRound(s);
  const rishta = round.rishta as NonNullable<typeof round.rishta>;
  if (!rishtaVoters(s).includes(by)) throw new Error('You cannot vote on this one.');
  rishta.votes[by] = v;
  if (rishtaVoters(s).every((id) => rishta.votes[id] !== undefined)) closeRishta(s, ctx);
}

/** Spec, "Surprise twists": thumbs up +1, thumbs down -1 (adjustable), a tie changes nothing. */
export function closeRishta(s: MurubbiState, ctx: EngineContext): void {
  requirePhase(s, 'rishta');
  const round = requireRound(s);
  const rishta = round.rishta as NonNullable<typeof round.rishta>;
  const votes = Object.values(rishta.votes);
  const up = votes.filter((x) => x === 'up').length;
  const down = votes.length - up;
  const pts = s.settings.twists.points;
  const wanted = up > down ? pts.rishtaUp : down > up ? -pts.rishtaDown : 0;
  const actual = wanted === 0 ? 0 : award(s, round, rishta.target, wanted);
  const record = s.history[s.history.length - 1] as RoundRecord;
  record.rishta = { target: rishta.target, delta: actual };
  record.deltas = { ...round.deltas };
  round.deadline = null;
  finishRound(s, ctx);
}

/** True when the game's end condition is met (spec, "Judging, scoring and winning"). */
export function endConditionMet(s: MurubbiState): boolean {
  const end = s.settings.gameEnd;
  if (end.kind === 'points') return s.players.some((p) => p.status !== 'left' && p.score >= end.target);
  if (end.kind === 'rounds') return s.roundNumber >= end.rounds;
  return false;
}

/**
 * Close the game, or start a sudden-death tie-break when leaders are tied.
 * Ends when the condition is met, or when a sudden-death round has been played.
 */
export function evaluateEnd(s: MurubbiState): void {
  if (s.suddenDeath === null && !endConditionMet(s)) return;
  const top = leaders(s) as PlayerId[];
  if (top.length > 1) {
    s.suddenDeath = top;
    s.phase = 'result';
    return;
  }
  s.suddenDeath = null;
  s.result = { winnerIds: top, loserIds: lowest(s).filter((id) => !top.includes(id as PlayerId)) as PlayerId[], dare: null };
  s.phase = 'over';
}

export function finishRound(s: MurubbiState, _ctx: EngineContext): void {
  s.phase = 'result';
  evaluateEnd(s);
}
