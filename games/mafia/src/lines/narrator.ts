import type { LocalizedText } from '@tamasha/core';

/**
 * App narrator copy for one phone (spec "Night": players without powers answer
 * a decoy question; "Narrator": text only at first, so narration lines stay
 * out of the screens and a voice can replace them later).
 *
 * Decoy questions look like a real night choice: pick one name. The answer is
 * ignored. Voice: cheeky, about the play, never the person.
 */
export const DECOY_QUESTIONS: readonly LocalizedText[] = [
  { bn: 'কাকে আজকে সবচেয়ে সন্দেহজনক লাগছে?', en: 'Who looks the most suspicious tonight?' },
  { bn: 'কার সাথে এক কাপ চা খাইতে চাও?', en: 'Who would you share a cup of tea with?' },
  { bn: 'কে সবচেয়ে ভালো অভিনয় করতেছে?', en: 'Who is acting the best tonight?' },
  { bn: 'কাল সকালে কে বেশি কথা বলবে?', en: 'Who will talk the most tomorrow?' },
  { bn: 'কাকে বিশ্বাস করে ফোনটা দিবা?', en: 'Who would you trust with your phone?' },
];

export const NARRATOR = {
  nightFalls: { bn: 'রাত নামছে। ফোনটা একে একে সবার হাতে যাবে।', en: 'Night falls. The phone goes to each of you in turn.' },
  yourPower: { bn: 'তোমার পালা। কাকে বেছে নিবা?', en: 'Your turn. Who do you pick?' },
  teamPick: { bn: 'মাফিয়ার শিকার: সবাই মিলে একজন', en: 'Mafia target: agree on one' },
  teamSoFar: { bn: 'দলের বাছাই এখন পর্যন্ত', en: 'Your team so far' },
  putDown: { bn: 'সবার পালা শেষ। ফোনটা মাঝখানে রাখো।', en: 'Everyone has had a turn. Put the phone in the middle.' },
  resultsRound: { bn: 'এবার আবার ঘুরবে: সবাই দেখো রাতে কী জানলা।', en: 'Round again: each of you sees what you learned tonight.' },
  nothing: { bn: 'আজকে তোমার জন্য কোনো খবর নাই। শান্তিতে ঘুমাও।', en: 'Nothing to report tonight. Sleep tight.' },
  morning: { bn: 'সবাই চোখ খোলো। সকালের খবর!', en: 'Everyone open your eyes. Morning news!' },
} as const satisfies Record<string, LocalizedText>;
