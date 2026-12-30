import type { LocalizedText } from '@tamasha/core';

type L = LocalizedText;
const t = (bn: string, en: string): L => ({ bn, en });

/** The pack shop while it is shut: the empty state of the pack library (PRD, Downloadable games and packs). */
export const packsText = {
  title: t('গেম প্যাক', 'Game packs'),
  back: t('ফিরে যাও', 'Back'),
  shopName: t('তামাশা স্টোর', 'Tamasha Store'),
  shopOwner: t('প্রোঃ কাক মিয়া', 'Prop: Crow Mia'),
  shutter: t('প্যাক আসছে...', 'Packs soon...'),
  counter1: t('বাকি চাহিয়া', 'No baki. Not even'),
  counter2: t('লজ্জা দিবেন না', 'for your dulabhai'),
  empty: t('এখনো কোনো প্যাক নাই। তিনটা গেম তো আছেই, খেলো।', 'No packs yet. Three games are already in. Go play.'),
  play: t('গেম খেলো', 'Play a game'),
  idle: t('দোকান বন্ধ, গল্প চালু।', 'Shop shut. Gossip open 24/7.'),
  tapped: [t('দোকান এখনো খুলে নাই।', 'Shutter down. Bhai is napping.'), t('ধাক্কাধাক্কি করে লাভ নাই।', "Pushing won't help.")],
} as const;
