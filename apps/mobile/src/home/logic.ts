/**
 * Home's small rules, kept pure so they can be tested. Timings and sets come
 * from the Home - Alive mock (docs/design/mocks).
 */

export type Season = 'poush' | 'borsha' | 'boishakh' | 'eid';
export const SEASONS: readonly Season[] = ['poush', 'borsha', 'boishakh', 'eid'];

/** Greeting slot by hour: before 5 late night, before 12 morning, before 18 afternoon, then evening. */
export function greetingSlot(hour: number): 0 | 1 | 2 | 3 {
  if (hour < 5) return 0;
  if (hour < 12) return 1;
  if (hour < 18) return 2;
  return 3;
}

/**
 * The season the scene opens on, from the month (0 = January).
 * Boishakh (Pohela Boishakh, 14 April) for April and May, borsha (monsoon) June to
 * September, poush (winter) the rest of the year. Eid moves with the moon, so
 * it is only reached from the season chip.
 */
export function seasonForMonth(month: number): Season {
  if (month === 3 || month === 4) return 'boishakh';
  if (month >= 5 && month <= 8) return 'borsha';
  return 'poush';
}

export function nextSeason(s: Season): Season {
  return SEASONS[(SEASONS.indexOf(s) + 1) % SEASONS.length] ?? 'poush';
}

/** Shelf objects shown together, two of three at a time; a tap moves to the next set. */
export type ShelfObject = 'tv' | 'cassette' | 'phone';
export const SHELF_SETS: readonly (readonly ShelfObject[])[] = [
  ['tv', 'cassette'],
  ['cassette', 'phone'],
  ['tv', 'phone'],
];

/** Load-shedding: a cut comes 14 to 30 s after the lights are on, lasts 5 s, and the cheer shows for 2.2 s. */
export const POWER = {
  minOn: 14_000,
  spreadOn: 16_000,
  dark: 5_000,
  cheer: 2_200,
} as const;

/** How long until the next cut, given a random number in [0, 1). */
export function nextCutDelay(random: number): number {
  return POWER.minOn + random * POWER.spreadOn;
}

/** The nth line of a set, wrapping round, so repeated taps cycle. */
export function cycle<T>(lines: readonly T[], n: number): T {
  return lines[((n % lines.length) + lines.length) % lines.length] as T;
}
