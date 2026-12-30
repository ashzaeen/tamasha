import { AVATAR_IDS, isAvatarId, type AvatarId } from '@tamasha/ui/src/lib/avatar';
import { TWIST_IDS, type DeepPartial, type MurubbiSettings, type PresetId, type TwistId } from '../engine';

/**
 * What the game remembers on this phone between games (spec, "Screen flow
 * (one phone)" step 1: load a saved group; "Settings and defaults": save the
 * setup for next time). Names never leave the device.
 */
export interface SavedSetup {
  readonly name: string;
  readonly preset: PresetId;
  readonly changes: DeepPartial<MurubbiSettings>;
}

export interface Memory {
  readonly tutorialSeen: boolean;
  /** Spec, "Tutorial": each twist is explained the first time it appears. */
  readonly twistsSeen: readonly TwistId[];
  /** Most recent first. */
  readonly groups: readonly (readonly string[])[];
  readonly setups: readonly SavedSetup[];
  readonly customPrompts: readonly string[];
  readonly customAnswers: readonly string[];
  /** Each name's last avatar, keyed by the name in lower case. Stays on this phone. */
  readonly avatars: Readonly<Record<string, AvatarId>>;
}

export const EMPTY_MEMORY: Memory = { tutorialSeen: false, twistsSeen: [], groups: [], setups: [], customPrompts: [], customAnswers: [], avatars: {} };
export const MAX_GROUPS = 5;
export const MAX_SETUPS = 6;

const strings = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []);

/** Read stored JSON defensively: anything broken falls back to empty. */
export function parseMemory(raw: string | null): Memory {
  if (!raw) return EMPTY_MEMORY;
  try {
    const v = JSON.parse(raw) as Record<string, unknown>;
    return {
      tutorialSeen: v.tutorialSeen === true,
      twistsSeen: strings(v.twistsSeen).filter((t): t is TwistId => (TWIST_IDS as readonly string[]).includes(t)),
      groups: (Array.isArray(v.groups) ? v.groups : []).map(strings).filter((g) => g.length > 0).slice(0, MAX_GROUPS),
      setups: (Array.isArray(v.setups) ? v.setups : [])
        .filter((s): s is SavedSetup => !!s && typeof s === 'object' && typeof (s as SavedSetup).name === 'string')
        .map((s) => ({ name: s.name, preset: s.preset ?? 'classic', changes: s.changes && typeof s.changes === 'object' ? s.changes : {} }))
        .slice(0, MAX_SETUPS),
      customPrompts: strings(v.customPrompts),
      customAnswers: strings(v.customAnswers),
      avatars: parseAvatars(v.avatars),
    };
  } catch {
    return EMPTY_MEMORY;
  }
}

function parseAvatars(v: unknown): Record<string, AvatarId> {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return {};
  const out: Record<string, AvatarId> = {};
  for (const [k, a] of Object.entries(v as Record<string, unknown>)) if (isAvatarId(a)) out[k] = a;
  return out;
}

const avatarKey = (name: string) => name.trim().toLocaleLowerCase();

/** Remember who picked which avatar, so a saved group comes back with them. A row without one forgets it. */
export function rememberAvatars(m: Memory, names: readonly string[], avatars: readonly (AvatarId | null)[]): Memory {
  const next: Record<string, AvatarId> = { ...m.avatars };
  names.forEach((name, i) => {
    const key = avatarKey(name);
    if (!key) return;
    const a = avatars[i];
    if (a) next[key] = a;
    else delete next[key];
  });
  return { ...m, avatars: next };
}

/** The avatars remembered for these names, in the same order. */
export function recallAvatars(m: Memory, names: readonly string[]): (AvatarId | null)[] {
  return names.map((n) => m.avatars[avatarKey(n)] ?? null);
}

/**
 * The setup's avatar circle: none, then each avatar nobody else in the group
 * has, then back to none.
 */
export function cycleAvatar(current: AvatarId | null, others: readonly (AvatarId | null)[]): AvatarId | null {
  const start = current ? AVATAR_IDS.indexOf(current) + 1 : 0;
  for (let i = start; i < AVATAR_IDS.length; i++) {
    const a = AVATAR_IDS[i]!;
    if (!others.includes(a)) return a;
  }
  return null;
}

const sameGroup = (a: readonly string[], b: readonly string[]) =>
  a.length === b.length && a.every((n, i) => n.toLocaleLowerCase() === b[i]?.toLocaleLowerCase());

/** Remember a group that just started a game; it moves to the front. */
export function rememberGroup(m: Memory, names: readonly string[]): Memory {
  if (names.length === 0) return m;
  return { ...m, groups: [names, ...m.groups.filter((g) => !sameGroup(g, names))].slice(0, MAX_GROUPS) };
}

/** Save a setup under a name; the same name is replaced. */
export function saveSetup(m: Memory, setup: SavedSetup): Memory {
  const name = setup.name.trim();
  if (!name) return m;
  return { ...m, setups: [{ ...setup, name }, ...m.setups.filter((s) => s.name !== name)].slice(0, MAX_SETUPS) };
}

export function forgetSetup(m: Memory, name: string): Memory {
  return { ...m, setups: m.setups.filter((s) => s.name !== name) };
}
