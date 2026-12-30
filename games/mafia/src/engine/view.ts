import type { PlayerId, Viewer } from '@tamasha/core';
import { votingAllowedToday } from './day';
import { countsAsMafia, findPlayer } from './helpers';
import { snapshot } from './host';
import { nightScript, type ScriptStep } from './night';
import type { BuiltRoleId, RoleId } from './roles';
import type { DayMark, DayRecord, GameEvent, MafiaSnapshot, MafiaState, NightResult, Outcome, Phase } from './types';

export interface PublicPlayer {
  readonly id: PlayerId;
  readonly name: string;
  readonly alive: boolean;
  /** Only set for cards shown to everyone. */
  readonly revealedRole: RoleId | null;
}

export interface CardReveal {
  readonly id: PlayerId;
  readonly role: BuiltRoleId;
}

/** What is safe on the table: the phase, who is alive, the news and the votes. */
export interface MafiaPublicView {
  readonly kind: 'public';
  readonly phase: Phase;
  readonly nightCount: number;
  readonly dayCount: number;
  readonly players: readonly PublicPlayer[];
  readonly events: readonly GameEvent[];
  readonly days: readonly DayRecord[];
  readonly votingAllowed: boolean;
  /** Today's silenced and sent-away players, shown to everyone (spec, "Day" step 2). */
  readonly dayMarks: Readonly<Record<string, DayMark>>;
  readonly outcome: Outcome | null;
  /** Every card, only once the game is over (spec, "Winning": recap of all cards). */
  readonly recap: readonly CardReveal[] | null;
  /** Every will, only once the game is over (a Janitor's hidden wills come out with the recap). */
  readonly recapWills: Readonly<Record<string, string>> | null;
}

export interface MafiaPlayerView extends Omit<MafiaPublicView, 'kind'> {
  readonly kind: 'player';
  readonly me: {
    readonly id: PlayerId;
    readonly role: BuiltRoleId;
    readonly alive: boolean;
    /** Fellow Mafia, without their roles, if the house rule says Mafia know their teammates. */
    readonly teammates: readonly PlayerId[];
    /** A Guardian Angel's or Executioner's own assigned player; null for everyone else. */
    readonly assigned: PlayerId | null;
    /** Cupid's two lovers (only Cupid is told). */
    readonly lovers: readonly PlayerId[];
    /** The other Masons, for a Mason. */
    readonly partners: readonly PlayerId[];
    /** The cult, for its members. */
    readonly cult: readonly PlayerId[];
    /** The player's own will. */
    readonly will: string | null;
    /** The player's own Detective or Lookout results. */
    readonly results: readonly NightResult[];
  };
  /** Ghosts see all cards only if the host allows it (spec, "Ghost Lounge"). */
  readonly ghostCards: readonly CardReveal[] | null;
}

export interface MafiaHostView {
  readonly kind: 'host';
  readonly state: MafiaSnapshot;
  readonly script: readonly ScriptStep[];
}

export type MafiaView = MafiaPublicView | MafiaPlayerView | MafiaHostView;

function allCards(state: MafiaState): CardReveal[] {
  return state.players.map((p) => ({ id: p.id, role: p.role }));
}

export function publicView(state: MafiaState): MafiaPublicView {
  const over = state.phase.kind === 'over';
  return {
    kind: 'public',
    phase: state.phase,
    nightCount: state.nightCount,
    dayCount: state.dayCount,
    players: state.players.map((p) => ({
      id: p.id,
      name: p.name,
      alive: p.alive,
      revealedRole: over ? p.role : (state.revealed[p.id] ?? null),
    })),
    events: state.events.filter((e) => e.visibility === 'public'),
    days: state.days.map((d) => ({ ...d, rounds: d.rounds.map((r) => ({ ...r, tally: r.shown ?? r.tally, shown: undefined })) })),
    votingAllowed: state.phase.kind === 'day' && votingAllowedToday(state),
    dayMarks: state.phase.kind === 'day' ? (state.dayMarks ?? {}) : {},
    outcome: state.outcome,
    recap: over ? allCards(state) : null,
    recapWills: over ? (state.wills ?? {}) : null,
  };
}

/**
 * Spec, "Done when": no phone ever receives another player's hidden
 * information. A player sees their own card and public information only.
 */
export function playerView(state: MafiaState, playerId: PlayerId): MafiaPlayerView {
  const me = findPlayer(state, playerId);
  // The Mafia know each other but not the Minion; the Minion and the Lone Wolf know the Mafia (spec, Mafia and Third Party tables).
  const knowsMafia = countsAsMafia(me) || me.role === 'minion' || me.role === 'lone-wolf';
  const teammates =
    knowsMafia && state.settings.houseRules.mafiaKnowTeammates
      ? state.players.filter((p) => p.id !== me.id && countsAsMafia(p)).map((p) => p.id)
      : [];
  const { kind: _kind, ...pub } = publicView(state);
  const ghost = !me.alive && state.settings.houseRules.ghostsSee === 'all-cards';
  return {
    ...pub,
    kind: 'player',
    me: {
      id: me.id,
      role: me.role,
      alive: me.alive,
      teammates,
      assigned: me.assigned ?? null,
      lovers: me.role === 'cupid' ? [...(state.lovers ?? [])] : [],
      partners: me.role === 'mason' ? state.players.filter((p) => p.role === 'mason' && p.id !== me.id).map((p) => p.id) : [],
      cult: state.cult?.includes(me.id) ? [...state.cult] : [],
      will: state.wills?.[me.id] ?? null,
      results: state.nights.flatMap((n) => n.results).filter((r) => r.player === me.id),
    },
    ghostCards: ghost ? allCards(state) : null,
  };
}

export function viewFor(state: MafiaState, viewer: Viewer): MafiaView {
  switch (viewer.kind) {
    case 'host':
      return { kind: 'host', state: snapshot(state), script: state.phase.kind === 'night' ? nightScript(state) : [] };
    case 'player':
      return playerView(state, viewer.playerId);
    case 'public':
      return publicView(state);
  }
}
