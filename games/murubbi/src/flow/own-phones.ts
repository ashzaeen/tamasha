import type { PlayerId } from '@tamasha/core';
import type { MurubbiAction, MurubbiView } from '../engine';

/** Actions a player's own phone may send, always about themselves. Everything else is the game master's. */
const PLAYER_ACTIONS = new Set<MurubbiAction['type']>([
  'submit',
  'heckle',
  'setAvatar',
  'swap',
  'ghush',
  'innocentSwap',
  'pick',
  'vote',
  'nalish',
  'rishtaVote',
  'chooseDare',
  'revealNext',
  'nextRound',
]);

/**
 * Spec, "Play modes and round flow": the host is the game master and controls
 * everything; a joined phone acts only as its own player. The host phone may
 * send anything (ticks, pauses, game master controls, disconnects).
 */
export function authorizeFor(hostId: () => PlayerId | null) {
  return (action: unknown, sender: PlayerId): boolean => {
    if (sender === hostId()) return true;
    if (!action || typeof action !== 'object') return false;
    const a = action as MurubbiAction;
    if (!PLAYER_ACTIONS.has(a.type)) return false;
    if (a.type === 'revealNext' || a.type === 'nextRound') return a.by === sender;
    return 'playerId' in a && a.playerId === sender;
  };
}

/** Send a tick only when a timer or window has run out, so phones are not re-sent the same view every second. */
export function tickDue(view: MurubbiView | undefined, now: number): boolean {
  if (!view || view.paused) return false;
  return view.deadline !== null && now >= view.deadline;
}

/** Spec, "Screen flow (own phones)", Next round: the next Murubbi taps to start; with no Murubbi, anyone in the game can. */
export function canStartNext(view: MurubbiView, me: PlayerId): boolean {
  if (view.phase !== 'result') return false;
  if (view.upcomingMurubbiId) return view.upcomingMurubbiId === me;
  return view.players.some((p) => p.id === me && p.status === 'active');
}

/**
 * Spec, "Screen flow (own phones)", Waiting: whether this phone shows the
 * heckle keys. Mirrors the engine rule: only someone with nothing left to do.
 */
export function canHeckle(view: MurubbiView, me: PlayerId): boolean {
  if (view.paused) return false;
  const p = view.players.find((x) => x.id === me);
  if (!p || p.status !== 'active') return false;
  switch (view.phase) {
    case 'submitting':
      return !view.pending.includes(me);
    case 'reveal':
    case 'pick':
      return view.murubbiId !== me;
    case 'vote':
      return view.voted.includes(me);
    default:
      return false;
  }
}
