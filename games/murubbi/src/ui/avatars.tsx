import { Avatar, type AvatarId } from '@tamasha/ui';
import { createContext, useContext, type ReactNode } from 'react';

/** Avatars by player id for the running game. On this phone only; gone with the game. */
const Avatars = createContext<Readonly<Record<string, AvatarId>>>({});

export function AvatarsProvider({ value, children }: { value: Readonly<Record<string, AvatarId>>; children: ReactNode }) {
  return <Avatars.Provider value={value}>{children}</Avatars.Provider>;
}

/** The player's avatar beside their name, or nothing if they did not pick one. Decorative: the name is read instead. */
export function PlayerAvatar({ id, size = 28 }: { id: string; size?: number }) {
  const a = useContext(Avatars)[id];
  return a ? <Avatar id={a} size={size} /> : null;
}

/** For ScoreBoard rows: the avatar node, or undefined to leave the row as it was. */
export function useAvatarOf(): (id: string, size?: number) => ReactNode | undefined {
  const map = useContext(Avatars);
  return (id, size = 28) => (map[id] ? <Avatar id={map[id]} size={size} /> : undefined);
}
