import {
  DEFAULT_HOUSE_RULES,
  DEFAULT_LIMITS,
  deckSize,
  hostOnlyCards,
  presetFor,
  validateCustomCard,
  validateSetup,
  type CustomCard,
  type HouseRules,
  type PresetId,
  type RoleCounts,
  type RoleLimits,
  type SetupProblem,
} from '../engine';
import type { ModeChoice } from './mode';
import { appBlockedRoles } from './narrator';

/**
 * Setup library (spec "Setup library"): one list with the app's setups and the
 * host's own. Make your own (name, player count, role counts), edit, copy,
 * delete; save any setup as a file; import a file after a preview. The file
 * holds role counts, role limits, house rules and any custom cards it uses.
 * Pure: storage and sharing live in the screens.
 */
export interface SavedSetup {
  readonly id: string;
  readonly name: string;
  readonly players: number;
  readonly roles: RoleCounts;
  readonly limits: RoleLimits;
  readonly rules: HouseRules;
  readonly customCards: readonly CustomCard[];
}

export interface Library {
  readonly setups: readonly SavedSetup[];
}

export const EMPTY_LIBRARY: Library = { setups: [] };
export const SETUP_NAME_MAX = 40;

/** A setup from the app (spec "More app setups": presets now, packs later), sized for a table. */
export function appSetup(preset: PresetId, players: number): RoleCounts | null {
  try {
    return presetFor(preset, players);
  } catch {
    return null;
  }
}

/** A fresh setup to make your own, starting from Party for that many players. */
export function newSetup(id: string, name: string, players: number): SavedSetup {
  return { id, name: cleanName(name), players, roles: appSetup('party', players) ?? {}, limits: DEFAULT_LIMITS, rules: DEFAULT_HOUSE_RULES, customCards: [] };
}

export function cleanName(name: string): string {
  return name.replace(/\s+/g, ' ').trim().slice(0, SETUP_NAME_MAX);
}

/** Save: replaces the setup with the same id, or adds it at the top. */
export function saveSetup(lib: Library, setup: SavedSetup): Library {
  const s = { ...setup, name: cleanName(setup.name) };
  const at = lib.setups.findIndex((x) => x.id === s.id);
  if (at === -1) return { setups: [s, ...lib.setups] };
  return { setups: lib.setups.map((x, i) => (i === at ? s : x)) };
}

/** Copy: a new id, the name marked as a copy, placed just after the original. */
export function copySetup(lib: Library, id: string, newId: string, copyLabel: string): Library {
  const at = lib.setups.findIndex((x) => x.id === id);
  if (at === -1) return lib;
  const src = lib.setups[at]!;
  const copy = { ...src, id: newId, name: cleanName(`${src.name} ${copyLabel}`) };
  return { setups: [...lib.setups.slice(0, at + 1), copy, ...lib.setups.slice(at + 1)] };
}

export function deleteSetup(lib: Library, id: string): Library {
  return { setups: lib.setups.filter((x) => x.id !== id) };
}

/** Why a setup cannot be dealt at this table in this mode (spec "Checks": block it and say why). */
export type LibraryProblem =
  | SetupProblem
  | { readonly code: 'wrong-table'; readonly players: number; readonly table: number }
  | { readonly code: 'not-in-mode'; readonly roles: readonly string[] };

export function setupChecks(setup: SavedSetup, table: number, mode: ModeChoice): LibraryProblem[] {
  const out: LibraryProblem[] = [...validateSetup(setup.roles as Record<string, number | undefined>, setup.players, setup.customCards).problems];
  if (setup.players !== table) out.push({ code: 'wrong-table', players: setup.players, table });
  if (mode.narrator === 'app') {
    const blocked = [...appBlockedRoles(setup.roles), ...hostOnlyCards(setup.customCards, setup.roles as Record<string, number | undefined>, 'app')];
    if (blocked.length) out.push({ code: 'not-in-mode', roles: blocked });
  }
  return out;
}

// ---- Files (spec "Download as a file", "Import") ----

export const FILE_KIND = 'tamasha.mafia.setup';
export const FILE_VERSION = 1;

export function toFile(setup: SavedSetup): string {
  const { id: _id, ...body } = setup;
  return JSON.stringify({ kind: FILE_KIND, version: FILE_VERSION, setup: body }, null, 2);
}

export type ImportResult =
  | { readonly ok: true; readonly setup: SavedSetup }
  | { readonly ok: false; readonly reason: 'not-json' | 'not-a-setup' | 'newer-version' | 'bad-roles' | 'bad-cards' };

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/**
 * Reads a setup file for the import preview. Unknown house rules are dropped and
 * missing ones get their defaults, so an older or newer app's file still opens.
 * A file never brings an id: the caller gives it a fresh one on import.
 */
export function fromFile(text: string, newId: string): ImportResult {
  let v: unknown;
  try {
    v = JSON.parse(text);
  } catch {
    return { ok: false, reason: 'not-json' };
  }
  if (!isObj(v) || v.kind !== FILE_KIND || !isObj(v.setup)) return { ok: false, reason: 'not-a-setup' };
  if (typeof v.version !== 'number' || v.version > FILE_VERSION) return { ok: false, reason: 'newer-version' };
  const s = v.setup;
  if (typeof s.name !== 'string' || typeof s.players !== 'number' || !isObj(s.roles)) return { ok: false, reason: 'not-a-setup' };
  if (!Object.values(s.roles).every((n) => typeof n === 'number' && Number.isInteger(n) && n >= 0)) return { ok: false, reason: 'bad-roles' };
  const cards = Array.isArray(s.customCards) ? (s.customCards as CustomCard[]) : [];
  if (!cards.every((c) => isObj(c) && typeof c.id === 'string' && c.id.startsWith('custom:') && validateCustomCard(c).length === 0)) {
    return { ok: false, reason: 'bad-cards' };
  }
  const rules = { ...DEFAULT_HOUSE_RULES };
  if (isObj(s.rules)) {
    for (const key of Object.keys(DEFAULT_HOUSE_RULES) as (keyof HouseRules)[]) {
      const val = s.rules[key];
      if (typeof val === typeof DEFAULT_HOUSE_RULES[key]) (rules as Record<string, unknown>)[key] = val;
    }
  }
  const limits = isObj(s.limits) ? ({ ...DEFAULT_LIMITS, ...(s.limits as Partial<RoleLimits>) } as RoleLimits) : DEFAULT_LIMITS;
  return {
    ok: true,
    setup: { id: newId, name: cleanName(s.name) || '—', players: s.players, roles: s.roles as RoleCounts, limits, rules, customCards: cards },
  };
}

/** One line for the list and the import preview: name, players and card count. */
export function summary(setup: SavedSetup): { name: string; players: number; cards: number } {
  return { name: setup.name, players: setup.players, cards: deckSize(setup.roles) };
}

/** Reads the stored library; anything broken is dropped rather than crashing the list. */
export function parseLibrary(raw: string | null | undefined): Library {
  if (!raw) return EMPTY_LIBRARY;
  try {
    const v = JSON.parse(raw) as unknown;
    if (!isObj(v) || !Array.isArray(v.setups)) return EMPTY_LIBRARY;
    const setups: SavedSetup[] = [];
    for (const s of v.setups) {
      if (!isObj(s) || typeof s.id !== 'string') continue;
      const r = fromFile(JSON.stringify({ kind: FILE_KIND, version: FILE_VERSION, setup: s }), s.id);
      if (r.ok) setups.push(r.setup);
    }
    return { setups };
  } catch {
    return EMPTY_LIBRARY;
  }
}
