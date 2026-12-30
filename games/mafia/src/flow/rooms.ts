import type { PlayerId } from '@tamasha/core';
import type { MafiaAction } from '../engine';

/** Actions a player's own phone may send, each only as that player (spec "Player screens"). */
const PLAYER_ACTIONS = new Set<MafiaAction['type']>([
  'phone-night-action',
  'phone-mafia-pick',
  'phone-peek',
  'phone-mafia-guess',
  'phone-ready',
  'ready-to-vote',
  'cast-vote',
  'chat',
  'ghost-chat',
  'ghost-react',
  'ghost-bet',
  'set-will',
  'proxy-step-in',
]);

/**
 * Everyone's phones with a human host (spec "Modes"; DECISIONS #1): the host
 * phone may send anything; a joined phone only acts as its own player, so
 * nobody can pick, vote or chat for someone else.
 */
export function authorizeFor(hostId: () => PlayerId | null) {
  return (action: unknown, sender: PlayerId): boolean => {
    if (sender === hostId()) return true;
    if (!action || typeof action !== 'object') return false;
    const a = action as MafiaAction;
    if (!PLAYER_ACTIONS.has(a.type)) return false;
    if (a.type === 'set-will') return a.player === sender;
    // Table rulings: the Proxy steps in openly, from their own phone (app narrator on phones).
    if (a.type === 'proxy-step-in') return a.proxy === sender;
    return 'from' in a && a.from === sender;
  };
}
