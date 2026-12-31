import type { Locale, PlayerId } from '@tamasha/core';
import { mergeSettings, type DeepPartial, type MurubbiAction, type MurubbiSettings, type MurubbiState, type MurubbiView } from '../engine';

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
 * Spec, "Each round" step 4: the Murubbi taps through the answers. With a
 * group vote there is no Murubbi, so anyone playing may show the next one
 * (the engine lets any player in the round reveal).
 */
export function canReveal(view: MurubbiView, me: PlayerId): boolean {
  if (view.phase !== 'reveal' || view.paused) return false;
  if (view.murubbiId !== null) return view.murubbiId === me;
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

/**
 * Play again in the same room: the next game keeps this game's settings, with
 * any change saved for the next round, and only the deck language is asked
 * again (spec, "Settings": deck language is "chosen before every game").
 */
export function nextGameSettings(prev: MurubbiState | null, fallback: MurubbiSettings, deckLanguage: Locale): MurubbiSettings {
  const base = prev ? mergeSettings(prev.settings, (prev.pendingSettings ?? {}) as DeepPartial<MurubbiSettings>) : fallback;
  return { ...base, deckLanguage };
}

/** Avatars are cosmetic and public: the host phone puts each player's back on after a same-room restart. */
export function carryAvatars(prev: MurubbiState | null, next: MurubbiState | null): MurubbiAction[] {
  if (!prev || !next) return [];
  const out: MurubbiAction[] = [];
  for (const p of next.players) {
    const was = prev.players.find((o) => o.id === p.id)?.avatar;
    if (was && p.avatar !== was) out.push({ type: 'setAvatar', playerId: p.id, avatar: was });
  }
  return out;
}
