import type { Locale } from '@tamasha/core';
import type { Deck, Theme } from './types';

/**
 * The spec's test deck ("Test deck"): placeholder cards for building and
 * testing one game with 3 players, not launch content. Themes are assigned
 * by topic. Nothing here is mature.
 */

const PROMPT_THEMES: Theme[] = ['family', 'dhaka', 'family', 'student', 'dhaka', 'family', 'dhaka', 'love', 'family', 'student'];

const ANSWER_THEMES: Theme[] = [
  'love', 'family', 'family', 'dhaka', 'student', 'dhaka', 'student', 'family', 'student', 'student',
  'dhaka', 'student', 'student', 'family', 'love', 'family', 'student', 'family', 'family', 'dhaka',
  'dhaka', 'family', 'student', 'family', 'love', 'dhaka', 'student', 'dhaka', 'love', 'student',
];

const EN_PROMPTS = [
  'Ammu checked my phone and found ___.',
  'I was late because of ___.',
  'The real reason the wedding was delayed: ___.',
  'My CGPA dropped because of ___.',
  'When the power went out, everyone suddenly ___.',
  'Abbu’s favourite topic at dinner is ___.',
  'The rickshaw puller refused to go because of ___.',
  'My crush left me on seen for ___.',
  'The aunty next door knows everything about ___.',
  'Nothing ruins an adda faster than ___.',
];

const EN_ANSWERS = [
  'a suspicious screenshot', 'my cousin in Canada', 'one extra plate of biryani', 'Dhaka traffic', 'a 3-hour nap',
  'the neighbour’s Wi-Fi password', 'a BCS guidebook', 'a very emotional hilsa', 'my old SSC photo', '“five more minutes”',
  'a missing left sandal', 'group project trauma', 'a tong stall loan', 'Ammu’s flying slipper', 'a Facebook poet',
  'the last piece of chicken', 'a fake doctor’s note', 'an uncle’s life advice', '47 unread family group messages', 'a mosquito with ambition',
  'the TV remote', 'a surprise relative', 'coaching centre drama', 'borrowed money nobody mentions', 'my “just a friend”',
  'a broken charger', 'an unpaid mess bill', 'winter morning bathing', 'a selfie with the groom', 'pretending to study',
];

const BN_PROMPTS = [
  'আম্মু আমার ফোন চেক করে পেল ___।',
  'আমার দেরি হওয়ার কারণ ___।',
  'বিয়ে পিছানোর আসল কারণ ___।',
  'আমার সিজিপিএ কমেছে ___ এর জন্য।',
  'কারেন্ট যাওয়ার সাথে সাথে সবাই শুরু করল ___।',
  'ডিনারে আব্বুর প্রিয় টপিক ___।',
  'রিকশাওয়ালা মামা যাবে না, কারণ ___।',
  'ক্রাশ আমাকে সিন করে রেখে দিল, কারণ ___।',
  'পাশের বাসার আন্টি ___ নিয়ে সব জানে।',
  'আড্ডা নষ্ট করতে ___ একাই যথেষ্ট।',
];

const BN_ANSWERS = [
  'একটা সন্দেহজনক স্ক্রিনশট', 'কানাডার কাজিন', 'এক প্লেট এক্সট্রা বিরিয়ানি', 'ঢাকার জ্যাম', 'তিন ঘণ্টার ভাতঘুম',
  'পাশের বাসার ওয়াইফাই পাসওয়ার্ড', 'বিসিএস গাইড', 'একটা ইমোশনাল ইলিশ', 'আমার এসএসসির ছবি', '"আর পাঁচ মিনিট"',
  'হারানো বাম পায়ের স্যান্ডেল', 'গ্রুপ প্রজেক্টের ট্রমা', 'টং দোকানের বাকি', 'আম্মুর উড়ন্ত স্যান্ডেল', 'ফেসবুক কবি',
  'মুরগির শেষ পিস', 'ভুয়া মেডিকেল সার্টিফিকেট', 'আঙ্কেলের জীবন উপদেশ', 'ফ্যামিলি গ্রুপের ৪৭টা মেসেজ', 'একটা উচ্চাকাঙ্ক্ষী মশা',
  'টিভির রিমোট', 'হঠাৎ হাজির মেহমান', 'কোচিংয়ের ড্রামা', 'ধার নেওয়া টাকা, যা কেউ তোলে না', 'আমার "জাস্ট ফ্রেন্ড"',
  'নষ্ট চার্জার', 'মেসের বাকি বিল', 'শীতের সকালে গোসল', 'জামাইয়ের সাথে সেলফি', 'পড়ার ভান',
];

function build(
  language: Locale,
  prompts: string[],
  answers: string[],
  rishtaQuestions: string[],
  dares: string[],
): Deck {
  return {
    language,
    prompts: prompts.map((text, i) => ({
      id: `${language}-p${i + 1}`,
      text,
      blanks: 1,
      theme: PROMPT_THEMES[i] as Theme,
      mature: false,
    })),
    answers: answers.map((text, i) => ({
      id: `${language}-a${i + 1}`,
      text,
      theme: ANSWER_THEMES[i] as Theme,
      mature: false,
    })),
    rishtaQuestions,
    dares,
  };
}

export const TEST_DECKS: Record<Locale, Deck> = {
  en: build('en', EN_PROMPTS, EN_ANSWERS,
    [
      'So, beta, when are you getting a proper job?',
      'What is your five-year plan? Explain slowly.',
      'Whose wedding will you attend first this winter, and why?',
    ],
    [
      'Say your next sentence in an uncle’s voice.',
      'Do your best load-shedding cheer.',
      'Sing any chorus with full drama.',
      'Hand out a one-line fake dawat invitation to everyone.',
    ]),
  bn: build('bn', BN_PROMPTS, BN_ANSWERS,
    [
      'তো বাবা, ভালো একটা চাকরি কবে পাচ্ছ?',
      'তোমার পাঁচ বছরের প্ল্যানটা আস্তে আস্তে বুঝিয়ে বলো তো।',
      'এই শীতে কার বিয়েতে আগে যাবে, আর কেন?',
    ],
    [
      'পরের বাক্যটা আঙ্কেলের গলায় বলো।',
      'লোডশেডিংয়ের সেরা চিয়ার করে দেখাও।',
      'যেকোনো গানের কোরাস ফুল ড্রামা করে গাও।',
      'সবাইকে এক লাইনের ভুয়া দাওয়াতের কার্ড দাও।',
    ]),
};
