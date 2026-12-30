import type { Locale, LocalizedText } from '@tamasha/core';

/**
 * Every word on the home screen, in both languages (from the home mock and the
 * design system's two-language table). Character lines live in `lines` below.
 * Bangla copy calls a game গেম, never খেলা.
 */
const bi = (bn: string, en: string): LocalizedText => ({ bn, en });

export const words = {
  logo: bi('তামাশা', 'Tamasha'),
  logoChip: bi('TAMASHA', 'PARTY GAMES'),
  todayBadge: bi('আজকের গেম', "Tonight's game"),
  play: bi('Play', 'Play'),
  packs: bi('গেম প্যাক', 'Game packs'),
  settings: bi('সেটিংস', 'Settings'),
  language: bi('ভাষা', 'Language'),
  bangla: bi('বাংলা', 'Bangla'),
  english: bi('ইংরেজি', 'English'),
  playGame: bi('খেলো:', 'Play'),
  players: bi('জন', 'players'),
  // Drawn inside the art (packages/ui scene, ArtWords).
  noPosters: bi('এখানে পোস্টার লাগাবেন না', 'NO POSTERS'),
  byOrder: bi('- আদেশক্রমে', '- by order'),
  admission: bi('ভর্তি চলছে!', 'Admission on!'),
  sscBatch: bi('SSC ব্যাচ', 'SSC batch'),
  boltuSir: bi('বল্টু স্যার', 'Boltu Sir'),
  experience: bi('২০ বছরের অভিজ্ঞতা', '20 yrs experience'),
  noGuarantee: bi('A+ এর গ্যারান্টি নাই', 'A+ not guaranteed'),
  toLet: bi('বাসা ভাড়া', 'TO-LET'),
  noBachelors: bi('ব্যাচেলর নিষেধ', 'No bachelors'),
  rent: bi('ভাড়া', 'RENT'),
  bappi: bi('বাপ্পি', 'Bappi'),
  noBall: bi('নো বল!', 'No ball!'),
  gullyCricket: bi('গলি ক্রিকেট', 'Gully cricket'),
  rony: bi('রনি', 'Rony'),
  out: bi('আউট?', 'Out?'),
  windowOut: bi('জানালা ভাঙলে আউট', 'Break a window = out'),
  nineties: bi('৯০ এর গান', '90s hits'),
  storeName: bi('তামাশা স্টোর', 'Tamasha Store'),
  storeProp: bi('প্রোঃ কাক মিয়া', 'Prop: Crow Mia'),
  newGameSoon: bi('নতুন গেম আসছে...', 'New game soon...'),
  baki1: bi('বাকি চাহিয়া', 'No baki. Not even'),
  baki2: bi('লজ্জা দিবেন না', 'for your dulabhai'),
} as const satisfies Record<string, LocalizedText>;

export type WordKey = keyof typeof words;

/** Per-game card copy on home. A game not listed here falls back to its meta. */
export const cardCopy: Readonly<Record<string, { tagline?: LocalizedText; lines: readonly LocalizedText[] }>> = {
  ashtesi: {
    tagline: bi('Excuse ready ache?', 'Got your excuse ready?'),
    lines: [bi('আসতেছি রাস্তায়? সত্যি?', 'On your way? Really?'), bi('বাসা থেকে বের হইছো তো?', 'Have you even left home?')],
  },
  murubbi: {
    lines: [bi('আস্তে! মুরুব্বি জেগে আছে।', 'Shh! Uncle is awake.'), bi('ফিসফিস করে খেলো।', 'Whisper mode, please.')],
  },
  mafia: {
    lines: [bi('মাফিয়া? জমবে।', 'Mafia? This will be good.'), bi('আবার মাফিয়া?', 'Mafia again?'), bi('বন্ধুত্ব শেষ করার প্ল্যান?', 'Planning to end friendships?')],
  },
};

/** What the crow, the cat and the rest of the scene say. Each list cycles on tap. */
export const lines = {
  hello: {
    late: bi('রাত জেগে আড্ডা? ঘুমাবা না?', 'Late night adda? No sleep?'),
    morning: bi('সকাল সকাল তামাশা?', 'Tamasha this early?'),
    afternoon: bi('নাস্তা কই? খালি গেম?', 'No snacks? Only games?'),
    evening: bi('আড্ডা জমুক। কে কে আছো?', "Let the adda begin. Who's in?"),
  },
  crow: [bi('কা! আমারে টিপো কেন?', 'Caw! Personal space, bro.'), bi('তোমার excuse আমি শুনছি।', "I've heard better from a goat."), bi('হারলে আমার দোষ দিবা না।', 'You lose like a pro.')],
  kite: [bi('ভোকাট্টা!', 'Bhokatta! Kite cut!'), bi('মাঞ্জা কে দিছে?', 'Is that manja or dental floss?')],
  cloth: [bi('লুঙ্গি এখনো শুকায় নাই।', 'Lungi: still wet. Since Tuesday.'), bi('বৃষ্টি আসলে তুমি তুলবা।', "If it rains, you're bringing it in.")],
  cat: [bi('ঘুমাইতেছি। যাও।', 'I pay no rent. I sleep.'), bi('মাছ আনছো? না? তাইলে যাও।', 'No fish? No friendship.')],
  shopIdle: bi('দোকান বন্ধ, গল্প চালু।', 'Shop shut. Gossip open 24/7.'),
  shop: [bi('দোকান এখনো খুলে নাই।', 'Shutter down. Bhai is napping.'), bi('ধাক্কাধাক্কি করে লাভ নাই।', "Pushing won't help.")],
  shelf: bi('এইটা চিনো? বয়স ধরা পড়ে গেল।', 'You know this? Salam, Uncle.'),
  currentGone: bi('যাহ! কারেন্ট গেল।', "Ugh! Current's gone."),
  currentBack: bi('ইয়েএএ! কারেন্ট আসছে!', "YESSS! Current's back!"),
  familyOff: bi('ওহো, মুরুব্বি নাই তাহলে?', 'Oho, no uncles around?'),
  familyOn: bi('ভদ্র মোড চালু। আপাতত।', 'Polite mode on. For now.'),
} as const;

/** The words drawn inside the scene art, in one language. */
export function artWords(locale: Locale) {
  const pick = <K extends WordKey>(k: K) => words[k][locale];
  return {
    en: locale === 'en',
    noPosters: pick('noPosters'),
    byOrder: pick('byOrder'),
    admission: pick('admission'),
    sscBatch: pick('sscBatch'),
    boltuSir: pick('boltuSir'),
    experience: pick('experience'),
    noGuarantee: pick('noGuarantee'),
    toLet: pick('toLet'),
    noBachelors: pick('noBachelors'),
    rent: pick('rent'),
    bappi: pick('bappi'),
    noBall: pick('noBall'),
    gullyCricket: pick('gullyCricket'),
    rony: pick('rony'),
    out: pick('out'),
    windowOut: pick('windowOut'),
    nineties: pick('nineties'),
    storeName: pick('storeName'),
    storeProp: pick('storeProp'),
    newGameSoon: pick('newGameSoon'),
    baki1: pick('baki1'),
    baki2: pick('baki2'),
  };
}
