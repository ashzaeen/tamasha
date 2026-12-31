import type { EngineContext, Player, PlayerId } from '@tamasha/core';
import { hasUniqueNames } from '@tamasha/core';
import { checkSubmitting, nextInRotation } from './round';
import { closeVoting, resolveRound, closeRishta, rishtaVoters, voters } from './judging';
import type { MurubbiState } from './state';
import { MAX_PLAYERS, MIN_PLAYERS, HECKLE_MS, player, present } from './state';
import { lowest } from './scoring';
import { isAvatarId } from './avatars';
import type { PlayerState } from './types';

export function newPlayerState(s: MurubbiState, p: Player, score: number): PlayerState {
  const avatar = joinAvatar(s, p);
  return {
    ...(avatar ? { avatar } : {}),
    id: p.id,
    name: p.name,
    score,
    hand: [],
    status: 'active',
    swapUsed: false,
    ownUsed: 0,
    ghushUsed: 0,
    nalishUsed: 0,
    joinedRound: s.roundNumber + 1,
  };
}

/**
 * DECISIONS #38: the avatar picked on the join page comes in with the player.
 * Dropped quietly if it is not an avatar id or someone already wears it (they can pick again in the game).
 */
function joinAvatar(s: MurubbiState, p: Player): string | undefined {
  const a = p.avatar;
  if (typeof a !== 'string' || !isAvatarId(a)) return undefined;
  return s.players.some((o) => o.status !== 'left' && o.avatar === a) ? undefined : a;
}

function inGame(s: MurubbiState): PlayerState[] {
  return s.players.filter((p) => p.status !== 'left');
}

/** Spec, "Joining mid-game": at the lowest score, or at zero. Gets a hand next round. */
function addPlayer(s: MurubbiState, p: Player): void {
  const lowestScore = s.players.find((x) => x.id === lowest(s)[0])?.score ?? 0;
  s.players.push(newPlayerState(s, p, s.settings.joinMidGame === 'at-zero' ? 0 : lowestScore));
}

export function join(s: MurubbiState, ctx: EngineContext, p: Player): void {
  if (s.phase === 'over') throw new Error('The game is over.');
  if (s.settings.joinMidGame === 'lobby-only') throw new Error('Joining closed when the game started.');
  if (s.settings.hostRole === 'host-only' && p.id === s.settings.hostId) throw new Error('The host is not playing.');
  const names = [...inGame(s), ...s.pendingJoins].map((x) => ({ id: x.id, name: x.name }));
  if (names.some((x) => x.id === p.id)) throw new Error('That player is already here.');
  if (!hasUniqueNames([...names, p])) throw new Error('Names must be different.');
  if (inGame(s).length + s.pendingJoins.length >= MAX_PLAYERS) throw new Error('The game is full.');
  if (s.settings.joinMidGame === 'host-approval') {
    s.pendingJoins.push({ id: p.id, name: p.name, ...(p.avatar ? { avatar: p.avatar } : {}) });
    return;
  }
  addPlayer(s, p);
  syncPause(s, ctx);
}

export function approve(s: MurubbiState, ctx: EngineContext, id: PlayerId, accept: boolean): void {
  const at = s.pendingJoins.findIndex((p) => p.id === id);
  if (at === -1) throw new Error('Nobody is waiting with that id.');
  const [p] = s.pendingJoins.splice(at, 1) as [Player];
  if (!accept) return;
  if (inGame(s).length >= MAX_PLAYERS) throw new Error('The game is full.');
  addPlayer(s, p);
  syncPause(s, ctx);
}

/** Spec, "Ending and edge cases": a disconnected player rejoins with the same hand and score. */
export function setPresence(s: MurubbiState, ctx: EngineContext, id: PlayerId, status: 'active' | 'disconnected' | 'left'): void {
  const p = player(s, id);
  if (p.status === 'left') throw new Error('That player left the game.');
  if (p.status === status) return;
  p.status = status;
  if (s.phase === 'over') return;
  const round = s.round;
  if (status === 'left' && round && (s.phase === 'submitting' || s.phase === 'ashche')) {
    // A player who is gone for good has no answer; their cards stay in their hand.
    delete round.submissions[id];
    round.missed = round.missed.filter((x) => x !== id);
  }
  syncPause(s, ctx);
  if (!s.pause) settle(s, ctx);
}

/** After a change in who is here: replace a missing Murubbi, then move on if everyone left is done. */
export function settle(s: MurubbiState, ctx: EngineContext): void {
  const round = s.round;
  if (!round || s.pause) return;
  fixMurubbi(s, ctx);
  switch (s.phase) {
    case 'submitting':
      checkSubmitting(s, ctx);
      break;
    case 'vote':
      if (voters(s).length > 0 && voters(s).every((id) => round.votes[id] !== undefined)) closeVoting(s, ctx);
      break;
    case 'rishta':
      if (rishtaVoters(s).every((id) => round.rishta?.votes[id] !== undefined)) closeRishta(s, ctx);
      break;
    default:
      break;
  }
}

/**
 * Spec, "Ending and edge cases": when the Murubbi leaves, the next player
 * judges the round and their own answer is dropped.
 */
export function fixMurubbi(s: MurubbiState, ctx: EngineContext): void {
  const round = s.round;
  if (!round || round.murubbiId === null) return;
  if (s.phase !== 'submitting' && s.phase !== 'ashche' && s.phase !== 'reveal' && s.phase !== 'pick') return;
  if (player(s, round.murubbiId).status === 'active') return;
  const old = round.murubbiId;
  const candidates = present(s).filter((p) => round.participants.includes(p.id));
  const saved = s.lastMurubbiId;
  s.lastMurubbiId = old;
  const next = nextInRotation(s, candidates, ctx);
  s.lastMurubbiId = saved;
  if (!next) return;
  round.murubbiId = next.id;
  round.participants = round.participants.filter((id) => id !== next.id);
  round.turnOrder = round.turnOrder.filter((id) => id !== next.id);
  round.missed = round.missed.filter((id) => id !== next.id);
  delete round.submissions[next.id];
  const at = round.ghushed.indexOf(next.id);
  if (at !== -1) {
    round.ghushed.splice(at, 1);
    next.ghushUsed = Math.max(0, next.ghushUsed - 1);
  }
  if (round.answers) {
    const gone = round.answers.findIndex((a) => a.writer === next.id);
    if (gone !== -1) {
      round.answers.splice(gone, 1);
      round.answers.forEach((a, i) => (a.id = `a${i + 1}`));
      if (gone < round.revealed) round.revealed -= 1;
    }
    if (round.answers.length === 0) {
      resolveRound(s, ctx);
      return;
    }
    if (s.phase === 'reveal' && round.revealed >= round.answers.length) {
      s.phase = 'pick';
      round.heckleAt = ctx.now + HECKLE_MS;
    }
  }
}

/** Spec, "Ending and edge cases": fewer than 3 players pauses the game. */
export function syncPause(s: MurubbiState, ctx: EngineContext): void {
  if (s.phase === 'over') return;
  const enough = present(s).length >= MIN_PLAYERS;
  if (!enough && !s.pause) pauseGame(s, ctx, 'few-players');
  else if (enough && s.pause?.reason === 'few-players') resumeGame(s, ctx);
}

export function pauseGame(s: MurubbiState, ctx: EngineContext, reason: 'host' | 'few-players'): void {
  if (s.pause) throw new Error('Already paused.');
  const round = s.round;
  const remaining = round?.deadline != null ? Math.max(0, round.deadline - ctx.now) : null;
  s.pause = { reason, at: ctx.now, remaining };
  if (round) round.deadline = null;
}

export function resumeGame(s: MurubbiState, ctx: EngineContext): void {
  const pause = s.pause;
  if (!pause) throw new Error('The game is not paused.');
  if (present(s).length < MIN_PLAYERS) throw new Error('Fewer than 3 players are here.');
  s.pause = null;
  const round = s.round;
  if (round) {
    if (pause.remaining !== null) round.deadline = ctx.now + pause.remaining;
    if (round.heckleAt !== null) round.heckleAt += ctx.now - pause.at;
  }
  settle(s, ctx);
}

