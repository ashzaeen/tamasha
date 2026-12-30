import type { Rng } from '@tamasha/core';
import type { LocalizedText } from '@tamasha/core';
import type { MurubbiSettings, TwistFrequency } from './settings';
import { TWIST_IDS, type TwistId } from './types';

export interface TwistInfo {
  readonly id: TwistId;
  readonly name: LocalizedText;
  readonly summary: LocalizedText;
  /** Spec, "Surprise twists": availability on one phone. */
  readonly onePhone: boolean;
  /** Spec: Murubbi Ashche is off in group vote; the others still work. */
  readonly groupVote: boolean;
}

export const TWISTS: Readonly<Record<TwistId, TwistInfo>> = {
  'murubbi-ashche': {
    id: 'murubbi-ashche',
    name: { bn: 'মুরুব্বি আসছে!', en: 'Murubbi Ashche!' },
    summary: {
      bn: '৫ সেকেন্ডে নিরীহ একটা উত্তরে বদলাও। মুরুব্বি বেছে নেবে সবচেয়ে ভণ্ড নিরীহটা।',
      en: 'Five seconds to swap to an innocent answer. The Murubbi picks the fake innocent.',
    },
    onePhone: false,
    groupVote: false,
  },
  'pasher-basar-aunty': {
    id: 'pasher-basar-aunty',
    name: { bn: 'পাশের বাসার আন্টি', en: 'Pasher Basar Aunty' },
    summary: {
      bn: 'একটা বাড়তি কার্ড ঢুকে পড়ে। সে জিতলে কেউ পয়েন্ট পায় না, সবাই লজ্জা পায়।',
      en: 'A random extra card joins. If it wins, nobody scores and everyone is shamed.',
    },
    onePhone: true,
    groupVote: true,
  },
  'current-gese': {
    id: 'current-gese',
    name: { bn: 'কারেন্ট গেছে', en: 'Current Gese' },
    summary: {
      bn: 'কার্ড একবার ঝলকায়, তারপর অন্ধকার। মনে করে বেছে নাও।',
      en: 'Cards flash once, go dark and are picked from memory.',
    },
    onePhone: true,
    groupVote: true,
  },
  'mehman-ashche': {
    id: 'mehman-ashche',
    name: { bn: 'মেহমান আসছে', en: 'Mehman Ashche' },
    summary: { bn: 'সবার হাত বাঁয়ের জনের কাছে চলে যায়।', en: 'Guests arrive and every hand passes to the left.' },
    onePhone: true,
    groupVote: true,
  },
  'choto-bhai': {
    id: 'choto-bhai',
    name: { bn: 'ছোট ভাই', en: 'Choto Bhai' },
    summary: {
      bn: 'একজনের একটা কার্ড সবাইকে দেখানো হয়। কার্ডটা পুড়ে যায়, অন্যটা খেলতে হয়।',
      en: 'One card from one hand is shown to everyone. It is burned and they play another.',
    },
    onePhone: true,
    groupVote: true,
  },
  bua: {
    id: 'bua',
    name: { bn: 'বুয়া', en: 'Bua' },
    summary: { bn: 'গোছাতে এসে সবার হাতের একটা কার্ড চুপচাপ বদলে দেয়।', en: '“Cleans up” and secretly swaps one card in every hand.' },
    onePhone: true,
    groupVote: true,
  },
  'rishta-uncle': {
    id: 'rishta-uncle',
    name: { bn: 'রিশতা আঙ্কেল', en: 'Rishta Uncle' },
    summary: {
      bn: 'রাউন্ড বিজয়ীকে বিব্রতকর প্রশ্ন। ঘর ভোট দেয়: ঠিক হলে +১, ভুল হলে -১।',
      en: 'Asks the round winner an awkward question. The room votes: thumbs up +1, down -1.',
    },
    onePhone: true,
    groupVote: true,
  },
};

/** Spec, "Twists": rarely ~5 rounds, sometimes ~3, often ~2. */
export const FREQUENCY_ROUNDS: Readonly<Record<TwistFrequency, number>> = { rarely: 5, sometimes: 3, often: 2 };

/** Rounds until the next twist: the frequency plus a little randomness (-1, 0 or +1), at least 1. */
export function nextTwistGap(frequency: TwistFrequency, rng: Rng): number {
  return Math.max(1, FREQUENCY_ROUNDS[frequency] + rng.int(3) - 1);
}

export function twistAvailable(id: TwistId, settings: Pick<MurubbiSettings, 'mode' | 'judging'>): boolean {
  const info = TWISTS[id];
  if (settings.mode === 'one-phone' && !info.onePhone) return false;
  if (settings.judging === 'group-vote' && !info.groupVote) return false;
  return true;
}

/** Twists the master switch, the toggles and the mode allow. */
export function enabledTwists(settings: MurubbiSettings): TwistId[] {
  if (!settings.twists.enabled) return [];
  return TWIST_IDS.filter((id) => settings.twists.toggles[id] && twistAvailable(id, settings));
}
