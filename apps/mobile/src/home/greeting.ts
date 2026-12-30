import type { LocalizedText } from '@tamasha/core';
import { lines } from './strings';

export type DayPart = 'late' | 'morning' | 'afternoon' | 'evening';

/**
 * The crow's hello follows the clock (home mock): before 5am it is a late
 * night adda, then morning until noon, afternoon until 6pm, then evening.
 */
export function dayPart(hour: number): DayPart {
  if (hour < 5) return 'late';
  if (hour < 12) return 'morning';
  if (hour < 18) return 'afternoon';
  return 'evening';
}

export function greeting(hour: number): LocalizedText {
  return lines.hello[dayPart(hour)];
}
