import type { LocalizedText } from '@tamasha/core';

/**
 * Every word on home, from the Home - Alive mock (docs/design/mocks), Bangla
 * first. Lines tease the play, never looks or background.
 */
type L = LocalizedText;
const t = (bn: string, en: string): L => ({ bn, en });

export const homeText = {
  logo: t('তামাশা', 'Tamasha'),
  tag: t('TAMASHA', 'PARTY GAMES'),
  todaysGame: t('আজকের গেম', "Tonight's game"),
  ashtesiLine1: t('আসতেছি', 'On My'),
  ashtesiLine2: t('রাস্তায়', 'Way!'),
  ashtesiRoman: t('Ashtesi Rastay', 'The excuse game'),
  ashtesiTease: t('Excuse ready ache?', 'Got your excuse ready?'),
  play: t('Play', 'Play'),
  murubbiLine1: t('মুরুব্বি শুনে', 'Uncle'),
  murubbiLine2: t('ফেলবে', 'Heard That'),
  murubbiRoman: t('Murubbi Shune Felbe', 'Whisper or perish'),
  mafia: t('মাফিয়া', 'Mafia'),
  mafiaRoman: t('Mafia', 'Trust no one'),
  noPosters: t('এখানে পোস্টার লাগাবেন না', 'NO POSTERS'),
  byOrder: t('- আদেশক্রমে', '- by order'),
  admission: t('ভর্তি চলছে!', 'Admission on!'),
  sscBatch: t('SSC ব্যাচ', 'SSC batch'),
  boltuSir: t('বল্টু স্যার', 'Boltu Sir'),
  experience: t('২০ বছরের অভিজ্ঞতা', '20 yrs experience'),
  noGuarantee: t('A+ এর গ্যারান্টি নাই', 'A+ not guaranteed'),
  toLet: t('বাসা ভাড়া', 'TO-LET'),
  noBachelors: t('ব্যাচেলর নিষেধ', 'No bachelors'),
  rentTab: t('ভাড়া', 'RENT'),
  bappi: t('বাপ্পি', 'Bappi'),
  noBall: t('নো বল!', 'No ball!'),
  gullyCricket: t('গলি ক্রিকেট', 'Gully cricket'),
  rony: t('রনি', 'Rony'),
  out: t('আউট?', 'Out?'),
  windowRule: t('জানালা ভাঙলে আউট', 'Break a window = out'),
  nineties: t('৯০ এর গান', '90s hits'),
  shopName: t('তামাশা স্টোর', 'Tamasha Store'),
  shopOwner: t('প্রোঃ কাক মিয়া', 'Prop: Crow Mia'),
  comingSoon: t('নতুন গেম আসছে...', 'New game soon...'),
  noCredit1: t('বাকি চাহিয়া', 'No baki. Not even'),
  noCredit2: t('লজ্জা দিবেন না', 'for your dulabhai'),
  family: t('ফ্যামিলি', 'Family'),
  familyOn: t('চালু', 'on'),
  familyOff: t('বন্ধ', 'off'),
} as const;

/** Accessibility labels: spoken, so they follow the language too. */
export const a11y = {
  packs: t('গেম প্যাক', 'Game packs'),
  settings: t('সেটিংস', 'Settings'),
  language: t('ভাষা', 'Language'),
  bangla: t('বাংলা', 'Bangla'),
  english: t('ইংরেজি', 'English'),
  family: t('ফ্যামিলি ফ্রেন্ডলি', 'Family friendly'),
  nextSeason: t('পরের ঋতু দেখাও', 'Preview the next season'),
  crow: t('কাক', 'Crow'),
  kite: t('ঘুড়ি', 'Kite'),
  clothesline: t('কাপড় শুকানোর দড়ি', 'Clothesline'),
  cat: t('বিড়াল', 'Cat'),
  shelf: t('তাকের পুরনো জিনিস বদলাও', 'Change the old things on the shelf'),
  shop: t('আসছে নতুন গেম', 'Coming soon game'),
  lamp: t('কারেন্ট', 'Power'),
  play: (name: string): L => t(`${name} খেলো`, `Play ${name}`),
} as const;

export const seasonNames = [t('পৌষ', 'Winter'), t('বর্ষা', 'Monsoon'), t('বৈশাখ', 'New Year'), t('ঈদ', 'Eid')] as const;

/** Greeting by time of day: before 5, before 12, before 18, evening. */
export const greetings = [
  t('রাত জেগে আড্ডা? ঘুমাবা না?', 'Late night adda? No sleep?'),
  t('সকাল সকাল তামাশা?', 'Tamasha this early?'),
  t('নাস্তা কই? খালি গেম?', 'No snacks? Only games?'),
  t('আড্ডা জমুক। কে কে আছো?', "Let the adda begin. Who's in?"),
] as const;

/** What gets said when something is tapped. Each tap moves to the next line. */
export const tapLines = {
  crow: [
    t('কা! আমারে টিপো কেন?', 'Caw! Personal space, bro.'),
    t('তোমার excuse আমি শুনছি।', "I've heard better from a goat."),
    t('হারলে আমার দোষ দিবা না।', 'You lose like a pro.'),
  ],
  kite: [t('ভোকাট্টা!', 'Bhokatta! Kite cut!'), t('মাঞ্জা কে দিছে?', 'Is that manja or dental floss?')],
  cloth: [
    t('লুঙ্গি এখনো শুকায় নাই।', 'Lungi: still wet. Since Tuesday.'),
    t('বৃষ্টি আসলে তুমি তুলবা।', "If it rains, you're bringing it in."),
  ],
  cat: [t('ঘুমাইতেছি। যাও।', 'I pay no rent. I sleep.'), t('মাছ আনছো? না? তাইলে যাও।', 'No fish? No friendship.')],
  ras: [t('আসতেছি রাস্তায়? সত্যি?', 'On your way? Really?'), t('বাসা থেকে বের হইছো তো?', 'Have you even left home?')],
  mur: [t('আস্তে! মুরুব্বি জেগে আছে।', 'Shh! Uncle is awake.'), t('ফিসফিস করে খেলো।', 'Whisper mode, please.')],
  maf: [
    t('মাফিয়া? জমবে।', 'Mafia? This will be good.'),
    t('আবার মাফিয়া?', 'Mafia again?'),
    t('বন্ধুত্ব শেষ করার প্ল্যান?', 'Planning to end friendships?'),
  ],
} as const;

export type TapKey = keyof typeof tapLines;

/** First run only: the crow introduces itself and points at today's game. */
export const introLine = t('আমি কাক মিয়া। আজকের গেম নিচে, টিপ দাও।', "I'm Crow Mia. Tonight's game is below. Tap it.");

/** Coming back home from a game, the crow teases the game just played. */
export const backLines: Readonly<Record<string, LocalizedText>> = {
  ashtesi: t('excuse টা কাজে লাগলো?', 'So, did the excuse work?'),
  murubbi: t('মুরুব্বি কিছু শুনে নাই তো?', 'Did Uncle hear anything?'),
  mafia: t('বন্ধুত্ব এখনো টিকে আছে?', 'Friendships still alive?'),
};

export const shopLines = {
  idle: t('দোকান বন্ধ, গল্প চালু।', 'Shop shut. Gossip open 24/7.'),
  tapped: [t('দোকান এখনো খুলে নাই।', 'Shutter down. Bhai is napping.'), t('ধাক্কাধাক্কি করে লাভ নাই।', "Pushing won't help.")],
} as const;

export const eventLines = {
  powerCut: t('যাহ! কারেন্ট গেল।', "Ugh! Current's gone."),
  powerBack: t('ইয়েএএ! কারেন্ট আসছে!', "YESSS! Current's back!"),
  familyOff: t('ওহো, মুরুব্বি নাই তাহলে?', 'Oho, no uncles around?'),
  familyOn: t('ভদ্র মোড চালু। আপাতত।', 'Polite mode on. For now.'),
  shelfSwap: t('এইটা চিনো? বয়স ধরা পড়ে গেল।', 'You know this? Salam, Uncle.'),
} as const;
