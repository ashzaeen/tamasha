import type { LocalizedText, PlayerId } from '@tamasha/core';
import type { RoundRecord } from './types';

export type TitleId =
  | 'murubbis-favourite'
  | 'ghush-master'
  | 'cid-officer'
  | 'false-alarm'
  | 'net-problem'
  | 'essay-writer'
  | 'aunties-rival'
  | 'family-disappointment';

/** Spec, "End titles". */
export const TITLES: Readonly<Record<TitleId, { name: LocalizedText; blurb: LocalizedText }>> = {
  'murubbis-favourite': {
    name: { bn: 'মুরুব্বির আদরের', en: 'Murubbi’s Favourite' },
    blurb: { bn: 'সবচেয়ে বেশি রাউন্ড জিতেছে', en: 'Most round wins' },
  },
  'ghush-master': {
    name: { bn: 'ঘুষ মাস্টার', en: 'Ghush Master' },
    blurb: { bn: 'সবচেয়ে বেশি ঘুষ কাজে লেগেছে', en: 'Most successful bribes' },
  },
  'cid-officer': {
    name: { bn: 'সিআইডি অফিসার', en: 'CID Officer' },
    blurb: { bn: 'সেরা নালিশ রেকর্ড', en: 'Best Nalish record' },
  },
  'false-alarm': {
    name: { bn: 'ফলস অ্যালার্ম', en: 'False Alarm' },
    blurb: { bn: 'সবচেয়ে খারাপ নালিশ রেকর্ড', en: 'Worst Nalish record' },
  },
  'net-problem': {
    name: { bn: 'নেট প্রবলেম', en: 'Net Problem' },
    blurb: { bn: 'সবচেয়ে বেশিবার টাইমার মিস', en: 'Most missed timers' },
  },
  'essay-writer': {
    name: { bn: 'রচনা লেখক', en: 'Essay Writer' },
    blurb: { bn: 'সবচেয়ে লম্বা নিজের লেখা উত্তর', en: 'Longest custom answers' },
  },
  'aunties-rival': {
    name: { bn: 'আন্টির প্রতিদ্বন্দ্বী', en: 'Aunty’s Rival' },
    blurb: { bn: 'আন্টির কাছে হেরেছে', en: 'Lost to Aunty' },
  },
  'family-disappointment': {
    name: { bn: 'পরিবারের দুঃখ', en: 'Family Disappointment' },
    blurb: { bn: 'সবচেয়ে কম স্কোর', en: 'Lowest score' },
  },
};

export interface Standing {
  readonly id: PlayerId;
  readonly score: number;
}

export interface AwardedTitle {
  readonly title: TitleId;
  readonly playerIds: readonly PlayerId[];
}

/** Everyone sharing the best (highest) value, if it passes `min`. */
function top(values: Map<PlayerId, number>, min: number): PlayerId[] {
  let best = -Infinity;
  for (const v of values.values()) best = Math.max(best, v);
  if (best < min) return [];
  return [...values].filter(([, v]) => v === best).map(([id]) => id);
}

/**
 * Spec, "End titles": computed from the game history. Ties share a title, and
 * a title needs at least one qualifying moment (no Ghush Master with no bribes).
 */
export function computeTitles(history: readonly RoundRecord[], standings: readonly Standing[]): AwardedTitle[] {
  const ids = standings.map((p) => p.id);
  const tally = (): Map<PlayerId, number> => new Map(ids.map((id) => [id, 0]));
  const wins = tally();
  const bribes = tally();
  const missed = tally();
  const aunty = tally();
  const nalishRight = tally();
  const nalishWrong = tally();
  const essay = tally();
  const bump = (m: Map<PlayerId, number>, id: PlayerId | 'aunty', by = 1) => {
    if (id !== 'aunty' && m.has(id)) m.set(id, (m.get(id) as number) + by);
  };

  for (const r of history) {
    for (const w of r.winners) bump(wins, w.writer);
    for (const b of r.bribes) if (b.won) bump(bribes, b.playerId);
    for (const id of r.missed) bump(missed, id);
    for (const id of r.lostToAunty) bump(aunty, id);
    if (r.nalish) bump(r.nalish.correct ? nalishRight : nalishWrong, r.nalish.by);
    for (const o of r.ownAnswers) {
      if (essay.has(o.playerId)) essay.set(o.playerId, Math.max(essay.get(o.playerId) as number, [...o.text].length));
    }
  }

  const record = (right: boolean) => {
    const m = new Map<PlayerId, number>();
    for (const id of ids) {
      const r = nalishRight.get(id) as number;
      const w = nalishWrong.get(id) as number;
      if (right ? r > 0 : w > 0) m.set(id, right ? r - w : w - r);
    }
    return m;
  };

  const out: AwardedTitle[] = [];
  const give = (title: TitleId, playerIds: PlayerId[]) => {
    if (playerIds.length > 0) out.push({ title, playerIds });
  };
  give('murubbis-favourite', top(wins, 1));
  give('ghush-master', top(bribes, 1));
  give('cid-officer', top(record(true), 1));
  give('false-alarm', top(record(false), 1));
  give('net-problem', top(missed, 1));
  give('essay-writer', top(essay, 1));
  give('aunties-rival', top(aunty, 1));
  const scores = new Set(standings.map((p) => p.score));
  if (scores.size > 1) {
    const low = Math.min(...standings.map((p) => p.score));
    give('family-disappointment', standings.filter((p) => p.score === low).map((p) => p.id));
  }
  return out;
}
