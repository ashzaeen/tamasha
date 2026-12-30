/**
 * Design tokens from docs/design/design-system/tokens.json (version 2).
 * Change the design system first, then mirror the change here. Never use a raw
 * colour or size in a screen: import it from this file.
 */

/** "blackout" is load-shedding (the default look); "current" is when the power is back. */
export type Theme = 'blackout' | 'current';

const themed = {
  night: { blackout: '#161d45', current: '#2b3a7a' },
  wall: { blackout: '#2c2145', current: '#46356b' },
  skyFar: { blackout: '#27306a', current: '#44519a' },
  skyNear: { blackout: '#0f1231', current: '#1c2350' },
  brick: { blackout: '#35284f', current: '#523f7a' },
  textMuted: { blackout: '#b9bce0', current: '#e0e2f8' },
} as const;

const fixed = {
  /** Every outline and hard drop. Text on light fills. */
  ink: '#0d0b14',
  /** Cards, bubbles, chalk and main text on dark. */
  paper: '#f3e7c9',
  /** Text on sindoor. */
  paperBright: '#ffffff',
  /** Logo, primary key, flame, eyes. Ink text. */
  marigold: '#ffb21e',
  marigoldDeep: '#e8960f',
  /** Start, danger, Mafia, headlines. White text. */
  sindoor: '#c92c41',
  /** On, ready, chips. Ink text. */
  teal: '#17a398',
  /** Party accents only. */
  pink: '#e8558c',
  /** The street cat only. */
  cat: '#ff9a3c',
  wood: '#9a5a36',
  terracotta: '#c9603f',
  tin: '#4a5cab',
  tinLight: '#8e99d6',
  glass: '#8ed6d0',
} as const;

export type Colors = typeof fixed & { [K in keyof typeof themed]: string };

export function colors(theme: Theme): Colors {
  const out = { ...fixed } as Record<string, string>;
  for (const [name, value] of Object.entries(themed)) out[name] = value[theme];
  return out as Colors;
}

export const space = { 1: 4, 2: 8, 3: 12, 4: 18, 5: 24, 6: 48 } as const;

export const radius = { small: 6, switch: 18, card: 22, round: 999 } as const;

/** Hard drops, never soft shadows. Offsets in px. */
export const drop = { paste: 7, lift: 4 } as const;

/** Outline widths: controls, art, inner detail. */
export const stroke = { control: 3, art: 2.5, detail: 2 } as const;

/** Press: keys and cards sink this far. */
export const pressSink = 5;

/** Smallest tap target, in px. */
export const minTap = 44;

/**
 * Font family names as loaded by the app (see apps/mobile font loading).
 * Display: names, signs and keys. Body: lines and labels.
 */
export const fonts = {
  display: 'AnekBangla_800ExtraBold',
  body: 'HindSiliguri_700Bold',
} as const;

export const type = {
  logo: { fontFamily: fonts.display, fontSize: 66, lineHeight: 74 },
  logoEn: { fontFamily: fonts.display, fontSize: 48, lineHeight: 54 },
  headline: { fontFamily: fonts.display, fontSize: 42, lineHeight: 46 },
  title: { fontFamily: fonts.display, fontSize: 23, lineHeight: 29 },
  key: { fontFamily: fonts.display, fontSize: 21, lineHeight: 26 },
  body: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20 },
  /** Nothing that must be read goes below this. */
  label: { fontFamily: fonts.body, fontSize: 12, lineHeight: 17 },
} as const;
