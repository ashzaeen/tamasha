import { Avatar, type AvatarId } from '@tamasha/ui';
import { isAvatarId } from '@tamasha/ui/src/lib/avatar';
import { createContext, useContext, useMemo, type ReactNode } from 'react';

/** Avatars by player id for the running game, read from the view (public). */
const Avatars = createContext<Readonly<Record<string, AvatarId>>>({});

/** Avatars from a view's players; an id the screens do not draw is ignored. */
export function avatarMap(players: readonly { id: string; avatar?: string | undefined }[]): Record<string, AvatarId> {
  const out: Record<string, AvatarId> = {};
  for (const p of players) if (isAvatarId(p.avatar)) out[p.id] = p.avatar;
  return out;
}

export function AvatarsFromView({ players, children }: { players: readonly { id: string; avatar?: string | undefined }[]; children: ReactNode }) {
  const key = players.map((p) => `${p.id}:${p.avatar ?? ''}`).join('|');
  // Recompute only when someone's avatar changes, not on every view.
  const value = useMemo(() => avatarMap(players), [key]);
  return <Avatars.Provider value={value}>{children}</Avatars.Provider>;
}

/** For ScoreBoard rows and stamps: the avatar node, or undefined if they did not pick one. Decorative: the name is read instead. */
export function useAvatarOf(): (id: string, size?: number) => ReactNode | undefined {
  const map = useContext(Avatars);
  return (id, size = 28) => (map[id] ? <Avatar id={map[id]} size={size} /> : undefined);
}
