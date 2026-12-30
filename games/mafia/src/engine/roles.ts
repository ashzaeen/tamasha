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

/** Roles named in the spec that arrive in stage 2 (spec, "Table rulings": Roster). */
export const LATER_ROLE_IDS = [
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
] as const;

export type LaterRoleId = (typeof LATER_ROLE_IDS)[number];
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
  | 'get-voted-out';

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
  readonly id: Stage1RoleId;
  readonly stage: 1;
  readonly power: Power;
  readonly timing: Timing;
  /** The night step this role's own action resolves in, or null. */
  readonly nightStep: NightStep | null;
  /** May the role target itself at night (subject to its limits)? */
  readonly canTargetSelf: boolean;
  readonly detectiveReads: Reading;
}

const card = (id: LaterRoleId, team: Team, en: string, bn: string): RoleCard => ({ id, team, name: { bn, en }, stage: 2 });

/** Spec, "Town", "Mafia" and "Third Party" tables plus "Names". */
export const ROLES: Readonly<Record<Stage1RoleId, RoleDef>> = {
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
};

/** Every role in the spec, so presets and imported setups can name roles that are not built yet. */
export const ROLE_CATALOG: Readonly<Record<RoleId, RoleCard>> = {
  ...ROLES,
  tracker: card('tracker', 'town', 'Tracker', 'ফলোয়ার'),
  jailor: card('jailor', 'town', 'Jailor', 'জেলার'),
  transporter: card('transporter', 'town', 'Transporter', 'সিএনজি মামা'),
  bodyguard: card('bodyguard', 'town', 'Bodyguard', 'বডিগার্ড'),
  escort: card('escort', 'town', 'Escort', 'আড্ডাবাজ'),
  veteran: card('veteran', 'town', 'Veteran', 'মুরব্বি'),
  mason: card('mason', 'town', 'Masons', 'জিগরি দোস্ত'),
  announcer: card('announcer', 'town', 'Announcer', 'মাইকম্যান'),
  'jack-of-all-trades': card('jack-of-all-trades', 'town', 'Jack of All Trades', 'অলরাউন্ডার'),
  retributionist: card('retributionist', 'town', 'Retributionist', 'সেকেন্ড চান্স'),
  medium: card('medium', 'town', 'Medium', 'ওঝা'),
  'witch-potions': card('witch-potions', 'town', 'Witch potions', 'কবিরাজ'),
  'little-girl': card('little-girl', 'town', 'Little Girl', 'পিচ্চি'),
  cupid: card('cupid', 'town', 'Cupid', 'ঘটক'),
  'old-hag': card('old-hag', 'town', 'Old Hag', 'আম্মু'),
  'town-silencer': card('town-silencer', 'town', 'Town Silencer', 'হেডমাস্টার'),
  consigliere: card('consigliere', 'mafia', 'Consigliere', 'খবরি'),
  'mafia-driver': card('mafia-driver', 'mafia', 'Mafia Driver', 'ড্রাইভার মামা'),
  silencer: card('silencer', 'mafia', 'Silencer', 'স্কচটেপ'),
  hammerer: card('hammerer', 'mafia', 'Hammerer', 'হাতুড়ি'),
  strongman: card('strongman', 'mafia', 'Strongman', 'পালোয়ান'),
  'jack-of-all-scums': card('jack-of-all-scums', 'mafia', 'Jack of All Scums', 'ধান্দাবাজ'),
  janitor: card('janitor', 'mafia', 'Janitor', 'ক্লিনার'),
  forger: card('forger', 'mafia', 'Forger', 'নকলবাজ'),
  minion: card('minion', 'mafia', 'Minion', 'চামচা'),
  'guardian-angel': card('guardian-angel', 'third-party', 'Guardian Angel', 'গার্ডিয়ান'),
  executioner: card('executioner', 'third-party', 'Executioner', 'হেটার'),
  survivor: card('survivor', 'third-party', 'Survivor', 'সুবিধাবাদী'),
  'serial-killer': card('serial-killer', 'third-party', 'Serial Killer', 'সাইকো'),
  witch: card('witch', 'third-party', 'Witch (control)', 'ডাইনি'),
  amnesiac: card('amnesiac', 'third-party', 'Amnesiac', 'ভুলোমন'),
  arsonist: card('arsonist', 'third-party', 'Arsonist', 'আগুনবাজ'),
  'cult-leader': card('cult-leader', 'third-party', 'Cult Leader', 'লিডার'),
  'lone-wolf': card('lone-wolf', 'third-party', 'Lone Wolf', 'একলা শেয়াল'),
};

export function isRoleId(id: string): id is RoleId {
  return Object.prototype.hasOwnProperty.call(ROLE_CATALOG, id);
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
}

export const DEFAULT_LIMITS: RoleLimits = {
  doctor: { selfSaves: 1, noSameTargetTwice: true },
  vigilante: { shots: 2, loseShotsAfterNonMafiaKill: true },
  bulletproof: { lives: 1 },
  godfather: { extraLives: 1, minPlayersForExtraLives: 10 },
  proxy: { uses: 1 },
  mayor: { votes: 2 },
};

export function teamOf(role: RoleId): Team {
  return ROLE_CATALOG[role].team;
}
