import type { Locale, LocalizedText } from '@tamasha/core';
import type { AvatarId } from '@tamasha/ui';
import type { PresetId } from './engine';

/**
 * Every string the Murubbi Shune Felbe screens show, in Bangla and English.
 * Voice: a cheeky best friend. In Bangla a game is গেম, never খেলা.
 * Card text, dares and Rishta questions come from the deck, never from here.
 */
type L = LocalizedText;
type Fn<A extends unknown[]> = (...args: A) => L;

const BN_DIGITS = '০১২৩৪৫৬৭৮৯';

/** Numbers in the reader's script. */
export function num(n: number, locale: Locale): string {
  const s = String(n);
  return locale === 'bn' ? s.replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)] as string) : s;
}

/** A signed score change: +1, -1. */
export function signed(n: number, locale: Locale): string {
  return `${n > 0 ? '+' : n < 0 ? '−' : ''}${num(Math.abs(n), locale)}`;
}

export const copy = {
  // Setup
  /** The game is only ever called this, in both languages. */
  gameName: { bn: 'মুরুব্বি শুনে ফেলবে', en: 'Uncle Heard That' },
  back: { bn: 'ফিরে যাও', en: 'Back' },
  setupTitle: { bn: 'আসর সাজাও', en: 'Set the table' },
  modeLabel: { bn: 'ফোন কয়টা?', en: 'How many phones?' },
  modeOne: { bn: 'এক ফোন, হাতে হাতে', en: 'One phone, passed around' },
  modeOwn: { bn: 'সবার ফোনে', en: "Everyone's phones" },
  modeOwnSoon: { bn: 'সবার ফোনে: শীঘ্রই আসছে', en: "Everyone's phones: coming soon" },
  deckLabel: { bn: 'কার্ড কোন ভাষায়?', en: 'Which deck?' },
  deckHint: { bn: 'প্রতি গেমের আগে বেছে নিতে হয়।', en: 'Pick one before every game.' },
  deckBn: { bn: 'বাংলা ডেক', en: 'Bangla deck' },
  deckEn: { bn: 'ইংরেজি ডেক', en: 'English deck' },
  presetLabel: { bn: 'কেমন গেম?', en: 'What kind of game?' },
  moreSettings: { bn: 'সব সেটিংস', en: 'All settings' },
  settingsNextRound: { bn: 'সেটিংস (পরের রাউন্ড থেকে)', en: 'Settings (from next round)' },
  customCards: { bn: 'নিজেদের কার্ড', en: 'Your own cards' },
  customCount: ((p: number, a: number) => ({ bn: `${num(p, 'bn')} প্রম্পট, ${num(a, 'bn')} উত্তর`, en: `${p} prompts, ${a} answers` })) as Fn<[number, number]>,
  customHint: { bn: 'প্রম্পটে ___ দিয়ে ফাঁকা রাখো। না দিলে শেষে বসিয়ে দেব।', en: 'Mark the blank with ___ in a prompt. Forget it and we add one at the end.' },
  customPromptsHead: { bn: 'প্রম্পট', en: 'Prompts' },
  customAnswersHead: { bn: 'উত্তর', en: 'Answers' },
  customPromptPlaceholder: { bn: 'খালাম্মা জিজ্ঞেস করলেন ___ কবে?', en: 'Khalamma asked when ___ is happening.' },
  customAnswerPlaceholder: { bn: 'একটা মজার উত্তর', en: 'A funny answer' },
  add: { bn: 'যোগ করো', en: 'Add' },
  removeCard: ((text: string) => ({ bn: `বাদ: ${text}`, en: `Remove: ${text}` })) as Fn<[string]>,
  customLocal: { bn: 'এই কার্ডগুলো এখন শুধু এই ফোনে থাকে।', en: 'These cards stay on this phone for now.' },
  playersLabel: { bn: 'কে কে আছে?', en: "Who's playing?" },
  playersHint: { bn: 'প্রথম মুরুব্বি লটারিতে, তারপর এই ক্রমে ঘুরবে।', en: 'The first Murubbi is drawn at random, then the role goes round in this order.' },
  namePlaceholder: ((n: number) => ({ bn: `খেলোয়াড় ${num(n, 'bn')}`, en: `Player ${n}` })) as Fn<[number]>,
  nameLabel: ((n: number) => ({ bn: `খেলোয়াড় ${num(n, 'bn')} এর নাম`, en: `Player ${n} name` })) as Fn<[number]>,
  addPlayer: { bn: 'আরেকজন', en: 'Add one' },
  removePlayer: ((name: string) => ({ bn: `${name} বাদ`, en: `Remove ${name}` })) as Fn<[string]>,
  avatarHint: { bn: 'গোল বোতামে চাপলে অবতার বদলায়। না চাইলে থাক।', en: 'Tap the circle to pick an avatar. Optional.' },
  avatarKey: ((who: string, avatar: L | null) =>
    avatar
      ? { bn: `${who}: ${avatar.bn}। বদলাতে চাপো`, en: `${who}: ${avatar.en}. Tap to change` }
      : { bn: `${who}: অবতার নেই। বাছতে চাপো`, en: `${who}: no avatar. Tap to pick one` }) as Fn<[string, L | null]>,
  soundsHead: { bn: 'সাউন্ড বোর্ড', en: 'Sound board' },
  sounds: {
    cough: { bn: 'কাশি', en: 'Cough' },
    drumroll: { bn: 'ঢোল', en: 'Drum roll' },
    sting: { bn: 'নাটক', en: 'Drama' },
    clap: { bn: 'হাততালি', en: 'Clap' },
    laugh: { bn: 'হাসি', en: 'Laugh' },
    gasp: { bn: 'হায় হায়', en: 'Gasp' },
    boo: { bn: 'দুয়ো', en: 'Boo' },
    crow: { bn: 'কাক', en: 'Crow' },
  },
  selfiesKey: { bn: 'সেলফি তোলো', en: 'Add selfies' },
  selfiesHead: { bn: 'সেলফি', en: 'Selfies' },
  selfiesNote: { bn: 'সেলফি শুধু এই ফোনেই থাকে, কোথাও যায় না। গেম থেকে বের হলেই মুছে যায়।', en: 'Selfies stay on this phone and go nowhere. They are deleted when you leave the game.' },
  selfiesNeedNames: { bn: 'আগে নামগুলো লেখো।', en: 'Type the names first.' },
  takeSelfie: { bn: 'তোলো', en: 'Take one' },
  choosePhoto: { bn: 'ছবি থেকে', en: 'From photos' },
  removeSelfie: { bn: 'মুছে দাও', en: 'Remove' },
  selfieOf: ((name: string) => ({ bn: `${name} এর সেলফি`, en: `${name}'s selfie` })) as Fn<[string]>,
  selfieDenied: { bn: 'ক্যামেরার অনুমতি পাইনি। ফোনের সেটিংসে দিতে পারো।', en: 'No camera permission. You can allow it in the phone settings.' },
  selfieFailed: { bn: 'ছবিটা নেওয়া গেল না। আবার চেষ্টা করো।', en: 'That photo did not work. Try again.' },
  avatars: {
    cha: { bn: 'চায়ের কাপ', en: 'Cup of cha' },
    mango: { bn: 'আম', en: 'Mango' },
    ilish: { bn: 'ইলিশ', en: 'Hilsa' },
    ghuri: { bn: 'ঘুড়ি', en: 'Kite' },
    chhata: { bn: 'ছাতা', en: 'Umbrella' },
    hariken: { bn: 'হারিকেন', en: 'Lantern' },
    paan: { bn: 'পান', en: 'Paan' },
    chand: { bn: 'চাঁদ', en: 'Moon' },
    ball: { bn: 'ক্রিকেট বল', en: 'Cricket ball' },
    shapla: { bn: 'শাপলা', en: 'Water lily' },
    tiffin: { bn: 'টিফিন বাটি', en: 'Tiffin carrier' },
    tara: { bn: 'তারা', en: 'Star' },
  } satisfies Record<AvatarId, L>,
  start: { bn: 'শুরু করো', en: 'Start' },
  problem: {
    language: { bn: 'আগে ডেকের ভাষা বাছো।', en: 'Pick a deck first.' },
    few: { bn: 'কমপক্ষে ৩ জন লাগবে। একা একা হাসবা নাকি?', en: 'Need at least 3. Laughing alone is a different hobby.' },
    many: { bn: '১০ জনের বেশি না।', en: 'Ten players at most.' },
    duplicate: { bn: 'দুইজনের এক নাম? একটু বদলাও।', en: 'Two people, one name? Tweak one.' },
    name: { bn: 'তোমার নামটা লেখো।', en: 'Type your name.' },
  } satisfies Record<string, L>,
  presets: {
    classic: { bn: 'ক্লাসিক', en: 'Classic' },
    'pura-pagol': { bn: 'পুরা পাগল', en: 'Pura Pagol' },
    'quick-adda': { bn: 'কুইক আড্ডা', en: 'Quick Adda' },
    'dawat-safe': { bn: 'দাওয়াত সেইফ', en: 'Dawat Safe' },
  } satisfies Record<PresetId, L>,

  // Tutorial (spec, "Tutorial": three skippable cards cover the base rules)
  howToPlay: { bn: 'কীভাবে খেলে?', en: 'How to play' },
  tutorial: [
    {
      title: { bn: 'ফাঁকা ভরাও', en: 'Fill the blank' },
      body: {
        bn: 'একটা প্রম্পট আসে। মুরুব্বি ছাড়া সবাই হাতের সবচেয়ে মজার কার্ডটা দেয়, নয়তো নিজে লেখে। মুরুব্বি তখন অন্যদিকে তাকায়।',
        en: 'A prompt appears. Everyone but the Murubbi plays their funniest card, or writes their own. The Murubbi looks away.',
      },
    },
    {
      title: { bn: 'মুরুব্বির রায়', en: "The Murubbi's verdict" },
      body: {
        bn: 'নাম ছাড়া উত্তরগুলো এলোমেলো আসে। মুরুব্বি জোরে পড়ে, একটা বাছে। যে লিখেছে সে ১ পয়েন্ট পায়, আর মুরুব্বির পালা ঘোরে।',
        en: 'Answers come shuffled, no names. The Murubbi reads them out and picks one. Its writer scores 1, and the Murubbi role moves on.',
      },
    },
    {
      title: { bn: 'নালিশ আর ঘুষ', en: 'Nalish and Ghush' },
      body: {
        bn: 'আগে ৫ পয়েন্ট পেলে জিত। নালিশ: কে লিখেছে আন্দাজ করো, ঠিক হলে পয়েন্ট চুরি। ঘুষ: ১ পয়েন্ট দিয়ে উত্তরে টাকার ট্যাগ লাগাও, জিতলে ২।',
        en: 'First to 5 wins. Nalish: guess who wrote the winner and steal the point. Ghush: pay 1 to tag your answer with cash; a win scores 2.',
      },
    },
  ] satisfies { title: L; body: L }[],
  tutorialStep: ((n: number, of: number) => ({ bn: `${num(n, 'bn')}/${num(of, 'bn')}`, en: `${n}/${of}` })) as Fn<[number, number]>,
  next: { bn: 'পরের', en: 'Next' },
  skip: { bn: 'বাদ দাও', en: 'Skip' },
  letsGo: { bn: 'চলো শুরু করি', en: "Let's go" },
  lastGroups: { bn: 'আগের দল', en: 'Last groups' },
  savedSetups: { bn: 'সেভ করা সেটআপ', en: 'Saved setups' },
  saveSetup: { bn: 'এই সেটআপ সেভ করো', en: 'Save this setup' },
  setupName: { bn: 'সেটআপের নাম', en: 'Setup name' },
  setupNamePlaceholder: { bn: 'যেমন: ঈদের আড্ডা', en: 'e.g. Eid adda' },
  forget: ((name: string) => ({ bn: `${name} মুছে ফেলো`, en: `Delete ${name}` })) as Fn<[string]>,

  // Round
  round: ((n: number) => ({ bn: `রাউন্ড ${num(n, 'bn')}`, en: `Round ${n}` })) as Fn<[number]>,
  suddenRound: { bn: 'সাডেন ডেথ', en: 'Sudden death' },
  murubbiIs: ((name: string) => ({ bn: `মুরুব্বি: ${name}`, en: `Murubbi: ${name}` })) as Fn<[string]>,
  readAloud: ((name: string) => ({ bn: `${name}, জোরে পড়ো।`, en: `${name}, read it out loud.` })) as Fn<[string]>,
  lookAway: ((name: string) => ({ bn: `${name}, অন্যদিকে তাকাও। উঁকি দিলে ধরা।`, en: `${name}, look away. No peeking, we can see you.` })) as Fn<[string]>,
  twoBlanks: { bn: 'দুইটা কার্ড লাগবে, ক্রম মেনে।', en: 'Two cards, in order.' },
  holdToSee: ((name: string) => ({ bn: `${name}: চেপে ধরো`, en: `${name}: hold to see` })) as Fn<[string]>,
  holdHint: { bn: 'ধরে থাকো, কার্ড দেখো। ছাড়লেই লুকাবে।', en: 'Keep holding to see your cards. Let go and they hide.' },
  heldLabel: { bn: 'ছাড়লেই লুকাবে', en: 'Let go to hide' },
  passTo: ((name: string) => ({ bn: `ফোনটা ${name} কে দাও`, en: `Pass the phone to ${name}` })) as Fn<[string]>,
  pickedCount: ((n: number, of: number) => ({ bn: `${num(n, 'bn')}/${num(of, 'bn')} বাছা হলো`, en: `${n}/${of} picked` })) as Fn<[number, number]>,
  playIt: { bn: 'এইটাই দিলাম', en: 'Play it' },
  playThem: { bn: 'এই দুইটাই', en: 'Play these' },
  hidden: { bn: 'লুকানো', en: 'Hidden' },
  clear: { bn: 'আবার বাছি', en: 'Pick again' },
  blankCard: { bn: 'নিজে লিখি', en: 'Write my own' },
  blankLeft: ((n: number | null) =>
    n === null
      ? { bn: 'যত খুশি', en: 'As many as you like' }
      : { bn: `আর ${num(n, 'bn')} বার`, en: `${n} left` }) as Fn<[number | null]>,
  blankNone: { bn: 'নিজে লেখার কোটা শেষ', en: 'No write-your-owns left' },
  blankTitle: { bn: 'নিজের উত্তর', en: 'Your own answer' },
  blankBonus: { bn: '৩০ সেকেন্ড বোনাস। মাথা খাটাও।', en: '+30 seconds. Make it count.' },
  blankPlaceholder: { bn: 'যা মনে আসে…', en: 'Whatever comes to mind…' },
  blankUse: { bn: 'এইটা দিলাম', en: 'Use this' },
  ghush: { bn: 'ঘুষ দাও (১ পয়েন্ট)', en: 'Pay Ghush (1 point)' },
  ghushPaid: { bn: 'ঘুষ দেওয়া হয়েছে। চুপ থাকো।', en: 'Bribe paid. Act natural.' },
  ghushHint: { bn: 'মুরুব্বি টাকার ট্যাগ দেখবে, কে দিল দেখবে না। জিতলে ২।', en: "The Murubbi sees a money tag, not who paid. Wins score 2." },
  swap: { bn: 'কার্ড বদলাও', en: 'Swap cards' },
  swapTitle: { bn: 'কোনগুলো বদলাবে? (৩টা পর্যন্ত)', en: 'Swap which? (up to 3)' },
  swapDo: ((n: number) => ({ bn: `${num(n, 'bn')}টা বদলাও`, en: `Swap ${n}` })) as Fn<[number]>,
  swapOnce: { bn: 'পুরো গেমে একবারই।', en: 'Once a game.' },
  cancel: { bn: 'থাক', en: 'Never mind' },
  done: { bn: 'হয়ে গেছে', en: 'Done' },
  timeLeft: ((s: number) => ({ bn: `${num(s, 'bn')} সেকেন্ড বাকি`, en: `${s} seconds left` })) as Fn<[number]>,
  noTimer: { bn: 'টাইমার বন্ধ', en: 'No timer' },
  missed: ((names: string) => ({ bn: `সময় শেষ: ${names}`, en: `Out of time: ${names}` })) as Fn<[string]>,
  shamedLine: ((names: string) => ({ bn: `${names} ঘুমিয়ে গেছিল। সবাই মিলে লজ্জা দাও।`, en: `${names} fell asleep. Everyone, shame them.` })) as Fn<[string]>,

  // Reveal and pick
  handBack: ((name: string) => ({ bn: `ফোনটা মুরুব্বি ${name} কে দাও`, en: `Give the phone to Murubbi ${name}` })) as Fn<[string]>,
  /** Own phones: nobody hands a phone over; the Murubbi reads from their own. */
  allInYou: { bn: 'সব উত্তর এসেছে। এবার একটা একটা করে তুমি পড়ো।', en: 'All in. You read them out, one by one.' },
  allInWait: ((name: string) => ({ bn: `সব উত্তর এসেছে। ${name} এবার একটা একটা করে পড়বে।`, en: `All in. ${name} reads them out, one by one.` })) as Fn<[string]>,
  answersIn: ((n: number) => ({ bn: `${num(n, 'bn')}টা উত্তর এসেছে। নাম নাই, শুধু কাণ্ড।`, en: `${n} answers in. No names, just chaos.` })) as Fn<[number]>,
  showNext: { bn: 'পরেরটা দেখাও', en: 'Show the next one' },
  showFirst: { bn: 'প্রথমটা দেখাও', en: 'Show the first one' },
  answerOf: ((n: number, of: number) => ({ bn: `উত্তর ${num(n, 'bn')}/${num(of, 'bn')}`, en: `Answer ${n} of ${of}` })) as Fn<[number, number]>,
  pickTitle: { bn: 'মুরুব্বি, কোনটা সেরা?', en: 'Murubbi, which one wins?' },
  pickConfirm: { bn: 'এইটাই জিতল', en: 'This one wins' },
  bribeTag: { bn: 'ঘুষ', en: 'Bribe' },
  heckles: [
    { bn: 'মুরুব্বি, চা ঠান্ডা হয়ে যাচ্ছে।', en: 'Murubbi, the cha is getting cold.' },
    { bn: 'এত ভাবলে তো বিয়ের তারিখও পার হয়ে যাবে।', en: 'At this rate the wedding date will pass.' },
    { bn: 'একটা বাছেন, সবাই অপেক্ষায়।', en: 'Pick one, the whole room is waiting.' },
  ] satisfies L[],
  // Spec, "Screen flow (own phones)", Waiting: reactions a waiting player throws. Index = engine heckle id.
  reactions: [
    { bn: 'জলদি!', en: 'Hurry up!' },
    { bn: 'হায় হায়!', en: 'Hai hai!' },
    { bn: 'এইটা আমার!', en: "That one's mine!" },
    { bn: 'ঘুমায় গেলা?', en: 'Fell asleep?' },
    { bn: 'চা আনো কেউ', en: 'Someone bring cha' },
    { bn: 'উফ, মাথা খারাপ', en: 'Ufff, unreal' },
  ] satisfies L[],
  reactHead: { bn: 'খোঁচা দাও', en: 'Heckle' },
  reactSaid: ((name: string, line: string) => ({ bn: `${name}: ${line}`, en: `${name}: ${line}` })) as Fn<[string, string]>,

  // Group vote
  groupGather: { bn: 'সবাই কাছে আসো। একসাথে পড়ো।', en: 'Everyone gather round. Read them together.' },
  groupRead: { bn: 'জোরে পড়ো, সবাই শুনুক।', en: 'Read it out loud for the room.' },
  voteCount: { bn: 'এক, দুই, তিন… সবাই একটাতে আঙুল তোলো!', en: 'One, two, three… everyone point at one!' },
  voteFor: ((name: string) => ({ bn: `${name} কোনটায় আঙুল তুলল?`, en: `Where did ${name} point?` })) as Fn<[string]>,
  voteDone: ((n: number, of: number) => ({ bn: `${num(n, 'bn')}/${num(of, 'bn')} ভোট`, en: `${n}/${of} votes` })) as Fn<[number, number]>,
  voteClose: { bn: 'ভোট শেষ', en: 'Close voting' },
  voteSkip: { bn: 'ও ভোট দেয়নি', en: "They didn't vote" },
  votesTag: ((n: number) => ({ bn: `${num(n, 'bn')} ভোট`, en: n === 1 ? '1 vote' : `${n} votes` })) as Fn<[number]>,
  /** Group vote: nobody is the Murubbi, so nobody looks away. */
  groupPlay: { bn: 'এই গেমে মুরুব্বি নাই। সবচেয়ে মজারটা দাও, পরে সবাই ভোট দেবে।', en: 'No Murubbi this game. Play your funniest; everyone votes after.' },
  groupJudge: { bn: 'সবাই বিচারক', en: 'Everyone judges' },

  // Twists
  twistIncoming: { bn: 'টুইস্ট!', en: 'Twist!' },
  gotIt: { bn: 'বুঝছি', en: 'Got it' },
  chotoBhaiShow: ((name: string, card: string) => ({ bn: `ছোট ভাই ফাঁস করে দিল: ${name} এর হাতে ছিল "${card}"। ওটা পুড়ে গেছে।`, en: `Choto Bhai blabbed: ${name} was holding "${card}". It's burned.` })) as Fn<[string, string]>,
  mehmanNotice: { bn: 'মেহমান এসেছে! সবার হাত বাঁয়ের জনের কাছে গেছে।', en: 'Guests! Every hand moved one seat to the left.' },
  buaNotice: { bn: 'বুয়া গুছিয়ে গেছে। তোমার একটা কার্ড বদলে গেছে, কোনটা বলবে না।', en: 'Bua tidied up. One of your cards changed. She will not say which.' },
  auntyNotice: { bn: 'পাশের বাসার আন্টি একটা উত্তর ঢুকিয়ে দিয়েছে। জিতলে সবার লজ্জা।', en: 'Pasher Basar Aunty slipped in an answer. If it wins, shame on everyone.' },
  geseNotice: { bn: 'কারেন্ট গেছে! উত্তর একবার দেখাবে, তারপর অন্ধকার। মনে রাখো।', en: 'Power cut! Answers flash once, then darkness. Remember them.' },
  geseDark: { bn: 'অন্ধকার। মনে করে বাছো।', en: 'Dark. Pick from memory.' },
  rishtaTitle: { bn: 'রিশতা আংকেল এসেছেন', en: 'Rishta Uncle is here' },
  rishtaAsk: ((name: string) => ({ bn: `${name}, চরিত্রে থেকে উত্তর দাও:`, en: `${name}, answer in character:` })) as Fn<[string]>,
  rishtaVoteFor: ((name: string) => ({ bn: `${name} এর রায়`, en: `${name}'s verdict` })) as Fn<[string]>,
  thumbsUp: { bn: '👍 ভালো', en: '👍 Up' },
  thumbsDown: { bn: '👎 বাজে', en: '👎 Down' },
  fireTwist: { bn: 'টুইস্ট ছাড়ো', en: 'Fire a twist' },
  fireTwistHint: { bn: 'কেউ উত্তর দেওয়ার আগেই।', en: 'Before anyone answers.' },

  // Own phones
  yourName: { bn: 'তোমার নাম', en: 'Your name' },
  hostNameHint: { bn: 'বাকিরা নিজের ফোন থেকে QR স্ক্যান করে ঢুকবে।', en: 'Everyone else joins by scanning the QR code on their own phone.' },
  lobbyTitle: { bn: 'সবাই ঢোকো', en: 'Everyone in' },
  lobbyScan: { bn: 'ক্যামেরা দিয়ে স্ক্যান করো, ব্রাউজারে খুলবে। অ্যাপ লাগবে না।', en: 'Scan with the camera. It opens in the browser, no app needed.' },
  lobbyOffline: { bn: 'সার্ভার সেট করা নেই, তাই অন্য ফোন ঢুকতে পারবে না। এক ফোনে খেলো।', en: 'No server is set up, so other phones cannot join. Play on one phone for now.' },
  lobbyNoLink: { bn: 'জয়েন লিংক নেই। রুম কোড দিয়ে ঢোকো।', en: 'No join link here. Join with the room code.' },
  lobbyWaiting: ((n: number) => ({ bn: `আর ${num(n, 'bn')} জন লাগবে।`, en: `${n} more to go.` })) as Fn<[number]>,
  wantsIn: ((name: string) => ({ bn: `${name} ঢুকতে চায়`, en: `${name} wants in` })) as Fn<[string]>,
  letIn: { bn: 'ঢুকতে দাও', en: 'Let in' },
  keepOut: { bn: 'না', en: 'No' },
  lateJoined: { bn: 'ঢুকে গেছ! পরের রাউন্ডে তোমার হাতে কার্ড আসবে।', en: "You're in! Your hand arrives next round." },
  lateScan: { bn: 'দেরি করে এলে? স্ক্যান করে ঢুকে পড়ো', en: 'Late? Scan to jump in' },
  invite: { bn: 'আরও লোক ডাকো', en: 'Invite more people' },
  inviteNote: { bn: 'মাঝপথে ঢুকলে পরের রাউন্ড থেকে খেলবে।', en: 'Anyone joining now plays from the next round.' },
  opening: { bn: 'দোকান খুলছি…', en: 'Opening the shop…' },
  openFailed: { bn: 'রুম খোলা গেল না।', en: 'Could not open a room.' },
  startGame: { bn: 'গেম শুরু', en: 'Start the game' },
  away: { bn: 'নেট নাই', en: 'offline' },
  stillChoosing: { bn: 'এখনো বাছছে:', en: 'Still choosing:' },
  youAreMurubbi: { bn: 'তুমি মুরুব্বি। চোখ বন্ধ, কান খোলা।', en: "You're the Murubbi. Eyes shut, ears open." },
  answerIn: { bn: 'তোমার উত্তর জমা:', en: 'Your answer is in:' },
  watchMurubbi: ((name: string) => ({ bn: `${name} পড়ছে। শোনো।`, en: `${name} is reading. Listen.` })) as Fn<[string]>,
  ashcheTitle: { bn: 'মুরুব্বি আসছে! ৫ সেকেন্ডে নিরীহ কিছুতে বদলাও।', en: 'Murubbi incoming! Five seconds to switch to something innocent.' },
  ashcheSwap: { bn: 'এইটায় বদলাও', en: 'Switch to this' },
  yourVote: { bn: 'তোমার ভোট কোনটায়?', en: 'Your vote?' },
  voted: { bn: 'ভোট দিয়েছো। বদলাতে চাইলে আবার চাপো।', en: 'Voted. Tap another to change it.' },
  tvTitle: { bn: 'টিভি', en: 'TV' },
  sendFailed: { bn: 'পাঠানো গেল না। নেট দেখো।', en: "Couldn't send. Check the connection." },

  // Nalish
  nalishTitle: { bn: 'নালিশ আছে?', en: 'Any Nalish?' },
  nalishHint: { bn: 'কে লিখেছে জানো? প্রথমে চিৎকার দিলে ফোন তোমার। ঠিক হলে পয়েন্ট তোমার, ভুল হলে ১ কাটা।', en: 'Know who wrote it? First to shout gets the phone. Right steals the point; wrong costs 1.' },
  nalishShout: { bn: 'নালিশ!', en: 'Nalish!' },
  nalishWho: { bn: 'কে চিৎকার দিল?', en: 'Who shouted?' },
  nalishAccuse: ((name: string) => ({ bn: `${name}, কে লিখেছে?`, en: `${name}, who wrote it?` })) as Fn<[string]>,
  nalishNone: { bn: 'কেউ না, এগোও', en: 'Nobody, carry on' },
  aunty: { bn: 'পাশের বাসার আন্টি', en: 'Pasher Basar Aunty' },

  // Result
  wroteIt: ((name: string) => ({ bn: `${name} লিখেছে!`, en: `${name} wrote it!` })) as Fn<[string]>,
  auntyWon: { bn: 'আন্টি জিতে গেছে! কেউ পয়েন্ট পাবে না। সবার লজ্জা।', en: 'Aunty won. Nobody scores. Shame on the whole room.' },
  nalishRight: ((by: string) => ({ bn: `${by} এর নালিশ ঠিক! পয়েন্ট চুরি।`, en: `${by} called it! Point stolen.` })) as Fn<[string]>,
  nalishWrong: ((by: string) => ({ bn: `${by} এর নালিশ ভুল। মিথ্যা মামলা।`, en: `${by} got it wrong. False case.` })) as Fn<[string]>,
  noWinner: { bn: 'এই রাউন্ডে কেউ জিতল না।', en: 'Nobody won this round.' },
  scores: { bn: 'স্কোর', en: 'Score' },
  scoreRow: ((name: string, n: number) => ({ bn: `${name}, ${num(n, 'bn')} পয়েন্ট`, en: `${name}, ${n} ${n === 1 || n === -1 ? 'point' : 'points'}` })) as Fn<[string, number]>,
  nextMurubbi: ((name: string) => ({ bn: `পরের মুরুব্বি ${name}। শুরু করো।`, en: `${name} judges next. Tap to start.` })) as Fn<[string]>,
  nextRound: ((name: string) => ({ bn: `${name}, শুরু করো`, en: `${name}, start` })) as Fn<[string]>,
  nextRoundPlain: { bn: 'পরের রাউন্ড', en: 'Next round' },
  suddenDeath: ((names: string) => ({ bn: `টাই! ${names}, এক প্রম্পটে ফয়সালা।`, en: `Tie! ${names}, one prompt to settle it.` })) as Fn<[string]>,
  seeResults: { bn: 'ফলাফল দেখো', en: 'See results' },

  // End
  gameOver: { bn: 'গেম শেষ!', en: 'Game over!' },
  /** The end stamp for a shared win; the names go on a line below (a long stamp would run off a phone). */
  sharedWin: { bn: 'ভাগাভাগি!', en: 'Shared win!' },
  winnersAre: ((names: string) => ({ bn: `${names} জিতেছে!`, en: `${names} win!` })) as Fn<[string]>,
  winnerIs: ((names: string) => ({ bn: `${names} জিতেছে!`, en: `${names} wins!` })) as Fn<[string]>,
  titlesHead: { bn: 'খেতাব', en: 'Titles' },
  bestHead: { bn: 'সেরা উত্তরগুলো', en: 'Best answers' },
  dareHead: { bn: 'হারুপার্টির ডেয়ার', en: "Loser's dare" },
  dareFor: ((losers: string, winner: string) => ({ bn: `${losers} এর জন্য। ${winner} বাছবে।`, en: `For ${losers}. ${winner} picks.` })) as Fn<[string, string]>,
  dareChosen: { bn: 'এইটাই করতে হবে:', en: 'The dare is:' },
  playAgain: { bn: 'আবার গেম', en: 'Play again' },
  againTitle: { bn: 'একই রুম, নতুন গেম', en: 'Same room, new game' },
  againDeck: { bn: 'এবার কোন ভাষার ডেক? সবাই যেখানে আছে সেখানেই থাকবে।', en: 'Which deck this time? Everyone stays in the room.' },
  againBangla: { bn: 'বাংলা ডেক', en: 'Bangla deck' },
  againEnglish: { bn: 'ইংরেজি ডেক', en: 'English deck' },
  againSetup: { bn: 'নতুন সেটআপ (সবাই আবার স্ক্যান করবে)', en: 'New setup (everyone scans again)' },
  home: { bn: 'বাড়ি যাও', en: 'Home' },

  // Pause and leave
  menu: { bn: 'মেনু', en: 'Menu' },
  paused: { bn: 'বিরতি। চা খাও।', en: 'Paused. Have some cha.' },
  pausedFew: { bn: '৩ জনের কম। কেউ ফিরে আসো।', en: 'Fewer than 3 players. Someone come back.' },
  pause: { bn: 'বিরতি', en: 'Pause' },
  resume: { bn: 'আবার চালাও', en: 'Resume' },
  leave: { bn: 'গেম ছেড়ে যাও', en: 'Leave the game' },
  leaveSure: { bn: 'সত্যি? স্কোর সব হারাবে।', en: 'Sure? The scores will be lost.' },
  leaveYes: { bn: 'হ্যাঁ, যাই', en: 'Yes, leave' },
  close: { bn: 'বন্ধ', en: 'Close' },
  gmHead: { bn: 'গেম মাস্টার', en: 'Game master' },
  skipPrompt: { bn: 'প্রম্পট বাদ', en: 'Skip prompt' },
  extendTimer: { bn: '+৩০ সেকেন্ড', en: '+30 seconds' },
  restartRound: { bn: 'রাউন্ড আবার', en: 'Restart round' },
  endGame: { bn: 'এখনই গেম শেষ', en: 'End the game now' },
  removePrompt: { bn: 'এই প্রম্পট চিরতরে বাদ', en: 'Remove this prompt for good' },
  removeAnswersHead: { bn: 'উত্তর কার্ড বাদ দাও', en: 'Remove an answer card' },
  removeAnswersHint: {
    bn: 'এই রাউন্ডে থাকবে, পরে আর আসবে না।',
    en: 'It stays this round and never comes back.',
  },
  removed: { bn: 'বাদ', en: 'Removed' },
  shareHead: { bn: 'আজকের সেরা লাইন', en: 'Line of the night' },
  shareKey: { bn: 'শেয়ার করো', en: 'Share it' },
  shareBy: ((name: string) => ({ bn: `লিখেছে ${name}`, en: `by ${name}` })) as Fn<[string]>,
  shareFooter: { bn: 'তামাশা · মুরুব্বি শুনে ফেলবে', en: 'Tamasha · Uncle Heard That' },
  endGameSure: { bn: 'যে এগিয়ে আছে সে জিতবে। শেষ করবে?', en: 'Whoever leads wins. End it?' },
  endGameYes: { bn: 'হ্যাঁ, শেষ', en: 'Yes, end it' },
  adjustHead: { bn: 'স্কোর ঠিক করো', en: 'Fix scores' },
  minusOne: ((name: string) => ({ bn: `${name} থেকে ১ কাটো`, en: `Take 1 from ${name}` })) as Fn<[string]>,
  plusOne: ((name: string) => ({ bn: `${name} কে ১ দাও`, en: `Give ${name} 1` })) as Fn<[string]>,
  oops: { bn: 'ওটা এখন হবে না। আবার দেখো।', en: "That move isn't allowed right now. Try another." },
  startFailed: { bn: 'এই সেটআপে গেম শুরু হলো না। কার্ড বা সেটিংস দেখো।', en: "This setup won't start. Check the cards and settings." },
} as const;

/** Join names the way people say them: "A, B and C". */
export function joinNames(names: readonly string[], locale: Locale): string {
  if (names.length <= 1) return names[0] ?? '';
  const and = locale === 'bn' ? ' আর ' : ' and ';
  return `${names.slice(0, -1).join(', ')}${and}${names[names.length - 1]}`;
}

/**
 * The round's eyebrow: "Round 4", or "Sudden death" while a tie-break round
 * is being played (spec, "Ending and edge cases": tied leaders).
 */
export function roundLabel(view: { roundNumber: number; suddenDeath: readonly unknown[] | null; phase: string }, locale: Locale): string {
  const sudden = view.suddenDeath !== null && view.phase !== 'result' && view.phase !== 'over';
  return sudden ? copy.suddenRound[locale] : copy.round(view.roundNumber)[locale];
}
