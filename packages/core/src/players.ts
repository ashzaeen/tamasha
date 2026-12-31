/** A stable id for one player in one game. Never a real-world identity. */
export type PlayerId = string & { readonly __brand: 'PlayerId' };

export interface Player {
  readonly id: PlayerId;
  /** Display name. Stays on the device; never sent to analytics. */
  readonly name: string;
  /** Optional avatar id picked on the join page (DECISIONS #38). Opaque to Core; the UI package knows the ids. */
  readonly avatar?: string;
}

export function playerId(value: string): PlayerId {
  return value as PlayerId;
}

/** Names must be unique within a game (Mafia spec, Setup step 2). Case and spacing are ignored. */
export function hasUniqueNames(players: readonly Player[]): boolean {
  const seen = new Set<string>();
  for (const p of players) {
    const key = p.name.trim().toLocaleLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
  }
  return true;
}
