import type { PlayerId } from '@tamasha/core';
import type { MurubbiState } from './state';
import { player } from './state';

/** Avatar ids are short lower-case words; the screens own the list and the drawings. */
const AVATAR_ID = /^[a-z]{1,16}$/;

export function isAvatarId(a: string): boolean {
  return AVATAR_ID.test(a);
}

/**
 * Spec, "Screen flow (own phones)", Lobby: a name "with an optional avatar".
 * Cosmetic and public, so any player still in the game may change theirs at
 * any time, even while paused. Two players may not wear the same one.
 */
export function setAvatar(s: MurubbiState, playerId: PlayerId, avatar: string | null): void {
  const p = player(s, playerId);
  if (p.status === 'left') throw new Error('That player has left.');
  if (avatar === null) {
    delete p.avatar;
    return;
  }
  if (!AVATAR_ID.test(avatar)) throw new Error('Pick one of the avatars.');
  if (s.players.some((o) => o.id !== playerId && o.status !== 'left' && o.avatar === avatar)) throw new Error('Someone already has that avatar.');
  p.avatar = avatar;
}
