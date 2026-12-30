import type { LocalizedText } from '@tamasha/core';
import type { ScriptStep } from '../engine';

/**
 * The host's night script lines (spec, "Screen flows: stage 1" step 5). Kept
 * apart from the screens so recorded or spoken narration can replace them
 * later ("Everyone's phones and app narrator": Narrator).
 */
export type ScriptRole = ScriptStep['role'];

export const CLOSE_EYES: LocalizedText = { bn: 'রাত নামছে। সবাই চোখ বন্ধ করো।', en: 'Night falls. Everyone, eyes shut.' };
export const DAWN: LocalizedText = { bn: 'সকাল হইছে। সবাই চোখ খোলো।', en: 'Morning. Everyone, eyes open.' };
export const GO_BACK_TO_SLEEP: LocalizedText = { bn: 'চোখ বন্ধ করো।', en: 'Eyes shut.' };

/** The question the host asks a woken role. Missing roles fall back to WHO_DEFAULT. */
export const WAKE_LINES: Partial<Record<ScriptRole, LocalizedText>> = {
  mafia: { bn: 'মাফিয়া, চোখ খোলো। আজকে কাকে সরাবা?', en: 'Mafia, open your eyes. Who goes tonight?' },
  doctor: { bn: 'ডাক্তার, চোখ খোলো। আজকে কাকে বাঁচাবা?', en: 'Doctor, open your eyes. Who do you save?' },
  vigilante: { bn: 'হিরো, চোখ খোলো। গুলি চালাবা? কাকে?', en: 'Vigilante, open your eyes. Shooting tonight? Who?' },
  detective: { bn: 'গোয়েন্দা, চোখ খোলো। কাকে চেক করবা?', en: 'Detective, open your eyes. Who do you check?' },
  lookout: { bn: 'নাইট গার্ড, চোখ খোলো। কার বাসা পাহারা দিবা?', en: 'Lookout, open your eyes. Whose house do you watch?' },
  tracker: { bn: 'ফলোয়ার, চোখ খোলো। কার পিছে লাগবা?', en: 'Tracker, open your eyes. Who do you follow?' },
  chatterbox: { bn: 'গল্পবাজ, চোখ খোলো। কাকে গল্পে আটকাবা?', en: 'Chatterbox, open your eyes. Who do you talk to death?' },
  escort: { bn: 'আড্ডাবাজ, চোখ খোলো। কাকে আড্ডায় বসাবা?', en: 'Escort, open your eyes. Who do you keep busy?' },
  framer: { bn: 'এডিটর, চোখ খোলো। কার ছবি এডিট করবা?', en: 'Framer, open your eyes. Whose photo gets edited?' },
  bodyguard: { bn: 'বডিগার্ড, চোখ খোলো। কার সামনে দাঁড়াবা?', en: 'Bodyguard, open your eyes. Who do you stand in front of?' },
  veteran: { bn: 'মুরব্বি, চোখ খোলো। আজকে পাহারায় বসবা?', en: 'Veteran, open your eyes. On alert tonight?' },
  strongman: { bn: 'পালোয়ান, চোখ খোলো। আজকে ঘুষি মারবা? কাকে?', en: 'Strongman, open your eyes. Using your one big hit? On who?' },
  consigliere: { bn: 'খবরি, চোখ খোলো। কার খবর নিবা?', en: 'Consigliere, open your eyes. Whose secret do you dig up?' },
  jailor: { bn: 'জেলার, চোখ খোলো। আজকে কাকে জেলে ভরবা?', en: 'Jailor, open your eyes. Who goes in the cell tonight?' },
  transporter: { bn: 'সিএনজি মামা, চোখ খোলো। কোন দুইজনকে অদলবদল করবা?', en: 'Transporter, open your eyes. Which two do you swap?' },
  'mafia-driver': { bn: 'ড্রাইভার মামা, চোখ খোলো। কোন দুইজনকে অদলবদল করবা?', en: 'Mafia Driver, open your eyes. Which two do you swap?' },
  witch: { bn: 'ডাইনি, চোখ খোলো। কার কাজ কার দিকে ঘুরাবা?', en: 'Witch, open your eyes. Whose action do you send where?' },
  'guardian-angel': { bn: 'গার্ডিয়ান, চোখ খোলো। আজকে পাহারা দিবা?', en: 'Guardian Angel, open your eyes. Watching over your person tonight?' },
  'town-silencer': { bn: 'হেডমাস্টার, চোখ খোলো। কালকে কে চুপ থাকবে?', en: 'Town Silencer, open your eyes. Who stays quiet tomorrow?' },
  silencer: { bn: 'স্কচটেপ, চোখ খোলো। কালকে কার মুখে টেপ?', en: 'Silencer, open your eyes. Whose mouth gets taped?' },
  'old-hag': { bn: 'আম্মু, চোখ খোলো। কালকে কাকে ঘরে আটকাবা?', en: 'Old Hag, open your eyes. Who gets sent to their room tomorrow?' },
  amnesiac: { bn: 'ভুলোমন, চোখ খোলো। কোন মরা মানুষের কার্ড নিবা?', en: 'Amnesiac, open your eyes. Whose dead card do you take?' },
  arsonist: { bn: 'আগুনবাজ, চোখ খোলো। কাউকে তেলে ভিজাবা, নাকি আজকে আগুন?', en: 'Arsonist, open your eyes. Douse someone, or light it all up?' },
  'jack-of-all-trades': { bn: 'অলরাউন্ডার, চোখ খোলো। আজকে কোন কাজ, কার উপর?', en: 'Jack of All Trades, open your eyes. Which trick tonight, and on who?' },
  'jack-of-all-scums': { bn: 'ধান্দাবাজ, চোখ খোলো। আজকে কোন ধান্দা, কার উপর?', en: 'Jack of All Scums, open your eyes. Which scheme tonight, and on who?' },
  'witch-potions': { bn: 'কবিরাজ, চোখ খোলো। আজকে কোন ওষুধ, কাকে?', en: 'Witch, open your eyes. Which potion tonight, and for who?' },
  janitor: { bn: 'ক্লিনার, চোখ খোলো। আজকে কোন লাশ পরিষ্কার করবা?', en: 'Janitor, open your eyes. Whose body do you clean up?' },
  forger: { bn: 'নকলবাজ, চোখ খোলো। কার উইল বদলাবা?', en: 'Forger, open your eyes. Whose will do you rewrite?' },
  retributionist: { bn: 'সেকেন্ড চান্স, চোখ খোলো। কাকে ফিরিয়ে আনবা?', en: 'Retributionist, open your eyes. Who do you bring back?' },
  medium: { bn: 'ওঝা, চোখ খোলো। আজকে কোন আত্মার সাথে কথা?', en: 'Medium, open your eyes. Which spirit do you talk to?' },
  'cult-leader': { bn: 'লিডার, চোখ খোলো। আজকে কাকে দলে টানবা?', en: 'Cult Leader, open your eyes. Who joins the cult tonight?' },
  announcer: { bn: 'মাইকম্যান, চোখ খোলো। কালকের নোটে কী লিখবা?', en: 'Announcer, open your eyes. What goes in tomorrow’s note?' },
  cupid: { bn: 'ঘটক, চোখ খোলো। দেখো কে কে প্রেমে পড়ছে।', en: 'Cupid, open your eyes. See who fell in love.' },
  'serial-killer': { bn: 'সাইকো, চোখ খোলো। আজকে কে?', en: 'Serial Killer, open your eyes. Who is it tonight?' },
};

export const WHO_DEFAULT: LocalizedText = { bn: 'চোখ খোলো। কাকে বেছে নিবা?', en: 'Open your eyes. Who do you pick?' };
