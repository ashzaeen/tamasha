import type { LocalizedText, PlayerId } from '@tamasha/core';
import { countsAsMafia, teamOfPlayer } from './helpers';
import type { BuiltRoleId } from './roles';
import type { DayRecord, GameEvent, MafiaState, NightRecord, Outcome } from './types';

/**
 * Story replay (spec, "Drama": after the game every night is replayed in
 * order, showing who did what and who fooled whom). Built from the finished
 * game, so it holds every secret: only show it when the game is over.
 */
export type ReplayFrame =
  | { readonly kind: 'deal'; readonly cards: readonly { readonly player: PlayerId; readonly role: BuiltRoleId }[] }
  /** Choices, redirects, blocks, disguises, shields, attacks, results and chats of one night. */
  | { readonly kind: 'night'; readonly night: number; readonly record: NightRecord; readonly events: readonly GameEvent[] }
  | { readonly kind: 'day'; readonly day: number; readonly record: DayRecord | null; readonly events: readonly GameEvent[] }
  | { readonly kind: 'end'; readonly outcome: Outcome };

/** Cards as dealt are not kept after an Amnesiac or Executioner changes, so the deal frame shows the starting deck. */
export function buildReplay(state: MafiaState): ReplayFrame[] {
  const frames: ReplayFrame[] = [{ kind: 'deal', cards: state.players.map((p) => ({ player: p.id, role: p.role })) }];
  // Walk the log: each phase marker opens a frame, and everything until the next marker belongs to it.
  let open: { kind: 'night' | 'day'; number: number; events: GameEvent[] } | null = null;
  const close = () => {
    if (!open) return;
    if (open.kind === 'night') {
      const record = state.nights.find((n) => n.night === open!.number);
      if (record) frames.push({ kind: 'night', night: open.number, record, events: open.events });
    } else {
      frames.push({ kind: 'day', day: open.number, record: state.days.find((d) => d.day === open!.number) ?? null, events: open.events });
    }
    open = null;
  };
  for (const e of state.events) {
    if (e.kind === 'phase') {
      close();
      open = { kind: e.phase, number: e.number, events: [] };
    } else if (e.kind === 'game-over') {
      continue;
    } else if (open) {
      open.events.push(e);
    }
  }
  close();
  if (state.outcome) frames.push({ kind: 'end', outcome: state.outcome });
  return frames;
}

/** Spec, "Night scoreboard": each member of the winning side gets a point, dead or alive. A draw scores nobody. */
export function scoreFor(outcome: Outcome | null): Record<string, number> {
  const out: Record<string, number> = {};
  if (outcome && outcome.result !== 'draw') for (const w of outcome.winners) out[w] = 1;
  return out;
}

/** Adds a game's points to a hangout's running totals. */
export function addScores(totals: Readonly<Record<string, number>>, outcome: Outcome | null): Record<string, number> {
  const next = { ...totals };
  for (const [id, n] of Object.entries(scoreFor(outcome))) next[id] = (next[id] ?? 0) + n;
  return next;
}

export interface Award {
  readonly id: 'first-to-die' | 'best-liar' | 'most-suspected';
  readonly title: LocalizedText;
  readonly player: PlayerId;
}

const TITLES: Readonly<Record<Award['id'], LocalizedText>> = {
  'first-to-die': { bn: 'সবার আগে বিদায়', en: 'First to die' },
  'best-liar': { bn: 'সেরা মিথ্যুক', en: 'Best liar' },
  'most-suspected': { bn: 'সবচেয়ে সন্দেহভাজন', en: 'Most suspected' },
};

/** Votes each player received across the game, as the table saw them. */
function votesReceived(state: MafiaState): Record<string, number> {
  const out: Record<string, number> = {};
  for (const d of state.days) {
    for (const r of d.rounds) {
      for (const [id, n] of Object.entries(r.shown ?? r.tally)) out[id] = (out[id] ?? 0) + n;
    }
  }
  return out;
}

/**
 * Funny awards (spec, "Across a hangout"): first to die, most suspected, and
 * best liar: an evil player who was still alive at the end after the most
 * votes against them. Only awarded when someone qualifies.
 */
export function awards(state: MafiaState): Award[] {
  const out: Award[] = [];
  const first = state.events.find((e) => e.kind === 'death');
  if (first && first.kind === 'death') out.push({ id: 'first-to-die', title: TITLES['first-to-die'], player: first.player });
  const votes = votesReceived(state);
  const top = (ids: readonly string[]): string | null => {
    let best: string | null = null;
    for (const id of ids) if ((votes[id] ?? 0) > 0 && (best === null || (votes[id] ?? 0) > (votes[best] ?? 0))) best = id;
    return best;
  };
  const suspected = top(Object.keys(votes));
  if (suspected) out.push({ id: 'most-suspected', title: TITLES['most-suspected'], player: suspected as PlayerId });
  const liar = top(state.players.filter((p) => p.alive && (countsAsMafia(p) || teamOfPlayer(p) === 'third-party')).map((p) => p.id));
  if (liar) out.push({ id: 'best-liar', title: TITLES['best-liar'], player: liar as PlayerId });
  return out;
}
