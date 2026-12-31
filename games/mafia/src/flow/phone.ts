import type { PlayerId } from '@tamasha/core';
import type { CustomSeat, MafiaPlayerView, PublicPlayer, RoleId } from '../engine';
import { newsFromView, type Headline } from './day';
import { turnFromView, type ActTurn } from './narrator';

/**
 * A player's own phone on everyone's phones (spec "Player screens"; "Dealing on
 * everyone's phones"). Everything here is read from that player's engine.view:
 * the host phone never sends anything else (Done when: no phone receives
 * another player's hidden information).
 */
export type PhoneStage =
  /** Cards are dealt: hold to see yours. */
  | { readonly kind: 'deal' }
  /** Night: your turn (a power, a Mafia pick or a decoy), or waiting once sent. Ghosts just wait. */
  | { readonly kind: 'night'; readonly turn: ActTurn | null; readonly sent: boolean }
  /** Day: the morning news, who is alive, and the vote when it is open. */
  | { readonly kind: 'day'; readonly news: readonly Headline[]; readonly voting: boolean; readonly myVote: PlayerId | null | undefined }
  | { readonly kind: 'over' };

export function phoneStage(view: MafiaPlayerView): PhoneStage {
  const me = view.me;
  switch (view.phase.kind) {
    case 'deal':
      return { kind: 'deal' };
    case 'night': {
      if (!me.alive) return { kind: 'night', turn: null, sent: true };
      const turn = turnFromView(view);
      const real = turn.power?.kind === 'act';
      const powerDone = !real || (turn.power?.submitted ?? false);
      const mafiaDone = !turn.mafia || turn.mafia.myPick !== undefined;
      // A decoy sends nothing to the engine, so for a player with only a decoy the phone remembers it locally.
      return { kind: 'night', turn, sent: (real || !!turn.mafia) && powerDone && mafiaDone };
    }
    case 'day': {
      const voting = view.phase.step.kind === 'voting';
      const mine = view.liveVotes.find((v) => v.voter === me.id);
      return { kind: 'day', news: newsFromView(view), voting, myVote: mine ? mine.choice : undefined };
    }
    case 'over':
      return { kind: 'over' };
  }
}

/** Living players in seat order, for the alive list (public). */
export function aliveList(view: Pick<MafiaPlayerView, 'players'>): readonly PublicPlayer[] {
  return view.players.filter((p) => p.alive);
}

/** Who may be voted for on this phone (Voting): the tied players in a revote, else everyone alive, yourself included (a Jester may want that). */
export function voteTargets(view: MafiaPlayerView): PlayerId[] {
  const step = view.phase.kind === 'day' ? view.phase.step : null;
  if (step?.kind === 'voting' && step.candidates) return [...step.candidates];
  return view.players.filter((p) => p.alive).map((p) => p.id);
}

/**
 * Wills of players who died today, by day (voted out, or the Proxy in their place), read out with
 * the news (spec "Wills"; "Day" step 1). Public events only. Night deaths carry theirs in the paper.
 */
export function dayWills(view: Pick<MafiaPlayerView, 'events' | 'players'>): readonly { readonly name: string; readonly will: string }[] {
  let start = -1;
  view.events.forEach((e, i) => {
    if (e.kind === 'phase' && e.phase === 'day') start = i;
  });
  if (start === -1) return [];
  const out: { name: string; will: string }[] = [];
  for (const e of view.events.slice(start + 1)) {
    if (e.kind === 'death' && e.when === 'day' && e.will) out.push({ name: view.players.find((p) => p.id === e.player)?.name ?? '', will: e.will });
  }
  return out;
}

/** Can this phone write a will right now? Alive, the house rule on, and the game under way (spec "Wills"). */
export function canWriteWill(view: MafiaPlayerView): boolean {
  return view.me.alive && view.me.willsOn && (view.phase.kind === 'night' || view.phase.kind === 'day');
}

/** Spec "Little Girl on phones" 1: a living Little Girl may hold to peek at the Mafia's picks at night. */
export function canPeek(view: MafiaPlayerView): boolean {
  return view.phase.kind === 'night' && view.me.alive && view.me.role === 'little-girl';
}

/** Spec "Little Girl on phones" 3: warned Mafia get one guess at who peeked; any living player but yourself. */
export function guessTargets(view: MafiaPlayerView): readonly PlayerId[] {
  if (!view.me.warned) return [];
  return view.players.filter((p) => p.alive && p.id !== view.me.id && !view.me.teammates.includes(p.id)).map((p) => p.id);
}

/**
 * Table rulings: Proxy. At a verdict a living Proxy may step in, openly, from their own phone. The
 * engine checks the uses left; a Proxy cannot step in for themselves.
 */
export function canStepIn(view: MafiaPlayerView): boolean {
  return view.phase.kind === 'day' && view.phase.step.kind === 'verdict' && view.me.alive && view.me.role === 'proxy' && view.phase.step.accused !== view.me.id;
}

/** The card shown for a player who died, if the house rules (or a revealed Mayor) show it: from public events only. */
export function revealedCardOf(view: Pick<MafiaPlayerView, 'events'>, player: PlayerId): { readonly role: RoleId; readonly custom: CustomSeat | null } | null {
  for (let i = view.events.length - 1; i >= 0; i--) {
    const e = view.events[i]!;
    if (e.kind === 'death' && e.player === player) return e.revealedRole ? { role: e.revealedRole, custom: e.revealedCustom ?? null } : null;
  }
  return null;
}

/** Spec "Player screens": Vote shows live counts and voters. Each choice in the order it was first picked, with its voters. */
export function votersByChoice(votes: readonly { readonly voter: PlayerId; readonly choice: PlayerId | null }[]): { choice: PlayerId | null; voters: PlayerId[] }[] {
  const out: { choice: PlayerId | null; voters: PlayerId[] }[] = [];
  for (const v of votes) {
    const row = out.find((r) => r.choice === v.choice);
    if (row) row.voters.push(v.voter);
    else out.push({ choice: v.choice, voters: [v.voter] });
  }
  return out;
}
