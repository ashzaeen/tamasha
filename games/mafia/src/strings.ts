import type { Locale, LocalizedText } from '@tamasha/core';

/** Every Mafia screen string, Bangla first. Game copy only: roles and lines come from the engine and packs. */
export const s = {
  back: { bn: 'ফিরে যাও', en: 'Back' },
  next: { bn: 'পরের ধাপ', en: 'Next' },

  playersTitle: { bn: 'কে কে খেলবা?', en: "Who's playing?" },
  playersHint: { bn: 'নাম লেখো, একই নাম দুইবার চলবে না।', en: 'Type names. No two the same.' },
  nameField: { bn: 'নাম', en: 'Name' },
  add: { bn: 'যোগ করো', en: 'Add' },
  remove: { bn: 'সরাও', en: 'Remove' },
  numbered: { bn: 'নাম ছাড়া, শুধু নম্বর', en: 'No names, just numbers' },
  fewer: { bn: 'একজন কম', en: 'One fewer' },
  more: { bn: 'একজন বেশি', en: 'One more' },
  tooFew: { bn: 'কমপক্ষে ৫ জন লাগবে।', en: 'Need at least 5.' },
  tooMany: { bn: '২০ জনের বেশি না।', en: 'No more than 20.' },
  duplicate: { bn: 'একই নাম দুইবার আছে।', en: 'Two people share a name.' },
  emptyName: { bn: 'একটা নাম ফাঁকা।', en: 'One name is blank.' },
  alreadyIn: { bn: 'এই নাম আগেই আছে।', en: 'Already on the list.' },

  passTo: { bn: 'ফোনটা দাও', en: 'Pass to' },
  holdToSee: { bn: 'চেপে ধরে দেখো', en: 'Hold to see' },
  letGoToHide: { bn: 'ছেড়ে দিলেই লুকাবে', en: 'Let go to hide' },
  done: { bn: 'দেখা শেষ', en: 'Done' },
  redeal: { bn: 'আবার বাটো', en: 'Redeal' },
  redealSure: { bn: 'সবার কার্ড আবার বাটা হবে। নিশ্চিত?', en: 'Everyone gets a new card. Sure?' },
  redealYes: { bn: 'হ্যাঁ, আবার বাটো', en: 'Yes, redeal' },
  cancel: { bn: 'থাক', en: 'Never mind' },
  noCardYet: { bn: 'কার্ড এখনো ছাপা হয় নাই', en: 'Card still at the printer' },
  toHost: { bn: 'সবাই দেখছে। এবার ফোন হোস্টের হাতে।', en: 'Everyone has looked. Phone to the host.' },
  hostTakes: { bn: 'হোস্ট নিলাম', en: "Host's got it" },

  rolesTitle: { bn: 'কোন সেটআপ?', en: 'Which setup?' },
  party: { bn: 'পার্টি', en: 'Party' },
  partyHint: { bn: 'মাফিয়া বেশি, সবার হাতে কোনো না কোনো পাওয়ার।', en: 'More Mafia, and everyone gets a power.' },
  balanced: { bn: 'ব্যালান্সড', en: 'Balanced' },
  balancedHint: { bn: 'হিসাব করা ভাগ, কিছু পাবলিক আছে।', en: 'Measured split, a few plain Townies.' },
  lopsided: { bn: 'এক দিকে পাল্লা ভারী। চাইলে রাখো।', en: 'This deck leans hard one way. Keep it if you like.' },
  notBuiltYet: { bn: 'এই কার্ডগুলা এখনো আসে নাই:', en: 'These cards are not in yet:' },
  countMismatch: { bn: 'কার্ড আর প্লেয়ারের সংখ্যা মিলে নাই।', en: "Cards and players don't match." },
  noMafia: { bn: 'অন্তত একজন মাফিয়া লাগবে।', en: 'Need at least one Mafia.' },
  noTown: { bn: 'অন্তত একজন পাড়ার লোক লাগবে।', en: 'Need at least one Town.' },
  setupBroken: { bn: 'এই সেটআপ চলবে না।', en: "This setup won't work." },

  rulesTitle: { bn: 'পাড়ার নিয়ম', en: 'House rules' },
  discussion: { bn: 'আলোচনার টাইমার', en: 'Discussion timer' },
  minutes: { bn: 'মিনিট', en: 'min' },
  less: { bn: 'কমাও', en: 'Less' },
  moreTime: { bn: 'বাড়াও', en: 'More' },
  pinTitle: { bn: 'হোস্টের পিন', en: 'Host PIN' },
  pinHint: { bn: '৪ সংখ্যা। শুধু হোস্ট জানবে।', en: 'Four digits. Only the host knows it.' },
  deal: { bn: 'কার্ড বাটো', en: 'Deal the cards' },

  unlockTitle: { bn: 'হোস্ট, পিন দাও', en: 'Host, enter the PIN' },
  unlock: { bn: 'খোলো', en: 'Unlock' },
  wrongPin: { bn: 'পিন মিলে নাই।', en: "That's not it." },
  nightSoon: { bn: 'রাতের স্ক্রিপ্ট আসতেছে। আপাতত হোস্ট মুখে চালাও।', en: 'Night script is on its way. Host it out loud for now.' },
} satisfies Record<string, LocalizedText>;

const BN_DIGITS = '০১২৩৪৫৬৭৮৯';

/** Numbers in the reader's digits. */
export function num(n: number, locale: Locale): string {
  const text = String(n);
  return locale === 'bn' ? text.replace(/\d/g, (d) => BN_DIGITS[Number(d)] ?? d) : text;
}

export function numberedName(index: number, locale: Locale): string {
  return locale === 'bn' ? `প্লেয়ার ${num(index + 1, locale)}` : `Player ${index + 1}`;
}

export function playerCountLabel(n: number, locale: Locale): string {
  return locale === 'bn' ? `${num(n, locale)} জন` : `${n} ${n === 1 ? 'player' : 'players'}`;
}
