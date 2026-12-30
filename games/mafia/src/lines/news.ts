import type { LocalizedText } from '@tamasha/core';

/**
 * Morning newspaper copy (spec "Drama": the night's news as cheeky para
 * headlines, written in advance so it works offline; Table rulings: headlines
 * and awards follow the Family friendly switch). Kept out of the screens so a
 * pack can replace it later. `{name}` is the player's name.
 *
 * Voice: tease the play, never the person. Family friendly lines never mention
 * killing or bodies; the full set may be darker but stays cartoonish.
 */
export interface NewsLines {
  readonly death: readonly LocalizedText[];
  readonly nobodyDied: readonly LocalizedText[];
  readonly quiet: readonly LocalizedText[];
  /** Load-shedding night (spec "Drama"): the lights went out and one power failed. Never says whose. */
  readonly blackout: readonly LocalizedText[];
}

export const MASTHEAD: LocalizedText = { bn: 'পাড়ার খবর', en: 'The Para Times' };

export const NEWS_FAMILY: NewsLines = {
  death: [
    { bn: '{name} পাড়া ছেড়ে চলে গেছে, চা-এর দোকানে শোক', en: '{name} has left the para; tea stall in mourning' },
    { bn: 'সকালের আড্ডায় {name} নাই! সবাই হতভম্ব', en: 'No {name} at the morning adda. Everyone stunned' },
    { bn: '{name} আর গেমে নাই, পাড়া বলে "এটা কে করল?"', en: '{name} is out of the game. Para asks: "Who did this?"' },
    { bn: 'রাতের পর {name}-এর চেয়ার খালি', en: "After the night, {name}'s chair sits empty" },
  ],
  nobodyDied: [
    { bn: 'গত রাতে কেউ মরে নাই! কারো একটা দারুণ রাত গেছে', en: 'Nobody died last night! Someone had a very good night' },
    { bn: 'সবাই হাজির! মাফিয়ার প্ল্যান ভেস্তে গেছে', en: 'Full attendance! The Mafia plan fell flat' },
  ],
  quiet: [
    { bn: 'চুপচাপ রাত। পাড়ায় শুধু মশার গান', en: 'A quiet night. Only the mosquitoes were busy' },
    { bn: 'কিছুই হয় নাই। নাকি হইছে?', en: 'Nothing happened. Or did it?' },
  ],
  blackout: [
    { bn: 'লোডশেডিং! রাতে কারো একটা পাওয়ার চলে গেছিল', en: "Load-shedding! Someone's power went out last night" },
    { bn: 'কারেন্ট নাই, প্ল্যানও নাই! কার কাজ আটকে গেল?', en: 'No current, no plan! Whose job got stuck in the dark?' },
  ],
};

export const NEWS_FULL: NewsLines = {
  death: [
    { bn: 'রাতের আঁধারে {name} শেষ! মাফিয়ার নতুন কীর্তি', en: '{name} done in under cover of dark. The Mafia strikes again' },
    { bn: '{name}-কে পুকুর পাড়ে পাওয়া গেছে, আর উঠবে না', en: '{name} found by the pond, not getting up again' },
    { bn: 'ব্রেকিং: {name} আর নাই, চায়ের দোকানে গুজবের ঝড়', en: 'Breaking: {name} is gone; rumours storm the tea stall' },
    { bn: '{name}-এর শেষ রাত। কে দায়ী? আজকেই বের করো', en: "{name}'s last night. Who did it? Find out today" },
  ],
  nobodyDied: [
    { bn: 'গত রাতে কেউ মরে নাই! মাফিয়া খালি হাতে ফিরছে', en: 'Nobody died last night! The Mafia went home empty-handed' },
    { bn: 'খুনের চেষ্টা ব্যর্থ! কেউ একজন সবাইকে বাঁচায়ে দিছে', en: 'Hit gone wrong! Someone out there is a lifesaver' },
  ],
  quiet: [
    { bn: 'চুপচাপ রাত। মাফিয়া কি ঘুমায়ে পড়ছিল?', en: 'A quiet night. Did the Mafia fall asleep?' },
    { bn: 'কিছুই হয় নাই। ঝড়ের আগের শান্ত অবস্থা?', en: 'Nothing happened. The calm before the storm?' },
  ],
  blackout: [
    { bn: 'লোডশেডিং! অন্ধকারে কারো প্ল্যান ভেস্তে গেছে', en: "Load-shedding! Someone's plan died in the dark" },
    { bn: 'কারেন্ট গেল, সাথে কারো পাওয়ারও গেল', en: 'The current went, and took somebody\'s power with it' },
  ],
};

/** Award titles (spec "Across a hangout": funny awards; Table rulings: follow Family friendly). */
export type AwardId = 'first-to-die' | 'best-liar' | 'most-suspected';

export const AWARDS_FAMILY: Readonly<Record<AwardId, LocalizedText>> = {
  'first-to-die': { bn: 'সবার আগে বিদায়', en: 'First one out' },
  'best-liar': { bn: 'সেরা পোকার ফেস', en: 'Best poker face' },
  'most-suspected': { bn: 'সবার সন্দেহের তালিকায়', en: "Everyone's suspect" },
};

export const AWARDS_FULL: Readonly<Record<AwardId, LocalizedText>> = {
  'first-to-die': { bn: 'সবার আগে খতম', en: 'First to die' },
  'best-liar': { bn: 'সেরা মিথ্যুক', en: 'Best liar' },
  'most-suspected': { bn: 'সবচেয়ে সন্দেহভাজন', en: 'Most suspected' },
};
