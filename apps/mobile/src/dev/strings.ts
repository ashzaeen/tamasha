import type { LocalizedText } from '@tamasha/core';

type L = LocalizedText;
const t = (bn: string, en: string): L => ({ bn, en });

/** Every word on the dev-only room page (DECISIONS #39), Bangla first. Developers only; never in a production build. */
export const devRoomText = {
  title: t('টেস্ট রুম', 'Test room'),
  help: t(
    'হোস্ট ফোন, প্লেয়ারদের ফোন আর টিভি এক পাতায়। সব এই ব্রাউজারের ভেতরেই চলে, নেটে কিছু যায় না।',
    'Host phone, player phones and the TV on one page. It all runs inside this browser; nothing goes online.',
  ),
  host: t('হোস্ট ফোন', 'Host phone'),
  phone: t('ফোন', 'Phone'),
  tv: t('টিভি', 'TV'),
  addPhone: t('+ ফোন', '+ Phone'),
  addTv: t('+ টিভি', '+ TV'),
  removeTv: t('টিভি সরাও', 'Remove TV'),
  reset: t('আবার শুরু', 'Start over'),
  home: t('হোম', 'Home'),
  noRoom: t('হোস্ট ফোনে রুম খুললে এখানে জয়েন করা যাবে।', 'Open a room on the host phone, then join here.'),
  nameLabel: t('নাম', 'Name'),
  join: t('জয়েন', 'Join'),
  remove: t('সরাও', 'Remove'),
  dropSignal: t('নেট কাটো', 'Drop signal'),
  restoreSignal: t('নেট ফেরাও', 'Restore signal'),
  waiting: t('হোস্টের অপেক্ষায়…', 'Waiting for the host…'),
  statusLabel: t('অবস্থা', 'Status'),
  rosterLabel: t('প্লেয়ার', 'Players'),
  tvWaiting: t('গেম শুরু হলে টিভিতে দেখা যাবে।', 'The TV shows the game once it starts.'),
  noRemote: t('এই গেমের ব্রাউজার স্ক্রিন এখনো নেই।', 'This game has no browser screen yet.'),
  gameLabel: t('গেম', 'Game'),
} satisfies Record<string, L>;

/** Default names for phones on the page, so a tester can join with one tap. */
export const devNames = {
  bn: ['রুমি', 'তুলি', 'সাকিব', 'নাদিয়া', 'ফাহিম', 'মিতু', 'রাফি', 'জুই', 'তানভীর', 'পপি', 'আরিফ', 'শিলা'],
  en: ['Rumi', 'Tuli', 'Sakib', 'Nadia', 'Fahim', 'Mitu', 'Rafi', 'Jui', 'Tanvir', 'Popy', 'Arif', 'Shila'],
} as const;
