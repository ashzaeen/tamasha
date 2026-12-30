import type { LocalizedText } from '@tamasha/core';

/**
 * Practice game copy (spec "Beginners": a two-minute guided round). Kept out of
 * the screens so a pack can replace it. `{mafia}`, `{doctor}`, `{detective}`,
 * `{target}` are the sample players' names.
 */
export const PRACTICE_NAMES: readonly LocalizedText[] = [
  { bn: 'রিনা', en: 'Rina' },
  { bn: 'তুহিন', en: 'Tuhin' },
  { bn: 'মিতু', en: 'Mitu' },
  { bn: 'শাকিল', en: 'Shakil' },
  { bn: 'নাবিলা', en: 'Nabila' },
];

export type PracticeStepId = 'intro' | 'deal' | 'night' | 'mafia' | 'doctor' | 'detective' | 'morning' | 'talk' | 'vote' | 'end';

export const PRACTICE_LINES: Readonly<Record<PracticeStepId, { readonly title: LocalizedText; readonly coach: LocalizedText }>> = {
  intro: {
    title: { bn: 'দুই মিনিটে একটা রাউন্ড', en: 'One round in two minutes' },
    coach: { bn: 'পাঁচ বন্ধু, এক ফোন, একজন হোস্ট। চলো দেখি একটা রাউন্ড কেমনে চলে।', en: 'Five friends, one phone, one host. Here is how a round goes.' },
  },
  deal: {
    title: { bn: 'কার্ড দেখা', en: 'Everyone sees their card' },
    coach: {
      bn: 'ফোন হাতে হাতে ঘোরে। সবাই চেপে ধরে নিজের কার্ড দেখে, কাউকে বলে না। প্র্যাকটিসে সব কার্ড খোলা: {mafia} মাফিয়া।',
      en: 'The phone goes round. Each player holds to see their card and tells nobody. In practice every card is open: {mafia} is the Mafia.',
    },
  },
  night: {
    title: { bn: 'রাত নামছে', en: 'Night falls' },
    coach: { bn: 'হোস্ট বলে "সবাই চোখ বন্ধ"। তারপর একেক কার্ড ডেকে ডেকে জাগায়, কাজ শেষে আবার ঘুম।', en: 'The host says "everyone shut your eyes", then wakes one card at a time.' },
  },
  mafia: {
    title: { bn: 'মাফিয়া জাগো', en: 'Mafia, wake up' },
    coach: { bn: '{mafia} চোখ খুলে চুপচাপ আঙুল দিয়ে দেখায়: আজকে {target}। হোস্ট ফোনে ট্যাপ করে।', en: '{mafia} opens their eyes and silently points: {target} tonight. The host taps it in.' },
  },
  doctor: {
    title: { bn: 'ডাক্তার জাগো', en: 'Doctor, wake up' },
    coach: { bn: '{doctor} আন্দাজ করে {target}-কে বাঁচায়। দারুণ আন্দাজ!', en: '{doctor} has a hunch and saves {target}. Great hunch!' },
  },
  detective: {
    title: { bn: 'গোয়েন্দা জাগো', en: 'Detective, wake up' },
    coach: { bn: '{detective} দেখায় {mafia}-কে। হোস্ট চুপচাপ বুড়া আঙুল নিচে দেখায়: মাফিয়া!', en: '{detective} points at {mafia}. The host silently gives a thumbs down: Mafia!' },
  },
  morning: {
    title: { bn: 'সকালের খবর', en: 'Morning news' },
    coach: { bn: 'হোস্ট খবর পড়ে। ডাক্তার কাকে বাঁচাইছে কেউ জানে না, শুধু জানে কেউ মরে নাই।', en: 'The host reads the news. Nobody learns who the Doctor saved, only that nobody died.' },
  },
  talk: {
    title: { bn: 'আড্ডা আর সন্দেহ', en: 'Talk and suspect' },
    coach: { bn: 'টাইমার চলে। {detective} সাবধানে ইশারা দেয়, {mafia} খুব নিরীহ সাজে। সবাই তর্ক করে।', en: 'The timer runs. {detective} drops a careful hint, {mafia} acts very innocent. Everyone argues.' },
  },
  vote: {
    title: { bn: 'ভোট', en: 'The vote' },
    coach: { bn: 'হাত তোলো! বেশিরভাগ ভোট {mafia}-এর দিকে। হোস্ট ট্যাপ করে, {mafia} আউট।', en: 'Hands up! Most votes land on {mafia}. The host taps it in and {mafia} is out.' },
  },
  end: {
    title: { bn: 'পাড়া জিতছে!', en: 'Town wins!' },
    coach: { bn: 'শেষ মাফিয়া বাইরে, পাড়া জিতে গেল। আসল গেমে কার্ড গোপন থাকে, আর মাফিয়া এত সহজে ধরা পড়ে না!', en: 'The last Mafia is out and the Town wins. In a real game cards stay secret, and the Mafia is never this easy to catch!' },
  },
};
