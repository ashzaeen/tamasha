import type { DenyReason, LocalizedText } from '@tamasha/core';

const s = (bn: string, en: string): LocalizedText => ({ bn, en });

/** Join page copy. In Bangla a game is গেম, never খেলা. */
export const joinText = {
  title: s('গেমে ঢোকো', 'Join the game'),
  roomCode: s('রুম কোড', 'Room code'),
  nameLabel: s('তোমার নাম', 'Your name'),
  namePlaceholder: s('নাম লেখো', 'Type your name'),
  avatarLabel: s('একটা ছবি বেছে নাও', 'Pick your picture'),
  avatarPick: s('ছবি', 'picture'),
  join: s('ঢুকে পড়ো', 'Let me in'),
  badCode: s('এই কোডটা ঠিক না। ৪ অক্ষরের কোড দেখো।', "That code doesn't look right. It has 4 characters."),
  connecting: s('ঢোকার চেষ্টা চলছে…', 'Getting you in…'),
  waitApproval: s('হোস্টের অনুমতির অপেক্ষা…', 'Waiting for the host to let you in…'),
  waitRejoin: s('এই নামে আগেই কেউ আছে। হোস্ট হ্যাঁ বললে তুমি ঢুকবে।', 'That name is already in. The host has to say yes.'),
  lobby: s('তুমি ঢুকে গেছ। গেম শুরুর অপেক্ষা…', "You're in. Waiting for the game to start…"),
  inGame: s('তোমার স্ক্রিন', 'Your screen'),
  over: s('গেম শেষ', 'Game over'),
  offline: s('নেট চলে গেছে। ফিরলেই আবার জুড়ে যাবে।', 'Connection lost. You will rejoin by yourself.'),
  hostAway: s('হোস্ট এখন অনলাইনে নেই। একটু অপেক্ষা করো।', 'The host is away for a moment. Hang on.'),
  revoked: s('তোমার জায়গায় অন্য ফোন ঢুকেছে, বা হোস্ট তোমাকে সরিয়েছে।', 'Another phone took your seat, or the host removed you.'),
  players: s('যারা আছে', "Who's here"),
  noServer: s('এই অ্যাপে সার্ভারের কী দেওয়া নেই, তাই অন্য ফোন ঢুকতে পারবে না।', 'No server keys are set, so other phones cannot join yet.'),
  tvTitle: s('টিভি স্ক্রিন', 'TV screen'),
  tvWaiting: s('হোস্টের অপেক্ষা…', 'Waiting for the host…'),
} as const;

export const denyText: Record<DenyReason, LocalizedText> = {
  full: s('ঘর ভরে গেছে।', 'The room is full.'),
  started: s('গেম শুরু হয়ে গেছে। পরের বার আগে এসো।', 'The game has already started. Come earlier next time.'),
  'bad-name': s('এই নামটা চলবে না। অন্য নাম দাও।', "That name won't work. Try another."),
  declined: s('হোস্ট এবার ঢুকতে দিলো না।', 'The host said no this time.'),
};
