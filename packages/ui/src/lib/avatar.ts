/**
 * Drawn avatars: everyday things from a Bangladeshi room, never faces, so
 * nobody is teased for looks. Ids are stable (saved groups store them); add
 * new ones at the end.
 */
export const AVATAR_IDS = ['cha', 'mango', 'ilish', 'ghuri', 'chhata', 'hariken', 'paan', 'chand', 'ball', 'shapla', 'tiffin', 'tara'] as const;
export type AvatarId = (typeof AVATAR_IDS)[number];

export function isAvatarId(v: unknown): v is AvatarId {
  return typeof v === 'string' && (AVATAR_IDS as readonly string[]).includes(v);
}

/** The next avatar after `id`, wrapping; for a tap-to-cycle picker. */
export function nextAvatar(id: AvatarId | null | undefined, taken: readonly AvatarId[] = []): AvatarId {
  const start = id ? AVATAR_IDS.indexOf(id) : -1;
  for (let step = 1; step <= AVATAR_IDS.length; step++) {
    const next = AVATAR_IDS[(start + step) % AVATAR_IDS.length]!;
    if (!taken.includes(next)) return next;
  }
  return AVATAR_IDS[(start + 1) % AVATAR_IDS.length]!;
}
