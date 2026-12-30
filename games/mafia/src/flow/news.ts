import type { Locale } from '@tamasha/core';
import type { Award } from '../engine';
import { AWARDS_FAMILY, AWARDS_FULL, NEWS_FAMILY, NEWS_FULL } from '../lines/news';
import type { Headline } from './day';

/**
 * Morning newspaper headlines (spec "Drama": cheeky para headlines written in
 * advance; Table rulings: headlines follow the Family friendly switch).
 * The pick is fixed by the night and the headline's place, so going back and
 * forth or resuming shows the same paper.
 */
export function headlineText(h: Headline, index: number, night: number, familyFriendly: boolean, locale: Locale): string {
  const lines = familyFriendly ? NEWS_FAMILY : NEWS_FULL;
  const pool = h.kind === 'death' ? lines.death : h.kind === 'nobody-died' ? lines.nobodyDied : h.kind === 'blackout' ? lines.blackout : lines.quiet;
  const line = pool[(night + index) % pool.length]!;
  return line[locale].replace('{name}', h.kind === 'death' ? h.name : '');
}

/** An award's title under the Family friendly switch (Table rulings: awards follow it). */
export function awardTitle(id: Award['id'], familyFriendly: boolean, locale: Locale): string {
  return (familyFriendly ? AWARDS_FAMILY : AWARDS_FULL)[id][locale];
}
