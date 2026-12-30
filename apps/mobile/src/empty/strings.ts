import type { LocalizedText } from '@tamasha/core';

type L = LocalizedText;
const t = (bn: string, en: string): L => ({ bn, en });

/**
 * The lost screen: a link to a game or page that is not here. The street cat
 * sleeps through it (design system, Cast: indifferent, asleep on an edge).
 */
export const lostText = {
  title: t('এইখানে কিছু নাই', 'Nothing here'),
  line: t('ভুল গলিতে ঢুকছো। আমি ঘুমাই, তুমি বাসায় যাও।', 'Wrong gully, boss. I nap, you go home.'),
  unknownGame: t('এই গেম আমাদের তাকে নাই।', "That game isn't on our shelf."),
  home: t('বাসায় চলো', 'Take me home'),
  cat: t('ঘুমন্ত বিড়াল', 'Sleeping cat'),
  tapped: [t('ঘুমাইতেছি। যাও।', 'Still asleep. Go.'), t('জ্বালাইয়ো না।', "Don't poke the cat.")],
} as const;
