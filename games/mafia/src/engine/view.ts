import type { PlayerId, Viewer } from '@tamasha/core';
import { votingAllowedToday } from './day';
import { countsAsMafia, findPlayer } from './helpers';
import { snapshot } from './host';
import type { CustomSeat } from './cards';
import { freeTextTasks, nightScript, type ScriptStep } from './night';
import { buildReplay, type ReplayFrame } from './replay';
import { chatsFor, type ChatView } from './chats';
import { betResults, type BetResult } from './lounge';
import { dayEndsAt, voteReadyToday } from './earlyVote';
import { liveVoteView, type LiveVoteView } from './phoneVotes';
import { livePicks, mafiaTask, nightTask, pendingActors, type MafiaTask, type NightTask } from './phones';
import type { BuiltRoleId, RoleId } from './roles';
import type { DayMark, Lounge, DayRecord, GameEvent, MafiaSnapshot, MafiaState, NightRecord, NightResult, Outcome, Phase } from './types';

export interface PublicPlayer {
  readonly id: PlayerId;
  readonly name: string;
  /** The avatar picked on the join page (DECISIONS #38), when there is one. */
  readonly avatar?: string;
  readonly alive: boolean;
  /** Only set for cards shown to everyone. */
  readonly revealedRole: RoleId | null;
  /** The custom card behind a revealed card, if it was one. */
  readonly revealedCustom: CustomSeat | null;
}

export interface CardReveal {
  readonly id: PlayerId;
  readonly role: BuiltRoleId;
  readonly custom: CustomSeat | null;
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
  /** While dealing on everyone's phones: who has tapped Ready (public: it says nothing about cards). */
  readonly ready: readonly PlayerId[];
  /** Everyone's phones, "Early vote": who tapped Ready to vote today (public, like raised hands). */
  readonly voteReady: readonly PlayerId[];
  /** Who runs the game: a human host or the app (public; reactions go to a human host only). */
  readonly narrator: 'host' | 'app';
  /** Everyone's phones: when today's discussion ends (clock ms), so every phone shows the timer. */
  readonly dayEndsAt: number | null;
  /** A Silent Day is on: gestures only (spec, "Drama"). */
  readonly silentDay: boolean;
  /** Live votes on everyone's phones while a vote is open: public, with each name's count (spec, "Voting"). */
  readonly liveVotes: readonly LiveVoteView[];
  readonly liveCounts: Readonly<Record<string, number>>;
  /** Living players who may vote and have not yet. */
  readonly waitingToVote: readonly PlayerId[];
  /** Bragging rights from the Ghost Lounge, only once the game is over. */
  readonly betResults: readonly BetResult[] | null;
  /** Today's silenced and sent-away players, shown to everyone (spec, "Day" step 2). */
  readonly dayMarks: Readonly<Record<string, DayMark>>;
  readonly outcome: Outcome | null;
  /** Every card, only once the game is over (spec, "Winning": recap of all cards). */
  readonly recap: readonly CardReveal[] | null;
  /** Every will, only once the game is over (a Janitor's hidden wills come out with the recap). */
  /** The story replay, only once the game is over. */
  readonly replay: readonly ReplayFrame[] | null;
  readonly recapWills: Readonly<Record<string, string>> | null;
}

export interface MafiaPlayerView extends Omit<MafiaPublicView, 'kind'> {
  readonly kind: 'player';
  readonly me: {
    readonly id: PlayerId;
    readonly role: BuiltRoleId;
    /** The custom card this seat holds, if any (the player's own card). */
    readonly card: CustomSeat | null;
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
    /** The Wills house rule is on, so this phone may write one while alive (spec, "Wills"). */
    readonly willsOn: boolean;
    /** Open chats this player may read tonight. */
    readonly chats: readonly ChatView[];
    /** The Ghost Lounge, for the dead only. */
    readonly lounge: Lounge | null;
    /** Tonight's task: every player gets one with the same layout (spec, "Player screens": Night). */
    readonly night: NightTask | null;
    /** A Mafia member's team-kill task. */
    readonly mafia: MafiaTask | null;
    /** The Mafia's live picks without names: for the Mafia, and for a Little Girl who is peeking. */
    readonly livePicks: readonly { readonly target: PlayerId; readonly votes: number }[];
    /** The Mafia know someone is peeking and may still guess who (spec, "Little Girl on phones"). */
    readonly warned: boolean;
    /** The Little Girl's own peek warning chance so far is hidden from her; only the seconds held. */
    readonly peekSeconds: number;
    /** The player's own Detective or Lookout results. */
    readonly results: readonly NightResult[];
    /** The player's own results from the latest night only, for the morning on their phone. */
    readonly lastNight: readonly NightResult[];
  };
  /** Ghosts see all cards only if the host allows it (spec, "Ghost Lounge"). */
  readonly ghostCards: readonly CardReveal[] | null;
}

export interface MafiaHostView {
  readonly kind: 'host';
  readonly state: MafiaSnapshot;
  readonly script: readonly ScriptStep[];
  /** Players who have not sent tonight's choice yet. */
  readonly pending: readonly PlayerId[];
  /** Free-text powers waiting for the host's ruling (spec, "Host screens"). */
  readonly freeText: readonly { readonly player: PlayerId; readonly power: string; readonly target: PlayerId | null }[];
}

export type MafiaView = MafiaPublicView | MafiaPlayerView | MafiaHostView;

function allCards(state: MafiaState): CardReveal[] {
  return state.players.map((p) => ({ id: p.id, role: p.role, custom: p.custom ?? null }));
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
      ...(p.avatar ? { avatar: p.avatar } : {}),
      alive: p.alive,
      revealedRole: over ? p.role : (state.revealed[p.id] ?? null),
      revealedCustom: over || state.revealed[p.id] !== undefined ? (p.custom ?? null) : null,
    })),
    events: state.events.filter((e) => e.visibility === 'public'),
    days: state.days.map((d) => ({ ...d, rounds: d.rounds.map((r) => ({ ...r, tally: r.shown ?? r.tally, shown: undefined })) })),
    votingAllowed: state.phase.kind === 'day' && votingAllowedToday(state),
    ready: state.phase.kind === 'deal' ? (state.ready ?? []) : [],
    voteReady: voteReadyToday(state),
    narrator: state.settings.narrator ?? 'host',
    dayEndsAt: dayEndsAt(state),
    silentDay: state.phase.kind === 'day' && (state.silentDay ?? false),
    liveVotes: liveVoteView(state).votes,
    liveCounts: liveVoteView(state).counts,
    waitingToVote: liveVoteView(state).waiting,
    betResults: over ? betResults(state) : null,
    dayMarks: state.phase.kind === 'day' ? (state.dayMarks ?? {}) : {},
    outcome: state.outcome,
    recap: over ? allCards(state) : null,
    replay: over ? buildReplay(state) : null,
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
      card: me.custom ?? null,
      alive: me.alive,
      teammates,
      assigned: me.assigned ?? null,
      lovers: me.role === 'cupid' ? [...(state.lovers ?? [])] : [],
      partners: me.role === 'mason' ? state.players.filter((p) => p.role === 'mason' && p.id !== me.id).map((p) => p.id) : [],
      cult: state.cult?.includes(me.id) ? [...state.cult] : [],
      will: state.wills?.[me.id] ?? null,
      willsOn: state.settings.houseRules.wills,
      chats: chatsFor(state, me.id),
      lounge: me.alive ? null : (state.lounge ?? { messages: [], bets: {}, lastReaction: {} }),
      night: me.alive ? nightTask(state, me.id) : null,
      mafia: mafiaTask(state, me.id),
      livePicks:
        state.phase.kind === 'night' && me.alive && (countsAsMafia(me) || (me.role === 'little-girl' && state.choices.peek !== undefined && state.choices.peek.holding !== false))
          ? livePicks(state)
          : [],
      warned: countsAsMafia(me) && me.alive && (state.choices.peek?.warned ?? false) && state.choices.peek?.guess === undefined,
      peekSeconds: me.role === 'little-girl' ? (state.choices.peek?.seconds ?? 0) : 0,
      results: state.nights.flatMap((n) => ownResults(n, me.id)),
      lastNight: state.nights.length ? ownResults(state.nights[state.nights.length - 1]!, me.id) : [],
    },
    ghostCards: ghost ? allCards(state) : null,
  };
}

/** A player's own results from one night. Spec, "Role clashes": a swapped target is not told, so a result names the player the viewer picked. */
function ownResults(n: NightRecord, id: PlayerId): NightResult[] {
  return n.results
    .filter((r) => r.player === id)
    .map((r) => {
      const picked = n.choices.byActor[id];
      return 'target' in r && picked ? { ...r, target: picked } : r;
    });
}

export function viewFor(state: MafiaState, viewer: Viewer): MafiaView {
  switch (viewer.kind) {
    case 'host':
      return { kind: 'host', state: snapshot(state), script: state.phase.kind === 'night' ? nightScript(state) : [], pending: pendingActors(state), freeText: freeTextTasks(state) };
    case 'player':
      return playerView(state, viewer.playerId);
    case 'public':
      return publicView(state);
  }
}
