import { Avatar, colors, stroke, type AvatarId } from '@tamasha/ui';
import { isAvatarId } from '@tamasha/ui/src/lib/avatar';
import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { Image, StyleSheet } from 'react-native';

const c = colors('blackout');

/** One phone's selfies by player id (DECISIONS #35). Only this phone ever has them. */
const SelfiesCtx = createContext<Readonly<Record<string, string>>>({});
export const SelfiesProvider = SelfiesCtx.Provider;

/** A selfie drawn like an avatar badge: round, inside an ink ring. */
export function Selfie({ uri, size = 28 }: { uri: string; size?: number }) {
  return <Image source={{ uri }} accessibilityIgnoresInvertColors style={[styles.selfie, { width: size, height: size, borderRadius: size / 2 }]} />;
}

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

/** For ScoreBoard rows and stamps: a selfie, else the avatar, else undefined. Decorative: the name is read instead. */
export function useAvatarOf(): (id: string, size?: number) => ReactNode | undefined {
  const map = useContext(Avatars);
  const selfies = useContext(SelfiesCtx);
  return (id, size = 28) => {
    const uri = selfies[id];
    if (uri) return <Selfie uri={uri} size={size} />;
    return map[id] ? <Avatar id={map[id]} size={size} /> : undefined;
  };
}

const styles = StyleSheet.create({
  selfie: { borderWidth: stroke.control, borderColor: c.ink, backgroundColor: c.ink },
});
