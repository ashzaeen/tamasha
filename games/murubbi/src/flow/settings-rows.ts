import type { LocalizedText } from '@tamasha/core';
import { handSizeOf, THEMES, TWIST_IDS, TWISTS, type DeepPartial, type MurubbiSettings, type Theme, type TwistId } from '../engine';
import { num } from '../copy';

/**
 * Spec, "Settings and defaults" and "Settings screen": every setting as a row
 * of choices, grouped in Cards, Rounds, Twists and Room. Pure data, so the
 * same rows drive the setup sheet and the mid-game menu, and tests can check
 * that each choice sets what it says.
 */
export type SectionId = 'cards' | 'rounds' | 'twists' | 'room';

export interface Choice {
  readonly label: LocalizedText;
  readonly patch: DeepPartial<MurubbiSettings>;
  readonly on: (s: MurubbiSettings) => boolean;
}

export interface Row {
  readonly id: string;
  readonly section: SectionId;
  readonly label: LocalizedText;
  readonly choices: readonly Choice[];
  /** Several choices can be on at once (themes, twist toggles, end screen items). */
  readonly multi?: boolean;
  /** Spec: mode and language cannot change mid-game. */
  readonly lockedMidGame?: boolean;
  /** Hidden when it does not apply (e.g. twist toggles with twists off). */
  readonly visible?: (s: MurubbiSettings) => boolean;
  /** Only for everyone's phones. */
  readonly ownPhonesOnly?: boolean;
}

export const SECTIONS: readonly { id: SectionId; label: LocalizedText }[] = [
  { id: 'cards', label: { bn: 'কার্ড', en: 'Cards' } },
  { id: 'rounds', label: { bn: 'রাউন্ড', en: 'Rounds' } },
  { id: 'twists', label: { bn: 'টুইস্ট', en: 'Twists' } },
  { id: 'room', label: { bn: 'ঘর', en: 'Room' } },
];

const both = (n: number): LocalizedText => ({ bn: num(n, 'bn'), en: num(n, 'en') });
const ON: LocalizedText = { bn: 'চালু', en: 'On' };
const OFF: LocalizedText = { bn: 'বন্ধ', en: 'Off' };

const themeNames: Record<Theme, LocalizedText> = {
  family: { bn: 'পরিবার', en: 'Family' },
  student: { bn: 'ছাত্রজীবন', en: 'Student life' },
  dhaka: { bn: 'ঢাকা আর নস্টালজিয়া', en: 'Dhaka and nostalgia' },
  love: { bn: 'প্রেম আর ইন্টারনেট', en: 'Love and internet' },
};

function toggleIn<T>(list: readonly T[], item: T): T[] {
  return list.includes(item) ? list.filter((x) => x !== item) : [...list, item];
}

/**
 * Choices for list settings depend on the current list, so they are built
 * per render: tapping a theme toggles it in the current list.
 */
export function rows(s: MurubbiSettings): Row[] {
  const twistsOn = (x: MurubbiSettings) => x.twists.enabled;
  return [
    // Cards
    {
      id: 'deckLanguage',
      section: 'cards',
      label: { bn: 'ডেকের ভাষা', en: 'Deck language' },
      lockedMidGame: true,
      choices: [
        { label: { bn: 'বাংলা', en: 'Bangla' }, patch: { deckLanguage: 'bn' }, on: (x) => x.deckLanguage === 'bn' },
        { label: { bn: 'ইংরেজি', en: 'English' }, patch: { deckLanguage: 'en' }, on: (x) => x.deckLanguage === 'en' },
      ],
    },
    {
      id: 'themes',
      section: 'cards',
      label: { bn: 'থিম', en: 'Themes' },
      multi: true,
      choices: THEMES.map((t) => ({
        label: themeNames[t],
        patch: { themes: toggleIn(s.themes, t) },
        on: (x: MurubbiSettings) => x.themes.includes(t),
      })),
    },
    {
      id: 'familyFriendly',
      section: 'cards',
      label: { bn: 'ফ্যামিলি ফ্রেন্ডলি', en: 'Family friendly' },
      choices: [
        { label: ON, patch: { familyFriendly: true }, on: (x) => x.familyFriendly },
        { label: OFF, patch: { familyFriendly: false }, on: (x) => !x.familyFriendly },
      ],
    },
    {
      id: 'cardSource',
      section: 'cards',
      label: { bn: 'কার্ড কোথা থেকে', en: 'Card source' },
      choices: [
        { label: { bn: 'দুটোই', en: 'Both' }, patch: { cardSource: 'both' }, on: (x) => x.cardSource === 'both' },
        { label: { bn: 'শুধু বিল্ট-ইন', en: 'Built-in only' }, patch: { cardSource: 'built-in' }, on: (x) => x.cardSource === 'built-in' },
        { label: { bn: 'শুধু নিজেদের', en: 'Custom only' }, patch: { cardSource: 'custom' }, on: (x) => x.cardSource === 'custom' },
      ],
    },
    {
      id: 'handSize',
      section: 'cards',
      label: { bn: 'হাতে কয়টা কার্ড', en: 'Hand size' },
      choices: [
        {
          label: { bn: `অটো (${num(handSizeOf({ ...s, handSize: 'auto' }), 'bn')})`, en: `Auto (${handSizeOf({ ...s, handSize: 'auto' })})` },
          patch: { handSize: 'auto' },
          on: (x) => x.handSize === 'auto',
        },
        ...[3, 4, 5, 7, 10].map((n) => ({ label: both(n), patch: { handSize: n }, on: (x: MurubbiSettings) => x.handSize === n })),
      ],
    },
    {
      id: 'writeYourOwn',
      section: 'cards',
      label: { bn: 'নিজে লেখা উত্তর (জনপ্রতি)', en: 'Write-your-own (each)' },
      choices: [
        { label: { bn: 'নাই', en: 'None' }, patch: { writeYourOwn: 0 }, on: (x) => x.writeYourOwn === 0 },
        ...[1, 2, 3, 5].map((n) => ({ label: both(n), patch: { writeYourOwn: n }, on: (x: MurubbiSettings) => x.writeYourOwn === n })),
        { label: { bn: 'যত খুশি', en: 'Unlimited' }, patch: { writeYourOwn: null }, on: (x) => x.writeYourOwn === null },
      ],
    },
    {
      id: 'twoBlankPrompts',
      section: 'cards',
      label: { bn: 'দুই-ফাঁকা প্রম্পট', en: 'Two-blank prompts' },
      choices: [
        { label: ON, patch: { twoBlankPrompts: true }, on: (x) => x.twoBlankPrompts },
        { label: OFF, patch: { twoBlankPrompts: false }, on: (x) => !x.twoBlankPrompts },
      ],
    },

    // Rounds
    {
      id: 'judging',
      section: 'rounds',
      label: { bn: 'বিচার', en: 'Judging' },
      choices: [
        { label: { bn: 'ঘুরে ঘুরে মুরুব্বি', en: 'Rotating Murubbi' }, patch: { judging: 'murubbi' }, on: (x) => x.judging === 'murubbi' },
        { label: { bn: 'সবাই ভোট', en: 'Group vote' }, patch: { judging: 'group-vote' }, on: (x) => x.judging === 'group-vote' },
      ],
    },
    {
      id: 'gameEnd',
      section: 'rounds',
      label: { bn: 'গেম শেষ কখন', en: 'Game ends at' },
      choices: [
        ...[3, 5, 7, 10].map((n) => ({
          label: { bn: `${num(n, 'bn')} পয়েন্ট`, en: `${n} points` },
          patch: { gameEnd: { kind: 'points' as const, target: n } },
          on: (x: MurubbiSettings) => x.gameEnd.kind === 'points' && x.gameEnd.target === n,
        })),
        ...[5, 10].map((n) => ({
          label: { bn: `${num(n, 'bn')} রাউন্ড`, en: `${n} rounds` },
          patch: { gameEnd: { kind: 'rounds' as const, rounds: n } },
          on: (x: MurubbiSettings) => x.gameEnd.kind === 'rounds' && x.gameEnd.rounds === n,
        })),
        { label: { bn: 'শেষ নাই', en: 'Endless' }, patch: { gameEnd: { kind: 'endless' } }, on: (x) => x.gameEnd.kind === 'endless' },
      ],
    },
    {
      id: 'answerTimer',
      section: 'rounds',
      label: { bn: 'উত্তরের টাইমার', en: 'Answer timer' },
      choices: [
        ...[30, 45, 60].map((n) => ({
          label: { bn: `${num(n, 'bn')} সে.`, en: `${n}s` },
          patch: { answerTimer: n },
          on: (x: MurubbiSettings) => x.answerTimer === n,
        })),
        { label: OFF, patch: { answerTimer: null }, on: (x) => x.answerTimer === null },
      ],
    },
    {
      id: 'missedTimer',
      section: 'rounds',
      label: { bn: 'টাইমার মিস করলে', en: 'Missed timer' },
      visible: (x) => x.answerTimer !== null,
      choices: [
        { label: { bn: 'র‍্যান্ডম কার্ড', en: 'Random card' }, patch: { missedTimer: 'random-card' }, on: (x) => x.missedTimer === 'random-card' },
        { label: { bn: 'বাদ', en: 'Skip' }, patch: { missedTimer: 'skip' }, on: (x) => x.missedTimer === 'skip' },
        { label: { bn: 'লজ্জা দাও', en: 'Public shaming' }, patch: { missedTimer: 'shame' }, on: (x) => x.missedTimer === 'shame' },
        { label: { bn: '১ পয়েন্ট কাটা', en: 'Lose a point' }, patch: { missedTimer: 'lose-point' }, on: (x) => x.missedTimer === 'lose-point' },
      ],
    },
    {
      id: 'allowNegativeScores',
      section: 'rounds',
      label: { bn: 'সবচেয়ে কম স্কোর', en: 'Lowest score' },
      choices: [
        { label: { bn: 'শূন্যে থামে', en: 'Stops at zero' }, patch: { allowNegativeScores: false }, on: (x) => !x.allowNegativeScores },
        { label: { bn: 'মাইনাস চলে', en: 'Negatives allowed' }, patch: { allowNegativeScores: true }, on: (x) => x.allowNegativeScores },
      ],
    },

    {
      // DECISIONS #28: once a round by default; a host can make them once a game.
      id: 'moveLimit',
      section: 'rounds',
      label: { bn: 'নালিশ আর ঘুষ', en: 'Nalish and Ghush' },
      choices: [
        { label: { bn: 'প্রতি রাউন্ডে একবার', en: 'Once a round' }, patch: { moveLimit: null }, on: (x) => x.moveLimit === null },
        { label: { bn: 'পুরো গেমে একবার', en: 'Once a game' }, patch: { moveLimit: 1 }, on: (x) => x.moveLimit === 1 },
      ],
    },

    // Twists
    {
      id: 'twists',
      section: 'twists',
      label: { bn: 'টুইস্ট', en: 'Twists' },
      choices: [
        { label: ON, patch: { twists: { enabled: true } }, on: twistsOn },
        { label: OFF, patch: { twists: { enabled: false } }, on: (x) => !twistsOn(x) },
      ],
    },
    {
      id: 'twistFrequency',
      section: 'twists',
      label: { bn: 'কত ঘন ঘন', en: 'How often' },
      visible: twistsOn,
      choices: [
        { label: { bn: 'মাঝেসাঝে', en: 'Rarely' }, patch: { twists: { frequency: 'rarely' } }, on: (x) => x.twists.frequency === 'rarely' },
        { label: { bn: 'মাঝে মাঝে', en: 'Sometimes' }, patch: { twists: { frequency: 'sometimes' } }, on: (x) => x.twists.frequency === 'sometimes' },
        { label: { bn: 'ঘন ঘন', en: 'Often' }, patch: { twists: { frequency: 'often' } }, on: (x) => x.twists.frequency === 'often' },
      ],
    },
    {
      id: 'twistToggles',
      section: 'twists',
      label: { bn: 'কোন কোন টুইস্ট', en: 'Which twists' },
      visible: twistsOn,
      multi: true,
      choices: TWIST_IDS.map((id: TwistId) => ({
        label: TWISTS[id].name,
        patch: { twists: { toggles: { [id]: !s.twists.toggles[id] } } } as DeepPartial<MurubbiSettings>,
        on: (x: MurubbiSettings) => x.twists.toggles[id],
      })),
    },

    // Spec, "Settings and defaults": twist points are adjustable.
    ...(
      [
        ['rishtaUp', 'rishta-uncle', { bn: 'রিশতা আঙ্কেল: থাম্বস আপ', en: 'Rishta Uncle: thumbs up' }],
        ['rishtaDown', 'rishta-uncle', { bn: 'রিশতা আঙ্কেল: থাম্বস ডাউন (কাটা)', en: 'Rishta Uncle: thumbs down (taken off)' }],
        ['auntyNalish', 'pasher-basar-aunty', { bn: 'আন্টিকে ধরলে', en: 'Catching Aunty' }],
      ] as const
    ).map(([key, twist, label]): Row => ({
      id: `points.${key}`,
      section: 'twists',
      label,
      visible: (x) => twistsOn(x) && x.twists.toggles[twist],
      choices: [1, 2, 3].map((n) => ({
        label: both(n),
        patch: { twists: { points: { [key]: n } } } as DeepPartial<MurubbiSettings>,
        on: (x: MurubbiSettings) => x.twists.points[key] === n,
      })),
    })),

    // Room
    {
      id: 'tv',
      section: 'room',
      label: { bn: 'টিভি স্ক্রিন', en: 'TV screen' },
      ownPhonesOnly: true,
      choices: [
        { label: ON, patch: { tv: true }, on: (x) => x.tv },
        { label: OFF, patch: { tv: false }, on: (x) => !x.tv },
      ],
    },
    {
      id: 'hostRole',
      section: 'room',
      label: { bn: 'হোস্ট', en: 'Host' },
      choices: [
        { label: { bn: 'খেলবে', en: 'Plays' }, patch: { hostRole: 'plays' }, on: (x) => x.hostRole === 'plays' },
        { label: { bn: 'শুধু চালাবে', en: 'Host only' }, patch: { hostRole: 'host-only' }, on: (x) => x.hostRole === 'host-only' },
      ],
      ownPhonesOnly: true,
    },
    {
      id: 'joinMidGame',
      section: 'room',
      label: { bn: 'মাঝপথে যোগ দিলে', en: 'Joining mid-game' },
      ownPhonesOnly: true,
      choices: [
        { label: { bn: 'যখন খুশি, সবচেয়ে কম স্কোরে', en: 'Anytime, at the lowest score' }, patch: { joinMidGame: 'anytime' }, on: (x) => x.joinMidGame === 'anytime' },
        { label: { bn: 'শূন্য থেকে', en: 'At zero' }, patch: { joinMidGame: 'at-zero' }, on: (x) => x.joinMidGame === 'at-zero' },
        { label: { bn: 'হোস্টের অনুমতিতে', en: 'Host approval' }, patch: { joinMidGame: 'host-approval' }, on: (x) => x.joinMidGame === 'host-approval' },
        { label: { bn: 'শুধু লবিতে', en: 'Lobby only' }, patch: { joinMidGame: 'lobby-only' }, on: (x) => x.joinMidGame === 'lobby-only' },
      ],
    },
    {
      id: 'endScreen',
      section: 'room',
      label: { bn: 'শেষ পর্দায়', en: 'End screen' },
      multi: true,
      choices: (
        [
          ['titles', { bn: 'খেতাব', en: 'Titles' }],
          ['bestAnswers', { bn: 'সেরা উত্তর', en: 'Best answers' }],
          ['shareImage', { bn: 'শেয়ারের ছবি', en: 'Share image' }],
          ['shareImageNames', { bn: 'ছবিতে নাম', en: 'Names on the image' }],
          ['loserDare', { bn: 'হারুর ডেয়ার', en: "Loser's dare" }],
        ] as const
      ).map(([k, label]) => ({
        label,
        patch: { endScreen: { [k]: !s.endScreen[k] } } as DeepPartial<MurubbiSettings>,
        on: (x: MurubbiSettings) => x.endScreen[k],
      })),
    },
  ];
}

/** Rows to show for these settings, mid-game or not. */
export function visibleRows(s: MurubbiSettings): Row[] {
  return rows(s).filter((r) => (r.visible ? r.visible(s) : true) && !(r.ownPhonesOnly && s.mode === 'one-phone'));
}
