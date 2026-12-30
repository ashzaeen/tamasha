import type { LocalizedText } from '@tamasha/core';

/**
 * Roles as data (spec, "Roles"). Every card has a team, a power, a timing and
 * limits. Later roles and custom cards slot in by adding entries here; the
 * resolver only reads these fields.
 */

export type Team = 'town' | 'mafia' | 'third-party';

/** Spec, "Names": team names in both languages. */
export const TEAM_NAMES: Readonly<Record<Team, LocalizedText>> = {
  town: { bn: 'পাড়া', en: 'Town' },
  mafia: { bn: 'মাফিয়া', en: 'Mafia' },
  'third-party': { bn: 'বহিরাগত', en: 'Third Party' },
};

/** The 13 core roles (spec, "Build order": core roles for stage 1). */
export const STAGE1_ROLE_IDS = [
  'vanilla-townie',
  'doctor',
  'detective',
  'vigilante',
  'godfather',
  'goon',
  'jester',
  'chatterbox',
  'framer',
  'lookout',
  'proxy',
  'bulletproof',
  'mayor',
] as const;

export type Stage1RoleId = (typeof STAGE1_ROLE_IDS)[number];

/** Stage 2 roles built so far, in the order they were added (backlog: .agents/backlog/mafia-engineer.md). */
export const STAGE2_BUILT_ROLE_IDS = [
  'escort',
  'bodyguard',
  'veteran',
  'tracker',
  'strongman',
  'consigliere',
  'serial-killer',
  'transporter',
  'mafia-driver',
  'witch',
  'jailor',
  'town-silencer',
  'silencer',
  'old-hag',
  'guardian-angel',
  'executioner',
  'survivor',
  'amnesiac',
  'lone-wolf',
  'minion',
  'arsonist',
  'hammerer',
  'jack-of-all-trades',
  'jack-of-all-scums',
  'witch-potions',
  'cupid',
  'janitor',
  'forger',
  'retributionist',
  'medium',
  'cult-leader',
  'announcer',
  'little-girl',
  'mason',
  'prince',
  'tough-guy',
] as const;
export type Stage2BuiltRoleId = (typeof STAGE2_BUILT_ROLE_IDS)[number];

/** Every role the engine can deal and resolve today. */
export type BuiltRoleId = Stage1RoleId | Stage2BuiltRoleId;
export const BUILT_ROLE_IDS: readonly BuiltRoleId[] = [...STAGE1_ROLE_IDS, ...STAGE2_BUILT_ROLE_IDS];

/** Roles named in the spec that arrive in stage 2 (spec, "Table rulings": Roster). */
const LATER_ROLE_IDS_ALL = [
  // Town
  'tracker',
  'jailor',
  'transporter',
  'bodyguard',
  'escort',
  'veteran',
  'mason',
  'announcer',
  'jack-of-all-trades',
  'retributionist',
  'medium',
  'witch-potions',
  'little-girl',
  'cupid',
  'old-hag',
  'town-silencer',
  // Mafia
  'consigliere',
  'mafia-driver',
  'silencer',
  'hammerer',
  'strongman',
  'jack-of-all-scums',
  'janitor',
  'forger',
  'minion',
  // Third Party
  'guardian-angel',
  'executioner',
  'survivor',
  'serial-killer',
  'witch',
  'amnesiac',
  'arsonist',
  'cult-leader',
  'lone-wolf',
  // Added after the spec's roster (spec, "Table rulings": Add later)
  'prince',
  'tough-guy',
] as const;

export type LaterRoleId = (typeof LATER_ROLE_IDS_ALL)[number];
/** Roles named in the spec that are not built yet. */
export const LATER_ROLE_IDS: readonly LaterRoleId[] = LATER_ROLE_IDS_ALL.filter(
  (r) => !(STAGE2_BUILT_ROLE_IDS as readonly string[]).includes(r),
);
export type RoleId = Stage1RoleId | LaterRoleId;

/** Spec, "Night resolution order". */
export const NIGHT_ORDER = ['redirect', 'block', 'disguise', 'protect', 'kill', 'aftermath', 'inform'] as const;
export type NightStep = (typeof NIGHT_ORDER)[number];

/** What a role does. Each stage 1 power is resolved by the night or day rules. */
export type Power =
  | 'none'
  | 'protect'
  | 'shoot'
  | 'investigate'
  | 'watch'
  | 'block'
  | 'frame'
  | 'extra-life'
  | 'take-the-vote'
  | 'extra-vote'
  | 'get-voted-out'
  | 'guard'
  | 'alert'
  | 'track'
  | 'strong-kill'
  | 'read-role'
  | 'serial-kill'
  | 'swap'
  | 'control'
  | 'jail'
  | 'silence'
  | 'send-away'
  | 'guard-assigned'
  | 'hate-assigned'
  | 'survive'
  | 'remember'
  | 'last-standing'
  | 'serve-mafia'
  | 'douse-ignite'
  | 'secret-double-vote'
  | 'one-of-each'
  | 'link-lovers'
  | 'recruit'
  | 'clean'
  | 'forge'
  | 'revive'
  | 'seance'
  | 'announce'
  | 'peek'
  | 'masons'
  | 'survive-vote'
  | 'delayed-death';

export type Timing = 'night' | 'day' | 'passive' | 'none';

/** What the Detective learns (spec, Town table: "Learns Town or Anti-Town"). */
export type Reading = 'town' | 'anti-town';

/** Name and team of every role in the spec, built or not. */
export interface RoleCard {
  readonly id: RoleId;
  readonly team: Team;
  readonly name: LocalizedText;
  readonly stage: 1 | 2;
}

/** A role the stage 1 engine can play. */
export interface RoleDef extends RoleCard {
  readonly id: BuiltRoleId;
  readonly stage: 1 | 2;
  readonly power: Power;
  readonly timing: Timing;
  /** The night step this role's own action resolves in, or null. */
  readonly nightStep: NightStep | null;
  /** May the role target itself at night (subject to its limits)? */
  readonly canTargetSelf: boolean;
  readonly detectiveReads: Reading;
}

/** Spec, "Town", "Mafia" and "Third Party" tables plus "Names". */
export const ROLES: Readonly<Record<BuiltRoleId, RoleDef>> = {
  'vanilla-townie': {
    id: 'vanilla-townie', team: 'town', name: { bn: 'পাবলিক', en: 'Vanilla Townie' }, stage: 1,
    power: 'none', timing: 'none', nightStep: null, canTargetSelf: false, detectiveReads: 'town',
  },
  doctor: {
    id: 'doctor', team: 'town', name: { bn: 'ডাক্তার', en: 'Doctor' }, stage: 1,
    power: 'protect', timing: 'night', nightStep: 'protect', canTargetSelf: true, detectiveReads: 'town',
  },
  vigilante: {
    id: 'vigilante', team: 'town', name: { bn: 'হিরো', en: 'Vigilante' }, stage: 1,
    power: 'shoot', timing: 'night', nightStep: 'kill', canTargetSelf: false, detectiveReads: 'town',
  },
  detective: {
    id: 'detective', team: 'town', name: { bn: 'গোয়েন্দা', en: 'Detective' }, stage: 1,
    power: 'investigate', timing: 'night', nightStep: 'inform', canTargetSelf: false, detectiveReads: 'town',
  },
  lookout: {
    id: 'lookout', team: 'town', name: { bn: 'নাইট গার্ড', en: 'Lookout' }, stage: 1,
    power: 'watch', timing: 'night', nightStep: 'inform', canTargetSelf: false, detectiveReads: 'town',
  },
  bulletproof: {
    id: 'bulletproof', team: 'town', name: { bn: 'কৈ মাছ', en: 'Bulletproof' }, stage: 1,
    power: 'extra-life', timing: 'passive', nightStep: null, canTargetSelf: false, detectiveReads: 'town',
  },
  mayor: {
    id: 'mayor', team: 'town', name: { bn: 'চেয়ারম্যান', en: 'Mayor' }, stage: 1,
    power: 'extra-vote', timing: 'day', nightStep: null, canTargetSelf: false, detectiveReads: 'town',
  },
  proxy: {
    id: 'proxy', team: 'town', name: { bn: 'বলির পাঁঠা', en: 'Proxy' }, stage: 1,
    power: 'take-the-vote', timing: 'day', nightStep: null, canTargetSelf: false, detectiveReads: 'town',
  },
  godfather: {
    id: 'godfather', team: 'mafia', name: { bn: 'বড় ভাই', en: 'Godfather' }, stage: 1,
    power: 'extra-life', timing: 'passive', nightStep: null, canTargetSelf: false, detectiveReads: 'town',
  },
  goon: {
    id: 'goon', team: 'mafia', name: { bn: 'চ্যালা', en: 'Goon' }, stage: 1,
    power: 'none', timing: 'none', nightStep: null, canTargetSelf: false, detectiveReads: 'anti-town',
  },
  chatterbox: {
    id: 'chatterbox', team: 'mafia', name: { bn: 'গল্পবাজ', en: 'Chatterbox' }, stage: 1,
    power: 'block', timing: 'night', nightStep: 'block', canTargetSelf: false, detectiveReads: 'anti-town',
  },
  framer: {
    id: 'framer', team: 'mafia', name: { bn: 'এডিটর', en: 'Framer' }, stage: 1,
    power: 'frame', timing: 'night', nightStep: 'disguise', canTargetSelf: false, detectiveReads: 'anti-town',
  },
  jester: {
    id: 'jester', team: 'third-party', name: { bn: 'নাটকবাজ', en: 'Jester' }, stage: 1,
    power: 'get-voted-out', timing: 'passive', nightStep: null, canTargetSelf: false, detectiveReads: 'anti-town',
  },
  escort: {
    id: 'escort', team: 'town', name: { bn: 'আড্ডাবাজ', en: 'Escort' }, stage: 2,
    power: 'block', timing: 'night', nightStep: 'block', canTargetSelf: false, detectiveReads: 'town',
  },
  bodyguard: {
    id: 'bodyguard', team: 'town', name: { bn: 'বডিগার্ড', en: 'Bodyguard' }, stage: 2,
    power: 'guard', timing: 'night', nightStep: 'protect', canTargetSelf: false, detectiveReads: 'town',
  },
  veteran: {
    id: 'veteran', team: 'town', name: { bn: 'মুরব্বি', en: 'Veteran' }, stage: 2,
    power: 'alert', timing: 'night', nightStep: 'kill', canTargetSelf: true, detectiveReads: 'town',
  },
  tracker: {
    id: 'tracker', team: 'town', name: { bn: 'ফলোয়ার', en: 'Tracker' }, stage: 2,
    power: 'track', timing: 'night', nightStep: 'inform', canTargetSelf: false, detectiveReads: 'town',
  },
  strongman: {
    id: 'strongman', team: 'mafia', name: { bn: 'পালোয়ান', en: 'Strongman' }, stage: 2,
    power: 'strong-kill', timing: 'night', nightStep: 'kill', canTargetSelf: false, detectiveReads: 'anti-town',
  },
  consigliere: {
    id: 'consigliere', team: 'mafia', name: { bn: 'খবরি', en: 'Consigliere' }, stage: 2,
    power: 'read-role', timing: 'night', nightStep: 'inform', canTargetSelf: false, detectiveReads: 'anti-town',
  },
  'serial-killer': {
    id: 'serial-killer', team: 'third-party', name: { bn: 'সাইকো', en: 'Serial Killer' }, stage: 2,
    power: 'serial-kill', timing: 'night', nightStep: 'kill', canTargetSelf: false, detectiveReads: 'anti-town',
  },
  transporter: {
    id: 'transporter', team: 'town', name: { bn: 'সিএনজি মামা', en: 'Transporter' }, stage: 2,
    power: 'swap', timing: 'night', nightStep: 'redirect', canTargetSelf: false, detectiveReads: 'town',
  },
  'mafia-driver': {
    id: 'mafia-driver', team: 'mafia', name: { bn: 'ড্রাইভার মামা', en: 'Mafia Driver' }, stage: 2,
    power: 'swap', timing: 'night', nightStep: 'redirect', canTargetSelf: false, detectiveReads: 'anti-town',
  },
  witch: {
    id: 'witch', team: 'third-party', name: { bn: 'ডাইনি', en: 'Witch (control)' }, stage: 2,
    power: 'control', timing: 'night', nightStep: 'redirect', canTargetSelf: false, detectiveReads: 'anti-town',
  },
  jailor: {
    id: 'jailor', team: 'town', name: { bn: 'জেলার', en: 'Jailor' }, stage: 2,
    power: 'jail', timing: 'night', nightStep: 'block', canTargetSelf: false, detectiveReads: 'town',
  },
  'town-silencer': {
    id: 'town-silencer', team: 'town', name: { bn: 'হেডমাস্টার', en: 'Town Silencer' }, stage: 2,
    power: 'silence', timing: 'night', nightStep: 'aftermath', canTargetSelf: false, detectiveReads: 'town',
  },
  silencer: {
    id: 'silencer', team: 'mafia', name: { bn: 'স্কচটেপ', en: 'Silencer' }, stage: 2,
    power: 'silence', timing: 'night', nightStep: 'aftermath', canTargetSelf: false, detectiveReads: 'anti-town',
  },
  'old-hag': {
    id: 'old-hag', team: 'town', name: { bn: 'আম্মু', en: 'Old Hag' }, stage: 2,
    power: 'send-away', timing: 'night', nightStep: 'aftermath', canTargetSelf: false, detectiveReads: 'town',
  },
  'guardian-angel': {
    id: 'guardian-angel', team: 'third-party', name: { bn: 'গার্ডিয়ান', en: 'Guardian Angel' }, stage: 2,
    power: 'guard-assigned', timing: 'night', nightStep: 'protect', canTargetSelf: false, detectiveReads: 'anti-town',
  },
  'executioner': {
    id: 'executioner', team: 'third-party', name: { bn: 'হেটার', en: 'Executioner' }, stage: 2,
    power: 'hate-assigned', timing: 'passive', nightStep: null, canTargetSelf: false, detectiveReads: 'anti-town',
  },
  'survivor': {
    id: 'survivor', team: 'third-party', name: { bn: 'সুবিধাবাদী', en: 'Survivor' }, stage: 2,
    power: 'survive', timing: 'none', nightStep: null, canTargetSelf: false, detectiveReads: 'anti-town',
  },
  'amnesiac': {
    id: 'amnesiac', team: 'third-party', name: { bn: 'ভুলোমন', en: 'Amnesiac' }, stage: 2,
    power: 'remember', timing: 'night', nightStep: 'aftermath', canTargetSelf: false, detectiveReads: 'anti-town',
  },
  'lone-wolf': {
    id: 'lone-wolf', team: 'third-party', name: { bn: 'একলা শেয়াল', en: 'Lone Wolf' }, stage: 2,
    power: 'last-standing', timing: 'none', nightStep: null, canTargetSelf: false, detectiveReads: 'anti-town',
  },
  'minion': {
    id: 'minion', team: 'mafia', name: { bn: 'চামচা', en: 'Minion' }, stage: 2,
    power: 'serve-mafia', timing: 'none', nightStep: null, canTargetSelf: false, detectiveReads: 'town',
  },
  'arsonist': {
    id: 'arsonist', team: 'third-party', name: { bn: 'আগুনবাজ', en: 'Arsonist' }, stage: 2,
    power: 'douse-ignite', timing: 'night', nightStep: 'kill', canTargetSelf: false, detectiveReads: 'anti-town',
  },
  'hammerer': {
    id: 'hammerer', team: 'mafia', name: { bn: 'হাতুড়ি', en: 'Hammerer' }, stage: 2,
    power: 'secret-double-vote', timing: 'passive', nightStep: null, canTargetSelf: false, detectiveReads: 'anti-town',
  },
  'jack-of-all-trades': {
    id: 'jack-of-all-trades', team: 'town', name: { bn: 'অলরাউন্ডার', en: 'Jack of All Trades' }, stage: 2,
    power: 'one-of-each', timing: 'night', nightStep: 'kill', canTargetSelf: false, detectiveReads: 'town',
  },
  'jack-of-all-scums': {
    id: 'jack-of-all-scums', team: 'mafia', name: { bn: 'ধান্দাবাজ', en: 'Jack of All Scums' }, stage: 2,
    power: 'one-of-each', timing: 'night', nightStep: 'kill', canTargetSelf: false, detectiveReads: 'anti-town',
  },
  'witch-potions': {
    id: 'witch-potions', team: 'town', name: { bn: 'কবিরাজ', en: 'Witch potions' }, stage: 2,
    power: 'one-of-each', timing: 'night', nightStep: 'kill', canTargetSelf: false, detectiveReads: 'town',
  },
  'cupid': {
    id: 'cupid', team: 'town', name: { bn: 'ঘটক', en: 'Cupid' }, stage: 2,
    power: 'link-lovers', timing: 'passive', nightStep: null, canTargetSelf: false, detectiveReads: 'town',
  },
  'janitor': {
    id: 'janitor', team: 'mafia', name: { bn: 'ক্লিনার', en: 'Janitor' }, stage: 2,
    power: 'clean', timing: 'night', nightStep: 'aftermath', canTargetSelf: false, detectiveReads: 'anti-town',
  },
  'forger': {
    id: 'forger', team: 'mafia', name: { bn: 'নকলবাজ', en: 'Forger' }, stage: 2,
    power: 'forge', timing: 'night', nightStep: 'aftermath', canTargetSelf: false, detectiveReads: 'anti-town',
  },
  'retributionist': {
    id: 'retributionist', team: 'town', name: { bn: 'সেকেন্ড চান্স', en: 'Retributionist' }, stage: 2,
    power: 'revive', timing: 'night', nightStep: 'aftermath', canTargetSelf: false, detectiveReads: 'town',
  },
  'medium': {
    id: 'medium', team: 'town', name: { bn: 'ওঝা', en: 'Medium' }, stage: 2,
    power: 'seance', timing: 'passive', nightStep: null, canTargetSelf: false, detectiveReads: 'town',
  },
  'cult-leader': {
    id: 'cult-leader', team: 'third-party', name: { bn: 'লিডার', en: 'Cult Leader' }, stage: 2,
    power: 'recruit', timing: 'night', nightStep: 'aftermath', canTargetSelf: false, detectiveReads: 'anti-town',
  },
  'announcer': {
    id: 'announcer', team: 'town', name: { bn: 'মাইকম্যান', en: 'Announcer' }, stage: 2,
    power: 'announce', timing: 'night', nightStep: 'aftermath', canTargetSelf: false, detectiveReads: 'town',
  },
  'little-girl': {
    id: 'little-girl', team: 'town', name: { bn: 'পিচ্চি', en: 'Little Girl' }, stage: 2,
    power: 'peek', timing: 'passive', nightStep: null, canTargetSelf: false, detectiveReads: 'town',
  },
  'mason': {
    id: 'mason', team: 'town', name: { bn: 'জিগরি দোস্ত', en: 'Masons' }, stage: 2,
    power: 'masons', timing: 'passive', nightStep: null, canTargetSelf: false, detectiveReads: 'town',
  },
  'prince': {
    id: 'prince', team: 'town', name: { bn: 'ভিআইপি', en: 'Prince' }, stage: 2,
    power: 'survive-vote', timing: 'passive', nightStep: null, canTargetSelf: false, detectiveReads: 'town',
  },
  'tough-guy': {
    id: 'tough-guy', team: 'town', name: { bn: 'লোহার শরীর', en: 'Tough Guy' }, stage: 2,
    power: 'delayed-death', timing: 'passive', nightStep: null, canTargetSelf: false, detectiveReads: 'town',
  },
};

/** Roles whose night action names two players: a swap, or "this player, now aim at that one" (spec, "Night resolution order": redirect). */
export const TWO_TARGET_ROLES: readonly BuiltRoleId[] = ['transporter', 'mafia-driver', 'witch'];

/** Every role in the spec, so presets and imported setups can name roles that are not built yet. */
export const ROLE_CATALOG: Readonly<Record<RoleId, RoleCard>> = {
  ...ROLES,
};

export function isRoleId(id: string): id is RoleId {
  return Object.prototype.hasOwnProperty.call(ROLE_CATALOG, id);
}

export function isBuiltRole(id: string): id is BuiltRoleId {
  return (BUILT_ROLE_IDS as readonly string[]).includes(id);
}

export function isStage1Role(id: string): id is Stage1RoleId {
  return (STAGE1_ROLE_IDS as readonly string[]).includes(id);
}

/**
 * Default limits (spec, role tables, "Default limits"). The host can change
 * them before a game; they are tuned in playtests.
 */
export interface RoleLimits {
  /** Self-save once; not the same player twice in a row. */
  readonly doctor: { readonly selfSaves: number; readonly noSameTargetTwice: boolean };
  /** 2 shots; loses the rest after killing a non-Mafia player. */
  readonly vigilante: { readonly shots: number; readonly loseShotsAfterNonMafiaKill: boolean };
  /** Survives a night attack, 1 time. */
  readonly bulletproof: { readonly lives: number };
  /** 1 extra life against night attacks, only with 10 or more players. */
  readonly godfather: { readonly extraLives: number; readonly minPlayersForExtraLives: number };
  /** Dies in place of a voted-out player, once. */
  readonly proxy: { readonly uses: number };
  /** Vote counts extra: 2 votes. */
  readonly mayor: { readonly votes: number };
  /** Spec, Town table: Bodyguard "Also kills the attacker: off". */
  readonly bodyguard: { readonly killsAttacker: boolean };
  /** Spec, Town table: Veteran "3 alerts". */
  readonly veteran: { readonly alerts: number };
  /** Spec, Mafia table: Strongman "1 time". */
  readonly strongman: { readonly uses: number };
  /** Spec, Town table, Jailor: "1 execution". */
  readonly jailor: { readonly executions: number };
  /** Spec, Town table, Town Silencer: not the same player twice in a row; can speak but not vote: off. */
  readonly townSilencer: { readonly noSameTargetTwice: boolean; readonly speakButNotVote: boolean };
  /** Spec, Mafia table, Silencer: can speak but not vote: off. */
  readonly silencer: { readonly speakButNotVote: boolean };
  /** Spec, Town table, Old Hag: not the same player twice in a row. */
  readonly oldHag: { readonly noSameTargetTwice: boolean };
  /** Spec, Third Party table, Guardian Angel: 2 protections. */
  readonly guardianAngel: { readonly protections: number };
  /** Spec, Mafia table, Hammerer: the vote secretly counts as two. */
  readonly hammerer: { readonly votes: number };
  /** Spec, Mafia table: Janitor and Forger, 1 time each. */
  readonly janitor: { readonly uses: number };
  readonly forger: { readonly uses: number };
  /** Spec, Town table, Retributionist: once, from night 3. */
  readonly retributionist: { readonly uses: number; readonly fromNight: number };
  /** Spec, "Table rulings": Add later. The Prince survives being voted out once. */
  readonly prince: { readonly uses: number };
  /** Spec, Cult Leader: 1 recruit a night. */
}

export const DEFAULT_LIMITS: RoleLimits = {
  doctor: { selfSaves: 1, noSameTargetTwice: true },
  vigilante: { shots: 2, loseShotsAfterNonMafiaKill: true },
  bulletproof: { lives: 1 },
  godfather: { extraLives: 1, minPlayersForExtraLives: 10 },
  proxy: { uses: 1 },
  mayor: { votes: 2 },
  bodyguard: { killsAttacker: false },
  veteran: { alerts: 3 },
  strongman: { uses: 1 },
  jailor: { executions: 1 },
  townSilencer: { noSameTargetTwice: true, speakButNotVote: false },
  silencer: { speakButNotVote: false },
  oldHag: { noSameTargetTwice: true },
  guardianAngel: { protections: 2 },
  hammerer: { votes: 2 },
  janitor: { uses: 1 },
  forger: { uses: 1 },
  retributionist: { uses: 1, fromNight: 3 },
  prince: { uses: 1 },
};

export function teamOf(role: RoleId): Team {
  return ROLE_CATALOG[role].team;
}

/** Spec, Third Party table, Amnesiac: may not take these cards. */
export const AMNESIAC_FORBIDDEN: readonly BuiltRoleId[] = ['godfather', 'mayor', 'jailor'];

/**
 * Roles that pick one of several single-use powers each night (spec: Jack of
 * All Trades, Jack of All Scums, Witch potions: "each once; one a night").
 * Each mode resolves exactly like the role it names.
 */
export type PowerMode = 'heal' | 'kill' | 'block' | 'investigate' | 'frame' | 'read' | 'save' | 'poison';
export const MODAL_ROLES: Readonly<Partial<Record<BuiltRoleId, Readonly<Partial<Record<PowerMode, BuiltRoleId>>>>>> = {
  'jack-of-all-trades': { heal: 'doctor', kill: 'vigilante', block: 'escort', investigate: 'detective' },
  // Spec, Mafia table: "single-use mix of Mafia powers": block, frame, read a role, one strong kill.
  'jack-of-all-scums': { block: 'chatterbox', frame: 'framer', read: 'consigliere', kill: 'strongman' },
  'witch-potions': { save: 'doctor', poison: 'vigilante' },
};

/** Spec, "Wills": a short note of up to 280 characters. */
export const WILL_MAX = 280;
/** An Announcer note stays short enough to read out. */
export const NOTE_MAX = 140;
