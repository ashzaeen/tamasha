import { isCustomId, type CustomCard } from './cards';
import { isRoleId, isBuiltRole, ROLE_CATALOG, type RoleId } from './roles';

/** How many of each role a game deals. The Mason pair counts as two players. */
export type RoleCounts = Readonly<Partial<Record<RoleId, number>>>;

export type PresetId = 'party' | 'balanced';

export const MIN_PLAYERS = 5;
export const MAX_PLAYERS = 20;

/** Builds counts from a list of role ids; repeats add up. */
function counts(...roles: readonly RoleId[]): RoleCounts {
  const out: Partial<Record<RoleId, number>> = {};
  for (const r of roles) out[r] = (out[r] ?? 0) + 1;
  return out;
}

const vanilla = (n: number): RoleId[] => Array.from({ length: n }, () => 'vanilla-townie' as const);
const masonPair: RoleId[] = ['mason', 'mason'];

// ---- Party (default). Spec, "Default setups", "Party (default)". -------------
// Rows are written the way the spec writes them ("Same as N, plus X").
const P_TOWN_5: RoleId[] = ['detective', 'doctor', 'lookout', 'proxy'];
const P_TOWN_7: RoleId[] = [...P_TOWN_5, 'bulletproof'];
const P_TOWN_8: RoleId[] = [...P_TOWN_7, 'mayor'];
const P_TOWN_11: RoleId[] = [...P_TOWN_8, 'vigilante'];
const P_TOWN_12: RoleId[] = [...P_TOWN_11, 'escort'];
const P_TOWN_14: RoleId[] = [...P_TOWN_12, 'old-hag'];
const P_TOWN_15: RoleId[] = [...P_TOWN_14, 'cupid'];
const P_TOWN_16: RoleId[] = [...P_TOWN_15.filter((r) => r !== 'lookout'), ...masonPair];
const P_TOWN_18: RoleId[] = [...P_TOWN_16, 'bodyguard'];
const P_TOWN_20: RoleId[] = [...P_TOWN_18, 'tracker'];

const P_MAFIA_5: RoleId[] = ['chatterbox'];
const P_MAFIA_6: RoleId[] = ['chatterbox', 'framer'];
const P_MAFIA_9: RoleId[] = ['godfather', 'chatterbox', 'framer'];
const P_MAFIA_13: RoleId[] = [...P_MAFIA_9, 'silencer'];
const P_MAFIA_17: RoleId[] = [...P_MAFIA_13, 'hammerer'];

const PARTY: Readonly<Record<number, RoleCounts>> = {
  5: counts(...P_MAFIA_5, ...P_TOWN_5),
  6: counts(...P_MAFIA_6, ...P_TOWN_5),
  7: counts(...P_MAFIA_6, ...P_TOWN_7),
  8: counts(...P_MAFIA_6, ...P_TOWN_8),
  9: counts(...P_MAFIA_9, ...P_TOWN_8),
  10: counts(...P_MAFIA_9, 'jester', ...P_TOWN_8),
  11: counts(...P_MAFIA_9, 'jester', ...P_TOWN_11),
  12: counts(...P_MAFIA_9, 'jester', ...P_TOWN_12),
  13: counts(...P_MAFIA_13, 'jester', ...P_TOWN_12),
  14: counts(...P_MAFIA_13, 'jester', ...P_TOWN_14),
  15: counts(...P_MAFIA_13, 'jester', ...P_TOWN_15),
  16: counts(...P_MAFIA_13, 'jester', ...P_TOWN_16),
  17: counts(...P_MAFIA_17, 'jester', ...P_TOWN_16),
  18: counts(...P_MAFIA_17, 'jester', ...P_TOWN_18),
  19: counts(...P_MAFIA_17, 'jester', 'executioner', ...P_TOWN_18),
  20: counts(...P_MAFIA_17, 'jester', 'executioner', ...P_TOWN_20),
};

// ---- Balanced. Spec, "Default setups", "Balanced". --------------------------
const B_POWER_11: RoleId[] = ['detective', 'doctor', 'vigilante', 'lookout'];
const B_POWER_13: RoleId[] = [...B_POWER_11, ...masonPair];
const B_POWER_15: RoleId[] = [...B_POWER_13, 'escort'];
const B_POWER_17: RoleId[] = [...B_POWER_15, 'mayor'];
const B_POWER_18: RoleId[] = [...B_POWER_17, 'bodyguard'];
// Spec row 19 reads "Same as 17, plus Bodyguard", which equals row 18. Kept as written.
const B_POWER_19: RoleId[] = [...B_POWER_17, 'bodyguard'];
const B_POWER_20: RoleId[] = [...B_POWER_18, 'veteran'];

const B_MAFIA_16: RoleId[] = ['godfather', 'chatterbox', 'framer', 'goon'];

const BALANCED: Readonly<Record<number, RoleCounts>> = {
  5: counts('goon', 'detective', 'doctor', ...vanilla(2)),
  6: counts('goon', 'detective', 'doctor', ...vanilla(3)),
  7: counts('goon', 'goon', 'detective', 'doctor', ...vanilla(3)),
  8: counts('goon', 'goon', 'detective', 'doctor', 'vigilante', ...vanilla(3)),
  9: counts('goon', 'chatterbox', 'detective', 'doctor', 'tracker', ...vanilla(4)),
  10: counts('godfather', 'goon', 'jester', 'detective', 'doctor', 'vigilante', ...vanilla(4)),
  11: counts('godfather', 'chatterbox', 'jester', ...B_POWER_11, ...vanilla(4)),
  12: counts('godfather', 'chatterbox', 'goon', 'jester', ...B_POWER_11, ...vanilla(4)),
  13: counts('godfather', 'chatterbox', 'goon', 'serial-killer', ...B_POWER_13, ...vanilla(3)),
  14: counts('godfather', 'chatterbox', 'framer', 'serial-killer', ...B_POWER_13, ...vanilla(4)),
  15: counts('godfather', 'chatterbox', 'framer', 'serial-killer', ...B_POWER_15, ...vanilla(4)),
  16: counts(...B_MAFIA_16, 'serial-killer', 'jester', ...B_POWER_15, ...vanilla(3)),
  17: counts(...B_MAFIA_16, 'serial-killer', 'jester', ...B_POWER_17, ...vanilla(3)),
  18: counts(...B_MAFIA_16, 'serial-killer', 'jester', ...B_POWER_18, ...vanilla(3)),
  19: counts(...B_MAFIA_16, 'serial-killer', 'jester', ...B_POWER_19, ...vanilla(4)),
  20: counts(...B_MAFIA_16, 'serial-killer', 'jester', ...B_POWER_20, ...vanilla(4)),
};

export const PRESETS: Readonly<Record<PresetId, Readonly<Record<number, RoleCounts>>>> = {
  party: PARTY,
  balanced: BALANCED,
};

/** The preset deck for a player count (5 to 20). */
export function presetFor(preset: PresetId, playerCount: number): RoleCounts {
  const deck = PRESETS[preset][playerCount];
  if (!deck) throw new Error(`No ${preset} setup for ${playerCount} players (${MIN_PLAYERS}-${MAX_PLAYERS})`);
  return deck;
}

/** Total number of cards (players) a deck deals. */
export function deckSize(roles: RoleCounts): number {
  let n = 0;
  for (const v of Object.values(roles)) n += v ?? 0;
  return n;
}

/** Expands counts into one card per player, in a stable order. */
export function expandDeck(roles: RoleCounts): RoleId[] {
  const out: RoleId[] = [];
  for (const [id, n] of Object.entries(roles)) {
    for (let i = 0; i < (n ?? 0); i++) out.push(id as RoleId);
  }
  return out;
}

/** One reason a setup cannot be used. The screen turns the code into words in both languages. */
export type SetupProblem =
  | { readonly code: 'player-count-out-of-range'; readonly playerCount: number; readonly min: number; readonly max: number }
  | { readonly code: 'count-mismatch'; readonly cards: number; readonly playerCount: number }
  | { readonly code: 'bad-count'; readonly roles: readonly string[] }
  | { readonly code: 'unknown-role'; readonly roles: readonly string[] }
  | { readonly code: 'not-in-stage-1'; readonly roles: readonly RoleId[] }
  | { readonly code: 'no-mafia' }
  | { readonly code: 'no-town' };

export interface SetupValidation {
  readonly ok: boolean;
  readonly problems: readonly SetupProblem[];
}

/**
 * Spec, "Setup and dealing" step 3 and "Setup library", Checks: a setup must
 * equal the player count and include at least one Mafia member and one Town
 * member. Stage 1 can only deal the 13 core roles; any other role is reported
 * rather than swapped for a substitute.
 */
export function validateSetup(
  roles: Readonly<Record<string, number | undefined>>,
  playerCount: number,
  customCards: readonly CustomCard[] = [],
): SetupValidation {
  const problems: SetupProblem[] = [];
  if (!Number.isInteger(playerCount) || playerCount < MIN_PLAYERS || playerCount > MAX_PLAYERS) {
    problems.push({ code: 'player-count-out-of-range', playerCount, min: MIN_PLAYERS, max: MAX_PLAYERS });
  }

  const unknown: string[] = [];
  const bad: string[] = [];
  const later: RoleId[] = [];
  let cards = 0;
  let mafia = 0;
  let town = 0;
  for (const [id, n] of Object.entries(roles)) {
    if (n === undefined || n === 0) continue;
    if (!Number.isInteger(n) || n < 0) {
      bad.push(id);
      continue;
    }
    cards += n;
    if (isCustomId(id)) {
      const custom = customCards.find((c) => c.id === id);
      if (!custom) unknown.push(id);
      else if (custom.team === 'mafia') mafia += n;
      else if (custom.team === 'town') town += n;
      continue;
    }
    if (!isRoleId(id)) {
      unknown.push(id);
      continue;
    }
    if (!isBuiltRole(id)) later.push(id);
    const team = ROLE_CATALOG[id].team;
    if (team === 'mafia') mafia += n;
    if (team === 'town') town += n;
  }

  if (cards !== playerCount) problems.push({ code: 'count-mismatch', cards, playerCount });
  if (bad.length) problems.push({ code: 'bad-count', roles: bad });
  if (unknown.length) problems.push({ code: 'unknown-role', roles: unknown });
  if (later.length) problems.push({ code: 'not-in-stage-1', roles: later });
  if (mafia < 1) problems.push({ code: 'no-mafia' });
  if (town < 1) problems.push({ code: 'no-town' });
  return { ok: problems.length === 0, problems };
}
