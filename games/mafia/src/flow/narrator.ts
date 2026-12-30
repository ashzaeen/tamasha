import type { PlayerId } from '@tamasha/core';
import { mafiaEngine, type MafiaAction, type MafiaPlayerView, type MafiaState, type NightResult, type PowerMode, type RoleId } from '../engine';

/**
 * One phone, app narrator (spec "Modes"; "Night": each living player takes a
 * private turn, and players without powers answer a decoy question).
 *
 * A narrated night has two rounds, each passing the phone to every player who
 * was alive at nightfall, in seat order:
 *
 *   act      Each player's private turn: their power, a Mafia pick, or a decoy
 *            question. Every turn has the same layout and the same minimum length.
 *   results  After the night resolves, each player sees what they learned
 *            ("nothing to report" for most), so nobody can tell who had news.
 *
 * Why a second round: results must come from the whole night's picks (a Framer
 * later in the order changes a Detective's reading), so they cannot be shown
 * during the act round. Pure: the screen shows only `engine.view` for the holder.
 */
export type NarratedRound = 'act' | 'results';

export interface NarratedNight {
  readonly round: NarratedRound;
  /** Players alive at nightfall, seat order. Both rounds go through the same list. */
  readonly order: readonly PlayerId[];
  readonly index: number;
  /** pass: "Pass to [name]"; turn: the holder is looking. */
  readonly stage: 'pass' | 'turn';
  /** How many results each player had before tonight, so the results round shows only tonight's. */
  readonly resultsBefore: Readonly<Record<string, number>>;
}

/** Every turn stays on screen at least this long, so its length reveals nothing (AGENTS.md: night screens take the same time). */
export const MIN_TURN_MS = 7000;

export function startNarratedNight(game: MafiaState): NarratedNight {
  const order = game.players.filter((p) => p.alive).map((p) => p.id);
  const resultsBefore: Record<string, number> = {};
  for (const id of order) resultsBefore[id] = holderView(game, id).me.results.length;
  return { round: 'act', order, index: 0, stage: 'pass', resultsBefore };
}

/** The only view a turn may use: the engine's view for the player holding the phone. */
export function holderView(game: MafiaState, holder: PlayerId): MafiaPlayerView {
  return mafiaEngine.view(game, { kind: 'player', playerId: holder }) as MafiaPlayerView;
}

export function holder(n: NarratedNight): PlayerId | null {
  return n.order[n.index] ?? null;
}

/** The holder has the phone and says it is them. */
export function beginTurn(n: NarratedNight): NarratedNight {
  return n.stage === 'pass' ? { ...n, stage: 'turn' } : n;
}

/** Done with this turn: next player, or the end of the round (`done` true). */
export function endTurn(n: NarratedNight): { night: NarratedNight; done: boolean } {
  if (n.stage !== 'turn') return { night: n, done: false };
  const next = n.index + 1;
  if (next < n.order.length) return { night: { ...n, index: next, stage: 'pass' }, done: false };
  return { night: n, done: true };
}

/** The act round is over and the night resolved: go round again for results. */
export function startResults(n: NarratedNight): NarratedNight {
  return { ...n, round: 'results', index: 0, stage: 'pass' };
}

/** What the holder's act turn asks of them. Built only from their own view. */
export interface ActTurn {
  readonly role: RoleId;
  /** Their power, if they have one tonight. A decoy otherwise, with the same list of names. */
  readonly power: MafiaPlayerView['me']['night'];
  /** A Mafia member's team-kill pick, with the team's picks so far (counts only, no names). */
  readonly mafia: MafiaPlayerView['me']['mafia'];
  readonly livePicks: MafiaPlayerView['me']['livePicks'];
  readonly teammates: readonly PlayerId[];
}

export function actTurn(game: MafiaState, who: PlayerId): ActTurn {
  return turnFromView(holderView(game, who));
}

/** What the holder learned tonight, from their own view. Empty for most players. */
export function tonightsResults(game: MafiaState, n: NarratedNight, who: PlayerId): readonly NightResult[] {
  return holderView(game, who).me.results.slice(n.resultsBefore[who] ?? 0);
}

/** Roles one phone with the app narrating cannot run (spec "What works where"). */
export const NOT_WITH_APP_ON_ONE_PHONE: readonly RoleId[] = ['jailor', 'medium', 'little-girl'];

export function appBlockedRoles(deck: Readonly<Record<string, number | undefined>>): RoleId[] {
  return NOT_WITH_APP_ON_ONE_PHONE.filter((r) => (deck[r] ?? 0) > 0);
}

/** What a player chose on their night turn. */
export interface TurnChoice {
  readonly pick?: PlayerId | null;
  readonly second?: PlayerId;
  readonly mode?: PowerMode;
  readonly execute?: boolean;
  readonly note?: string;
  readonly teamPick?: PlayerId | null;
}

/**
 * The engine actions a night turn sends, in order: the player's own power (a
 * decoy sends nothing), then their Mafia pick. Shared by the app-narrated
 * one-phone night and a player's own phone; `from` is always the holder.
 */
export function turnActions(who: PlayerId, turn: ActTurn, choice: TurnChoice): MafiaAction[] {
  const out: MafiaAction[] = [];
  const power = turn.power;
  if (power?.kind === 'act') {
    const igniting = turn.role === 'arsonist' && power.canExecute && !!choice.execute;
    const target = power.text === 'note' || igniting ? null : (choice.pick ?? null);
    out.push({
      type: 'phone-night-action',
      from: who,
      target,
      ...(target !== null && choice.second !== undefined ? { second: choice.second } : {}),
      ...(choice.execute ? { execute: true } : {}),
      ...(target !== null && choice.mode ? { mode: choice.mode } : {}),
      ...(power.text === 'note' ? { text: choice.note ?? '' } : {}),
      // The Forger's new will goes with the pick (Mafia table: Forger).
      ...(power.text === 'will' && target !== null ? { text: choice.note ?? '' } : {}),
    });
  }
  if (turn.mafia && choice.teamPick !== undefined) out.push({ type: 'phone-mafia-pick', from: who, target: choice.teamPick });
  return out;
}

/** Is the turn complete enough to send? Decoys need a name too, so every turn takes the same taps. */
export function turnReady(turn: ActTurn, choice: TurnChoice): boolean {
  const power = turn.power;
  const igniting = power?.kind === 'act' && turn.role === 'arsonist' && power.canExecute && !!choice.execute;
  const powerReady =
    !power ||
    power.text === 'note' ||
    igniting ||
    (power.kind === 'act' && choice.pick === null) ||
    (choice.pick != null && (!power.needsSecond || choice.second !== undefined) && (power.text !== 'will' || (choice.note ?? '').trim() !== ''));
  return powerReady && (!turn.mafia || choice.teamPick !== undefined);
}

/** A turn straight from a player's own view, for their own phone (spec "Player screens": Night). */
export function turnFromView(view: MafiaPlayerView): ActTurn {
  const me = view.me;
  return { role: me.role, power: me.night, mafia: me.mafia, livePicks: me.livePicks, teammates: me.teammates };
}
