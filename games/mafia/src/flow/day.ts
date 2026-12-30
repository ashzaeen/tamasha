import type { PlayerId } from '@tamasha/core';
import { mafiaEngine, proxyCanStepIn, voteWeight, votesThatCanBeCast, type DayMark, type GameEvent, type MafiaPublicView, type MafiaState } from '../engine';

/**
 * Day on one phone with a host (spec "Day", "Voting", "Screen flows: stage 1"
 * steps 6-8). Everything the table may see is read from the public view.
 */

export type Headline =
  | { readonly kind: 'death'; readonly player: PlayerId; readonly name: string; readonly revealed: string | null; readonly will?: string | null }
  | { readonly kind: 'nobody-died' }
  | { readonly kind: 'quiet' }
  /** Load-shedding hit last night (spec "Drama"). The table learns only that the lights went out, never whose power failed. */
  | { readonly kind: 'blackout' };

/** This morning's news, from public events after the last nightfall (Day step 1). Doctor saves say only that nobody died. Empty before any night. */
export function morningNews(state: MafiaState): Headline[] {
  return newsFromView(mafiaEngine.view(state, { kind: 'public' }) as MafiaPublicView);
}

/** The same news from any view a screen holds (the table's, or a player's own phone). Public events only. */
export function newsFromView(view: Pick<MafiaPublicView, 'events' | 'players'>): Headline[] {
  let start = -1;
  view.events.forEach((e, i) => {
    if (e.kind === 'phase' && e.phase === 'night') start = i;
  });
  // A day-start game's first day has no night behind it, so no paper.
  if (start === -1) return [];
  const since = view.events.slice(start + 1);
  const name = (id: PlayerId) => view.players.find((p) => p.id === id)?.name ?? '';
  const out: Headline[] = [];
  for (const e of since as GameEvent[]) {
    if (e.kind === 'blackout') out.unshift({ kind: 'blackout' });
    if (e.kind === 'death' && e.when === 'night') out.push({ kind: 'death', player: e.player, name: name(e.player), revealed: e.revealedRole, ...(e.will ? { will: e.will } : {}) });
    if (e.kind === 'nobody-died') out.push({ kind: 'nobody-died' });
  }
  return out.length ? out : [{ kind: 'quiet' }];
}

export interface VoteFacts {
  /** Weighted votes the living can cast. */
  readonly total: number;
  /** Majority: more than half of `total` (Voting). */
  readonly majority: number;
  /** Players whose vote counts extra, with the weight (Voting: Mayor and Hammerer). `secret` is host-only knowledge. */
  readonly extra: readonly { readonly player: PlayerId; readonly weight: number; readonly secret: boolean }[];
  /** Players who cannot vote today, and why (Day step 2: silenced or sent away). */
  readonly barred: readonly { readonly player: PlayerId; readonly mark: DayMark }[];
}

/**
 * Reminders for the host while hands are counted (Screen flows: Vote: "the app
 * reminds the host of extra votes and of players who cannot vote"). Host only:
 * a Hammerer's extra vote is secret from the table.
 */
export function voteFacts(state: MafiaState): VoteFacts {
  const marks = (state.dayMarks ?? {}) as Readonly<Record<string, DayMark>>;
  const barred = Object.entries(marks).map(([player, mark]) => ({ player: player as PlayerId, mark }));
  const out = barred.map((b) => b.player);
  const total = votesThatCanBeCast(state.players, state.settings.limits, state.revealed, out);
  const extra = state.players
    .filter((p) => p.alive && !out.includes(p.id))
    .map((p) => ({ player: p.id, weight: voteWeight(p, state.settings.limits, state.revealed), secret: p.role === 'hammerer' }))
    .filter((x) => x.weight > 1);
  return { total, majority: Math.floor(total / 2) + 1, extra, barred };
}

/** Today's public marks, for the table-safe day screen (Day step 2). */
export function dayMarks(state: MafiaState): Readonly<Record<string, DayMark>> {
  return (mafiaEngine.view(state, { kind: 'public' }) as MafiaPublicView).dayMarks ?? {};
}

/** The living Proxy who may step in for `accused`, if any (Day step 5; Table rulings: Proxy). Host only. */
export function proxyFor(state: MafiaState, accused: PlayerId): PlayerId | null {
  if (!proxyCanStepIn(state, accused)) return null;
  return state.players.find((p) => p.role === 'proxy' && p.alive && p.charges > 0 && p.id !== accused)?.id ?? null;
}

/** Living Mayors who have not revealed yet. Host only. */
export function unrevealedMayors(state: MafiaState): PlayerId[] {
  return state.players.filter((p) => p.alive && p.role === 'mayor' && state.revealed[p.id] === undefined).map((p) => p.id);
}

/** The card shown when someone leaves by vote, if the house rules reveal it; null keeps it hidden. */
export function revealedCard(state: MafiaState, player: PlayerId): string | null {
  const view = mafiaEngine.view(state, { kind: 'public' }) as MafiaPublicView;
  return view.players.find((p) => p.id === player)?.revealedRole ?? null;
}

/** Remaining discussion time in whole seconds (Day step 3). */
export function secondsLeft(endsAt: number, now: number): number {
  return Math.max(0, Math.ceil((endsAt - now) / 1000));
}

export function clock(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}
