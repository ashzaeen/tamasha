import type { EngineContext, PlayerId } from '@tamasha/core';
import { pendingSubmitters } from './round';
import type { MurubbiState } from './state';
import { player, requireNotPaused, requirePhase, requireRound } from './state';

/** How many heckles the screens offer; the words live with the screens, in both languages. */
export const HECKLE_COUNT = 6;
/** A player can heckle again after this long, so the TV is not flooded. */
export const HECKLE_GAP_MS = 2_000;
/** Only the newest few are kept and shown. */
export const HECKLES_KEPT = 5;

/**
 * Spec, "Screen flow (own phones)", Waiting: live status and heckle reactions.
 * Only someone with nothing left to do this phase may heckle: a player who has
 * answered, the Murubbi while others answer, anyone but the Murubbi while they
 * judge, and a voter who has voted.
 */
export function heckle(s: MurubbiState, ctx: EngineContext, playerId: PlayerId, id: number): void {
  requireNotPaused(s);
  requirePhase(s, 'submitting', 'reveal', 'pick', 'vote');
  const round = requireRound(s);
  if (player(s, playerId).status !== 'active') throw new Error('Only a player in the game can heckle.');
  if (!Number.isInteger(id) || id < 0 || id >= HECKLE_COUNT) throw new Error('Pick one of the heckles.');
  if (s.phase === 'submitting' && pendingSubmitters(s).includes(playerId)) throw new Error('Answer first, then heckle.');
  if ((s.phase === 'reveal' || s.phase === 'pick') && round.murubbiId === playerId) throw new Error('The Murubbi is busy judging.');
  if (s.phase === 'vote' && !(playerId in round.votes)) throw new Error('Vote first, then heckle.');
  const list = round.heckles ?? [];
  const last = [...list].reverse().find((h) => h.by === playerId);
  if (last && ctx.now - last.at < HECKLE_GAP_MS) throw new Error('Slow down.');
  round.heckles = [...list, { by: playerId, heckle: id, at: ctx.now }].slice(-HECKLES_KEPT);
}
