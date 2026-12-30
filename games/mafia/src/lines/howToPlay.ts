import type { LocalizedText } from '@tamasha/core';

/** How to play Mafia on one phone with a host (spec "Modes", "Gameplay", "Winning"). Data, not screen code. */
export const HOW_TO_PLAY: readonly { readonly title: LocalizedText; readonly body: LocalizedText }[] = [
  {
    title: { bn: 'গেমটা কী', en: 'The idea' },
    body: {
      bn: 'পাড়ায় মাফিয়া ঢুকছে। রাতে তারা চুপচাপ একজনকে সরায়, দিনে সবাই মিলে খুঁজে বের করে কে মাফিয়া। মাফিয়া সবাইকে ধোঁকা দিতে পারলে মাফিয়া জিতবে।',
      en: 'The Mafia have moved into the para. At night they quietly remove someone; by day everyone argues about who the Mafia are. Fool the table and the Mafia win.',
    },
  },
  {
    title: { bn: 'হোস্ট', en: 'The host' },
    body: {
      bn: 'একজন হোস্ট গেম চালায়, নিজে খেলে না, আর সবার কার্ড দেখে। ফোনটা হোস্টের পিনে লক থাকে।',
      en: 'One host runs the game, does not play, and sees every card. The phone is locked with the host’s PIN.',
    },
  },
  {
    title: { bn: 'কার্ড বাটা', en: 'Dealing' },
    body: {
      bn: 'ফোনটা এক এক করে সবার হাতে যায়। চেপে ধরলে নিজের কার্ড দেখবা, ছাড়লেই লুকাবে। দেখা শেষ চাপো, পরের জনকে দাও।',
      en: 'The phone goes round the table. Hold to see your card, let go to hide it, tap Done and pass it on.',
    },
  },
  {
    title: { bn: 'রাত', en: 'Night' },
    body: {
      bn: 'সবাই চোখ বন্ধ করে। হোস্ট এক এক করে কার্ড ডাকে, যার কার্ড সে চোখ খুলে ইশারায় কাউকে দেখায়। গোয়েন্দা উত্তর পায় বুড়ো আঙুলে।',
      en: 'Everyone shuts their eyes. The host calls each card in turn; whoever holds it opens their eyes and points. The Detective gets a thumbs up or down.',
    },
  },
  {
    title: { bn: 'দিন আর ভোট', en: 'Day and the vote' },
    body: {
      bn: 'সকালে খবর: কে মরছে, বা কেউ না। টাইমার চলতে চলতে তর্ক করো, তারপর হাত তুলে ভোট। সবচেয়ে বেশি ভোট পাওয়া জন বের হয়।',
      en: 'Morning brings the news: who died, or nobody. Argue while the timer runs, then raise hands to vote someone out.',
    },
  },
  {
    title: { bn: 'কে জিতে', en: 'Who wins' },
    body: {
      bn: 'সব মাফিয়া বের হলে পাড়া জিতে। মাফিয়া বাকিদের সমান বা বেশি হলে মাফিয়া জিতে। বহিরাগতদের নিজের নিজের লক্ষ্য, কার্ডে লেখা আছে।',
      en: 'Town wins when no Mafia are left. The Mafia win when they equal or outnumber everyone else. Third Party cards have their own goals, written on the card.',
    },
  },
];
