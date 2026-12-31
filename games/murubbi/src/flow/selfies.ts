import { cleanName, draftPlayers, type SetupDraft } from './setup';

/**
 * Spec, "Screen flow (own phones)" and step 1 of one phone: "Avatars and
 * selfies are optional". Selfies are "kept on the phones in the room, deleted
 * after the game, never uploaded and never on the shareable image" (DECISIONS
 * #35). They live beside the setup draft, never in it, so a saved setup or a
 * saved group can never keep one, and they never enter the engine's log.
 */
export type Selfies = Readonly<Record<string, string>>;

/** Selfies follow a name, so reordering or removing rows cannot move one onto someone else. */
export function selfieKey(name: string): string {
  return cleanName(name).toLowerCase();
}

/** The selfie for each player the draft makes, by player id. */
export function selfiesByPlayer(draft: SetupDraft, selfies: Selfies): Record<string, string> {
  const out: Record<string, string> = {};
  for (const p of draftPlayers(draft)) {
    const uri = selfies[selfieKey(p.name)];
    if (uri) out[p.id] = uri;
  }
  return out;
}

/** Splits selfies into the ones a name in the draft still uses and the ones to delete. */
export function pruneSelfies(draft: SetupDraft, selfies: Selfies): { keep: Selfies; drop: string[] } {
  const names = new Set(draftPlayers(draft).map((p) => selfieKey(p.name)));
  const keep: Record<string, string> = {};
  const drop: string[] = [];
  for (const [k, uri] of Object.entries(selfies)) {
    if (names.has(k)) keep[k] = uri;
    else drop.push(uri);
  }
  return { keep, drop };
}
