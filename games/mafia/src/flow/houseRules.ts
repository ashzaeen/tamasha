import type { LocalizedText, PlayMode } from '@tamasha/core';
import type { HouseRules } from '../engine';

/**
 * Rows of the spec's "House rules" table, as the House rules step shows them.
 * Each choice row lists its options in the spec's order; the engine owns the defaults.
 */
type ChoiceKey = { [K in keyof HouseRules]-?: HouseRules[K] extends number ? never : K }[keyof HouseRules];

export interface ChoiceRow<K extends ChoiceKey = ChoiceKey> {
  readonly key: K;
  readonly label: LocalizedText;
  readonly options: readonly { readonly value: HouseRules[K]; readonly label: LocalizedText }[];
  /** Rows marked "(everyone's phones)" in the spec only show in that mode. */
  readonly phonesOnly?: boolean;
}

const on: LocalizedText = { bn: 'চালু', en: 'On' };
const off: LocalizedText = { bn: 'বন্ধ', en: 'Off' };
const yes: LocalizedText = { bn: 'হ্যাঁ', en: 'Yes' };
const no: LocalizedText = { bn: 'না', en: 'No' };
const onOff = [
  { value: true, label: on },
  { value: false, label: off },
] as const;
const yesNo = [
  { value: true, label: yes },
  { value: false, label: no },
] as const;

export const HOUSE_RULE_ROWS: readonly ChoiceRow[] = [
  { key: 'startsWith', label: { bn: 'গেম শুরু হবে', en: 'Game starts with' }, options: [{ value: 'night', label: { bn: 'রাত', en: 'Night' } }, { value: 'day', label: { bn: 'দিন', en: 'Day' } }] },
  { key: 'dayOneVote', label: { bn: 'প্রথম দিনে ভোট (দিন দিয়ে শুরু)', en: 'Vote on day one (day start)' }, options: [{ value: 'allowed', label: { bn: 'চলবে', en: 'Allowed' } }, { value: 'talk-only', label: { bn: 'শুধু কথা', en: 'Talk only' } }] },
  { key: 'nightOneKill', label: { bn: 'প্রথম রাতেই মাফিয়া মারতে পারবে', en: 'Mafia can kill on night 1' }, options: onOff },
  { key: 'votesNeeded', label: { bn: 'বের করতে কত ভোট', en: 'Votes needed' }, options: [{ value: 'majority', label: { bn: 'অর্ধেকের বেশি', en: 'Majority' } }, { value: 'most', label: { bn: 'সবচেয়ে বেশি', en: 'Most votes' } }] },
  { key: 'majorityEndsDayEarly', label: { bn: 'মেজরিটি হলেই দিন শেষ', en: 'Majority ends the day early' }, options: onOff },
  { key: 'tiedVote', label: { bn: 'ভোটে টাই হলে', en: 'Tied vote' }, options: [{ value: 'revote', label: { bn: 'টাইদের মধ্যে আবার ভোট', en: 'Revote among tied' } }, { value: 'nobody', label: { bn: 'কেউ বের হবে না', en: 'Nobody leaves' } }] },
  { key: 'voteChanging', label: { bn: 'ভোট বদলানো', en: 'Changing a vote' }, options: [{ value: 'until-timer-ends', label: { bn: 'টাইমার শেষ পর্যন্ত', en: 'Until the timer ends' } }, { value: 'locked', label: { bn: 'একবারেই ফাইনাল', en: 'Locked' } }], phonesOnly: true },
  { key: 'voteForNobody', label: { bn: 'কাউকেই না ভোট', en: 'Voting for nobody' }, options: [{ value: true, label: { bn: 'চলবে', en: 'Allowed' } }, { value: false, label: { bn: 'চলবে না', en: 'Not allowed' } }] },
  { key: 'lastWords', label: { bn: 'বের হওয়ার আগে শেষ কথা', en: 'Last words for a voted-out player' }, options: onOff },
  { key: 'revealDeadCard', label: { bn: 'মরার পর কার্ড দেখানো', en: "Reveal a dead player's card" }, options: yesNo },
  { key: 'mafiaKnowTeammates', label: { bn: 'মাফিয়ারা একে অপরকে চিনবে', en: 'Mafia know their teammates' }, options: yesNo },
  { key: 'wills', label: { bn: 'উইল', en: 'Wills' }, options: onOff, phonesOnly: true },
  { key: 'loadShedding', label: { bn: 'লোডশেডিং ইভেন্ট', en: 'Load-shedding events' }, options: onOff },
  { key: 'ghostsSee', label: { bn: 'ভূতেরা দেখবে', en: 'Ghosts can see' }, options: [{ value: 'public', label: { bn: 'শুধু সবার জানা খবর', en: 'Public only' } }, { value: 'all-cards', label: { bn: 'সব কার্ড', en: 'All cards' } }] },
  { key: 'masonChat', label: { bn: 'জিগরি দোস্তদের চ্যাট', en: 'Mason pair chat' }, options: onOff, phonesOnly: true },
  {
    key: 'reactionCooldown',
    label: { bn: 'রিঅ্যাকশনের মাঝে বিরতি', en: 'Reaction cooldown' },
    options: [
      { value: 'short', label: { bn: '৩ সেকেন্ড', en: '3 seconds' } },
      { value: 'medium', label: { bn: '১০ সেকেন্ড', en: '10 seconds' } },
      { value: 'long', label: { bn: '৩০ সেকেন্ড', en: '30 seconds' } },
    ],
    phonesOnly: true,
  },
  {
    // DECISIONS #32: the Strongman's kill replaces the team kill by default; the host can make it extra.
    key: 'strongmanKill',
    label: { bn: 'পালোয়ান যে রাতে মারে', en: 'The night the Strongman kills' },
    options: [
      { value: 'replaces', label: { bn: 'মাফিয়ার খুনের বদলে (একজনই মরে)', en: "Instead of the Mafia's kill (one death)" } },
      { value: 'extra', label: { bn: 'মাফিয়ার খুনের সাথে আরেকটা', en: "On top of the Mafia's kill" } },
    ],
  },
  { key: 'mafiaFullChat', label: { bn: 'মাফিয়ার পুরা চ্যাট', en: 'Mafia full chat' }, options: onOff, phonesOnly: true },
] as ChoiceRow[];

export const DISCUSSION_MINUTES = { min: 1, max: 10 } as const;

export function rowsFor(mode: PlayMode): readonly ChoiceRow[] {
  return HOUSE_RULE_ROWS.filter((r) => mode === 'own-phones' || !r.phonesOnly);
}

export function setRule<K extends keyof HouseRules>(rules: HouseRules, key: K, value: HouseRules[K]): HouseRules {
  return { ...rules, [key]: value };
}

export function setMinutes(rules: HouseRules, minutes: number): HouseRules {
  const m = Math.max(DISCUSSION_MINUTES.min, Math.min(DISCUSSION_MINUTES.max, Math.round(minutes)));
  return { ...rules, discussionMinutes: m };
}
