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

  night: { bn: 'রাত', en: 'Night' },
  nobody: { bn: 'কেউ না', en: 'Nobody' },
  pickTwo: { bn: 'দুইজন বেছে নাও।', en: 'Pick two players.' },
  recordPick: { bn: 'লিখে রাখো', en: 'Record it' },
  fakeHint: { bn: 'এই কার্ড আর গেমে নাই। একটু থামো, যেন কেউ বুঝতে না পারে।', en: 'Nobody holds this card now. Pause a bit so nobody can tell.' },
  waitALittle: { bn: 'একটু অপেক্ষা…', en: 'Hold on…' },
  signalTown: { bn: '👍 বুড়ো আঙুল উপরে: পাড়া', en: '👍 Thumbs up: Town' },
  signalAntiTown: { bn: '👎 বুড়ো আঙুল নিচে: পাড়ার না', en: '👎 Thumbs down: Anti-Town' },
  signalSilently: { bn: 'চুপচাপ ইশারায় জানাও', en: 'Signal it silently' },
  visitors: { bn: 'যারা গেছিল:', en: 'Visitors:' },
  visited: { bn: 'যার কাছে গেছিল:', en: 'Went to:' },
  noOne: { bn: 'কেউ না', en: 'No one' },
  theirRole: { bn: 'আসল কার্ড:', en: 'Their card:' },
  toDawn: { bn: 'সকাল করো', en: 'Bring the morning' },
  sureDawn: { bn: 'সবাই চোখ বন্ধ? এবার সকাল।', en: 'Everyone still has eyes shut? Morning next.' },

  morning: { bn: 'সকালের খবর', en: 'Morning news' },
  died: { bn: 'রাতে মারা গেছে', en: "didn't make it through the night" },
  nobodyDied: { bn: 'গত রাতে কেউ মরে নাই!', en: 'Nobody died last night!' },
  quietNight: { bn: 'চুপচাপ রাত। কিছুই হয় নাই।', en: 'A quiet night. Nothing happened.' },
  wasCard: { bn: 'কার্ড ছিল:', en: 'Card was:' },
  nextHeadline: { bn: 'পরের খবর', en: 'Next headline' },
  toDay: { bn: 'আলোচনা শুরু', en: 'Start talking' },
  day: { bn: 'দিন', en: 'Day' },
  alive: { bn: 'যারা বেঁচে আছে', en: 'Still alive' },
  addMinute: { bn: '+১ মিনিট', en: '+1 min' },
  timeUp: { bn: 'সময় শেষ!', en: "Time's up!" },
  startVote: { bn: 'ভোট শুরু', en: 'Start the vote' },
  talkOnly: { bn: 'আজকে শুধু কথা, ভোট নাই।', en: 'Talk only today. No vote.' },
  endDay: { bn: 'রাত নামাও', en: 'Bring the night' },
  voteTitle: { bn: 'হাত তোলো! কে বের হবে?', en: 'Hands up! Who goes?' },
  votesNeeded: { bn: 'বের করতে লাগবে', en: 'Votes needed' },
  mostVotes: { bn: 'যার ভোট সবচেয়ে বেশি সে বের হবে।', en: 'Most votes leaves.' },
  countsAs: { bn: 'এর ভোট গুনবে', en: 'counts as' },
  mayorReveals: { bn: 'চেয়ারম্যান সামনে আসলো', en: 'Mayor reveals' },
  confirmOut: { bn: 'নিশ্চিত, বের করো', en: 'Confirm, out they go' },
  proxyAsk: { bn: 'বলির পাঁঠা কি সামনে আসবে? এখনই, কার্ড দেখানোর আগে।', en: 'Does the Proxy step in? Now, before the card is shown.' },
  proxySteps: { bn: 'বলির পাঁঠা সামনে আসলো', en: 'Proxy steps in' },
  noProxy: { bn: 'কেউ আসলো না', en: 'Nobody steps in' },
  isOut: { bn: 'বের হয়ে গেল', en: 'is out' },
  nobodyOut: { bn: 'আজকে কেউ বের হলো না।', en: 'Nobody leaves today.' },
  lastWords: { bn: 'শেষ কথা', en: 'Last words' },
  winTitle: { bn: 'গেম শেষ!', en: 'Game over!' },
  winTown: { bn: 'পাড়া জিতছে!', en: 'Town wins!' },
  winMafia: { bn: 'মাফিয়া জিতছে!', en: 'Mafia wins!' },
  winThird: { bn: 'বহিরাগত জিতছে!', en: 'Third Party wins!' },
  winDraw: { bn: 'ড্র! কেউ বাঁচে নাই।', en: 'Draw! Nobody left standing.' },
  winners: { bn: 'যারা জিতছে', en: 'Winners' },
  allCards: { bn: 'সবার কার্ড', en: 'Every card' },
  sameAgain: { bn: 'একই প্লেয়ার, আবার বাটো', en: 'Same players, deal again' },
  backToPlayers: { bn: 'প্লেয়ারে ফিরে যাও', en: 'Back to players' },
  undo: { bn: 'আগের ধাপে', en: 'Undo' },
  hostPlayers: { bn: 'প্লেয়ার লিস্ট', en: 'Players' },
  hostOnly: { bn: 'শুধু হোস্ট দেখবে', en: 'Host eyes only' },
  eliminate: { bn: 'গেম থেকে বের করো', en: 'Eliminate' },
  revive: { bn: 'আবার জীবিত করো', en: 'Revive' },
  sureEliminate: { bn: 'নিশ্চিত? পরে আগের ধাপে ফেরা যাবে।', en: 'Sure? You can undo it.' },
  dead: { bn: 'মৃত', en: 'Dead' },
  close: { bn: 'বন্ধ করো', en: 'Close' },
  howToPlay: { bn: 'কিভাবে খেলবা', en: 'How to play' },
  roleHelp: { bn: 'কার্ডগুলা কী করে', en: 'What each card does' },
  roleHelpHint: { bn: 'এই গেমের সব কার্ড।', en: 'Every card in this game.' },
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
