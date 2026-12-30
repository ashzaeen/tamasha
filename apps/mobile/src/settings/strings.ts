import type { LocalizedText } from '@tamasha/core';

type L = LocalizedText;
const t = (bn: string, en: string): L => ({ bn, en });

/** Every word on the Settings screen, Bangla first. */
export const settingsText = {
  title: t('সেটিংস', 'Settings'),
  back: t('ফিরে যাও', 'Back'),
  familyTitle: t('ফ্যামিলি ফ্রেন্ডলি', 'Family friendly'),
  familyOn: t('ফ্যামিলি চালু', 'Family on'),
  familyOff: t('ফ্যামিলি বন্ধ', 'Family off'),
  // PRD Core app flow 1 and Customization: the switch filters built-in content and packs, never players' own cards.
  familyHelp: t(
    'বন্ধ করলে গেম আর প্যাকে বড়দের কার্ড খুলে যায়। তোমার নিজের বানানো কার্ড সবসময় থাকে।',
    'Turn it off to unlock grown-up cards in games and packs. Cards you made always stay.',
  ),
  familyHome: t('হোমেও একই সুইচ আছে।', 'The same switch is on home too.'),
  languageTitle: t('ভাষা', 'Language'),
  languageHelp: t('সব লেখা বাংলা বা ইংরেজিতে।', 'Every word in Bangla or English.'),
} as const;
