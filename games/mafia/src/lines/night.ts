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
  'serial-killer': { bn: 'সাইকো, চোখ খোলো। আজকে কে?', en: 'Serial Killer, open your eyes. Who is it tonight?' },
};

export const WHO_DEFAULT: LocalizedText = { bn: 'চোখ খোলো। কাকে বেছে নিবা?', en: 'Open your eyes. Who do you pick?' };
