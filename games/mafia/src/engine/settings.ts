import type { PlayerId } from '@tamasha/core';
import { DEFAULT_LIMITS, type RoleLimits } from './roles';
import type { CustomCard, NarratorMode } from './cards';
import type { PresetId, RoleCounts } from './setups';

/** Spec, "House rules": every setting with its default. */
export interface HouseRules {
  /** Game starts with: Night or Day. */
  readonly startsWith: 'night' | 'day';
  /** Vote on day one (day start): allowed or talk only. */
  readonly dayOneVote: 'allowed' | 'talk-only';
  /** Mafia can kill on night 1. */
  readonly nightOneKill: boolean;
  /** Votes needed: majority or most votes. */
  readonly votesNeeded: 'majority' | 'most';
  /** Majority ends the day early (a timer concern for the screen; stored here). */
  readonly majorityEndsDayEarly: boolean;
  /** Tied vote: revote among the tied (a second tie removes nobody), or nobody leaves. */
  readonly tiedVote: 'revote' | 'nobody';
  /** Changing a vote: until the timer ends, or locked (everyone's phones). */
  readonly voteChanging: 'until-timer-ends' | 'locked';
  /** Voting for nobody. */
  readonly voteForNobody: boolean;
  /** Last words for a voted-out player. */
  readonly lastWords: boolean;
  /** Reveal a dead player's card. */
  readonly revealDeadCard: boolean;
  /** Mafia know their teammates. */
  readonly mafiaKnowTeammates: boolean;
  /** Wills (everyone's phones). */
  readonly wills: boolean;
  /** Discussion timer, 1 to 10 minutes. */
  readonly discussionMinutes: number;
  /** Load-shedding events (stage 2). */
  readonly loadShedding: boolean;
  /** Ghosts can see all cards or public information only. */
  readonly ghostsSee: 'all-cards' | 'public';
  /** Mason pair chat (everyone's phones). */
  readonly masonChat: boolean;
  /** Mafia full chat (everyone's phones). */
  readonly mafiaFullChat: boolean;
  /**
   * Spec, "Player screens": out-of-game reactions to the host phone, "with a cooldown the host sets"
   * (everyone's phones). Optional so older saves still load; absent means 'short'.
   */
  readonly reactionCooldown?: ReactionCooldown;
  /**
   * DECISIONS #32: on a night the Strongman uses their kill, it replaces the
   * Mafia's team kill ('replaces', one death) or comes on top of it ('extra').
   * Optional so older saves still load; absent means 'replaces'.
   */
  readonly strongmanKill?: StrongmanKill;
}

export type StrongmanKill = 'replaces' | 'extra';

export type ReactionCooldown = 'short' | 'medium' | 'long';

/** Cooldown between one player's reactions, per house-rule choice. */
export const REACTION_COOLDOWNS: Readonly<Record<ReactionCooldown, number>> = { short: 3000, medium: 10_000, long: 30_000 };

export const DEFAULT_HOUSE_RULES: HouseRules = {
  startsWith: 'night',
  dayOneVote: 'talk-only',
  nightOneKill: true,
  votesNeeded: 'majority',
  majorityEndsDayEarly: false,
  tiedVote: 'revote',
  voteChanging: 'until-timer-ends',
  voteForNobody: true,
  lastWords: true,
  revealDeadCard: false,
  mafiaKnowTeammates: true,
  wills: true,
  discussionMinutes: 3,
  loadShedding: false,
  ghostsSee: 'public',
  masonChat: false,
  reactionCooldown: 'short',
  strongmanKill: 'replaces',
  mafiaFullChat: false,
};

/** Which deck to deal: a preset sized to the player count, or the host's own counts. */
export type SetupChoice =
  | { readonly kind: 'preset'; readonly preset: PresetId }
  | { readonly kind: 'custom'; readonly roles: RoleCounts };

export interface MafiaSettings {
  readonly setup: SetupChoice;
  readonly houseRules: HouseRules;
  readonly limits: RoleLimits;
  /** The host's own cards, available to a custom deck by `custom:` id (spec, "Custom cards"). */
  readonly customCards?: readonly CustomCard[];
  /** Who narrates: a human host, or the app. Free-text cards need a human host. Default: host. */
  readonly narrator?: NarratorMode;
  /**
   * Everyone's phones with a human host: the host's own seat in the room. The
   * host runs the game and does not play, so this seat is never dealt a card.
   */
  readonly hostId?: PlayerId;
}

/** Party is the default setup (spec, "Default setups"). */
export const DEFAULT_SETTINGS: MafiaSettings = {
  setup: { kind: 'preset', preset: 'party' },
  houseRules: DEFAULT_HOUSE_RULES,
  limits: DEFAULT_LIMITS,
};

/** Throws when a house rule is outside the range the spec allows. */
export function assertValidHouseRules(rules: HouseRules): void {
  const m = rules.discussionMinutes;
  if (!Number.isFinite(m) || m < 1 || m > 10) {
    throw new Error(`Discussion timer must be 1 to 10 minutes, got ${m}`);
  }
}
