import type { PlayerId, Viewer } from '@tamasha/core';
import { getDeck } from './deck';
import { nalishCallers, slotText, voteTally, voters } from './judging';
import { currentTurn, pendingSubmitters, upcomingMurubbi } from './round';
import type { MurubbiState } from './state';
import { computeTitles, type AwardedTitle } from './titles';
import type { Phase, PlayerStatus, RoundRecord, TwistId } from './types';

export interface PlayerView {
  readonly id: PlayerId;
  readonly name: string;
  readonly score: number;
  readonly status: PlayerStatus;
  /** True once this player has answered this round (the Murubbi sees who is still choosing). */
  readonly answered: boolean;
  /** The player's avatar id, if they picked one. Public. */
  readonly avatar?: string;
}

/** An answer as shown on screen. Never carries a writer until the writer is revealed. */
export interface AnswerView {
  readonly id: string;
  readonly parts: readonly string[];
  /** The money tag: only the Murubbi sees it before the reveal, and never who paid. */
  readonly bribed?: true;
  /** Set after the writer is revealed. */
  readonly writer?: PlayerId | 'aunty';
  readonly winner?: boolean;
  readonly votes?: number;
}

export interface YouView {
  readonly hand: readonly { id: string; text: string }[];
  readonly answer: readonly string[] | null;
  readonly isMurubbi: boolean;
  readonly canSwap: boolean;
  /** null is unlimited. */
  readonly ownLeft: number | null;
  readonly canGhush: boolean;
  readonly bribed: boolean;
  readonly canNalish: boolean;
}

export interface ResultView {
  readonly winners: readonly { answerId: string; writer: PlayerId | 'aunty'; text: string; award: number }[];
  readonly auntyWon: boolean;
  readonly nalish: { by: PlayerId; accused: PlayerId | 'aunty'; correct: boolean } | null;
  readonly deltas: Readonly<Record<string, number>>;
  readonly missed: readonly PlayerId[];
  readonly shamed: readonly PlayerId[];
  readonly rishta: { target: PlayerId; delta: number } | null;
}

export interface EndView {
  readonly winnerIds: readonly PlayerId[];
  readonly loserIds: readonly PlayerId[];
  readonly titles: readonly AwardedTitle[] | null;
  readonly bestAnswers: readonly { round: number; text: string; writer: PlayerId | 'aunty'; promptText: string }[] | null;
  readonly shareImage: { promptText: string; text: string; writerName: string | null } | null;
  readonly loserDare: { options: readonly string[]; chosen: number | null } | null;
}

export interface MurubbiView {
  readonly viewer: Viewer['kind'];
  readonly phase: Phase;
  readonly paused: 'host' | 'few-players' | null;
  readonly roundNumber: number;
  readonly mode: 'own-phones' | 'one-phone';
  readonly prompt: { readonly text: string; readonly blanks: 1 | 2 } | null;
  /** null when the group votes. */
  readonly murubbiId: PlayerId | null;
  readonly upcomingMurubbiId: PlayerId | null;
  readonly suddenDeath: readonly PlayerId[] | null;
  readonly players: readonly PlayerView[];
  /** Who is still choosing. */
  readonly pending: readonly PlayerId[];
  /** One phone: whose turn it is. */
  readonly turn: PlayerId | null;
  readonly deadline: number | null;
  /** After this time the heckle plays. The pick is never forced. */
  readonly heckleAt: number | null;
  /** Waiting players' heckle reactions this round, newest last. Public. */
  readonly heckles: readonly { readonly by: PlayerId; readonly heckle: number; readonly at: number }[];
  readonly twist: {
    readonly id: TwistId;
    /** Current Gese: show the cards once, then go dark. */
    readonly blackout: boolean;
    readonly exposed: { playerId: PlayerId; text: string } | null;
    readonly rishta: { target: PlayerId; question: string | null; voted: readonly PlayerId[] } | null;
  } | null;
  readonly answerCount: number;
  /** Only the answers shown so far. */
  readonly answers: readonly AnswerView[];
  /** Group vote: who has voted, never for whom until it closes. */
  readonly voted: readonly PlayerId[];
  readonly nalish: { readonly open: boolean; readonly callers: readonly PlayerId[] } | null;
  /**
   * The answers the Murubbi (or the vote) picked, from the Nalish window on.
   * The pick is public the moment it is made; the writer stays hidden.
   */
  readonly picked: readonly string[] | null;
  readonly result: ResultView | null;
  readonly you: YouView | null;
  /** Host only: people waiting for approval. */
  readonly waiting: readonly { id: PlayerId; name: string }[];
  readonly end: EndView | null;
}

function lastRecord(s: MurubbiState): RoundRecord | null {
  return s.history[s.history.length - 1] ?? null;
}

/**
 * What one viewer may see. Answers stay anonymous until the writer is
 * revealed, nobody sees another player's hand, and the Murubbi sees bribe
 * tags but not who paid.
 */
export function view(s: MurubbiState, viewer: Viewer): MurubbiView {
  const round = s.round;
  const revealed = round?.writersRevealed ?? false;
  const me = viewer.kind === 'player' ? s.players.find((p) => p.id === viewer.playerId) : undefined;
  if (viewer.kind === 'player' && !me) throw new Error('Unknown player.');
  const iAmMurubbi = !!round && !!me && round.murubbiId === me.id;
  const submitting = s.phase === 'submitting';

  const answers: AnswerView[] = [];
  if (round?.answers) {
    const shown = revealed || s.phase === 'vote' || s.phase === 'nalish' ? round.answers.length : round.revealed;
    const tally = revealed ? voteTally(round) : null;
    for (const a of round.answers.slice(0, shown)) {
      const v: { -readonly [K in keyof AnswerView]: AnswerView[K] } = { id: a.id, parts: a.slots.map(slotText) };
      if (a.bribed && (revealed || iAmMurubbi)) v.bribed = true;
      if (revealed) {
        v.writer = a.writer;
        v.winner = round.winners.includes(a.id);
        if (tally && round.murubbiId === null) v.votes = tally[a.id] ?? 0;
      }
      answers.push(v);
    }
  }

  let you: YouView | null = null;
  if (me && round) {
    const sub = round.submissions[me.id];
    const canAct = submitting && !s.pause && me.status === 'active' && round.participants.includes(me.id);
    const quota = s.settings.writeYourOwn;
    you = {
      hand: me.hand.map((c) => ({ id: c.id, text: c.text })),
      answer: sub ? sub.slots.map(slotText) : null,
      isMurubbi: iAmMurubbi,
      canSwap: canAct && !sub && !me.swapUsed,
      ownLeft: quota === null ? null : Math.max(0, quota - me.ownUsed),
      canGhush:
        canAct && round.murubbiId !== null && !round.suddenDeath && !round.ghushed.includes(me.id) && me.score >= 1,
      bribed: round.ghushed.includes(me.id),
      canNalish: s.phase === 'nalish' && !round.nalish && nalishCallers(s).includes(me.id),
    };
  } else if (me) {
    you = {
      hand: me.hand.map((c) => ({ id: c.id, text: c.text })),
      answer: null,
      isMurubbi: false,
      canSwap: false,
      ownLeft: s.settings.writeYourOwn === null ? null : Math.max(0, s.settings.writeYourOwn - me.ownUsed),
      canGhush: false,
      bribed: false,
      canNalish: false,
    };
  }

  let result: ResultView | null = null;
  const rec = lastRecord(s);
  if (round && revealed && rec && rec.round === round.number) {
    result = {
      winners: rec.winners,
      auntyWon: rec.auntyWon,
      nalish: rec.nalish,
      deltas: rec.deltas,
      missed: rec.missed,
      shamed: rec.shamed,
      rishta: rec.rishta,
    };
  }

  const pending = round && submitting ? pendingSubmitters(s) : [];
  const rishta = round?.rishta;
  // Murubbi Ashche! is a surprise: only the host knows it before the cough.
  const surprise = round?.twist === 'murubbi-ashche' && submitting && viewer.kind !== 'host';
  const twist = round?.twist && !surprise
    ? {
        id: round.twist,
        blackout: round.blackout,
        exposed: round.exposed ? { playerId: round.exposed.playerId, text: round.exposed.card.text } : null,
        rishta: rishta ? { target: rishta.target, question: rishta.question, voted: Object.keys(rishta.votes) as PlayerId[] } : null,
      }
    : null;

  let end: EndView | null = null;
  if (s.phase === 'over' && s.result) {
    const es = s.settings.endScreen;
    const wins = s.history.flatMap((r) => r.winners.filter((w) => w.writer !== 'aunty').map((w) => ({ r, w })));
    const top = [...wins].reverse().find(({ w }) => s.result?.winnerIds.includes(w.writer as PlayerId)) ?? wins[wins.length - 1];
    const writer = top ? s.players.find((p) => p.id === top.w.writer) : undefined;
    end = {
      winnerIds: s.result.winnerIds,
      loserIds: s.result.loserIds,
      titles: es.titles
        ? computeTitles(s.history, s.players.filter((p) => p.status !== 'left').map((p) => ({ id: p.id, score: p.score })))
        : null,
      bestAnswers: es.bestAnswers
        ? wins.map(({ r, w }) => ({ round: r.round, text: w.text, writer: w.writer, promptText: r.promptText }))
        : null,
      shareImage:
        es.shareImage && top
          ? { promptText: top.r.promptText, text: top.w.text, writerName: es.shareImageNames ? (writer?.name ?? null) : null }
          : null,
      loserDare: es.loserDare ? { options: getDeck(s.settings).dares, chosen: s.result.dare } : null,
    };
  }

  const voteOpen = s.phase === 'vote';
  return {
    viewer: viewer.kind,
    phase: s.phase,
    paused: s.pause?.reason ?? null,
    roundNumber: s.roundNumber,
    mode: s.settings.mode,
    prompt: round ? { text: round.prompt.text, blanks: round.prompt.blanks } : null,
    murubbiId: round?.murubbiId ?? null,
    upcomingMurubbiId: s.phase === 'result' ? upcomingMurubbi(s) : null,
    suddenDeath: s.suddenDeath,
    players: s.players.map((p) => ({
      id: p.id,
      name: p.name,
      score: p.score,
      status: p.status,
      answered: !!round && submitting && round.submissions[p.id] !== undefined,
      ...(p.avatar ? { avatar: p.avatar } : {}),
    })),
    pending,
    turn: round && submitting && s.settings.mode === 'one-phone' ? currentTurn(s) : null,
    deadline: round?.deadline ?? null,
    heckleAt: s.phase === 'pick' ? (round?.heckleAt ?? null) : null,
    heckles: round && s.phase !== 'result' && s.phase !== 'over' ? (round.heckles ?? []) : [],
    twist,
    answerCount: round?.answers?.length ?? 0,
    answers,
    voted: round && voteOpen ? voters(s).filter((id) => round.votes[id] !== undefined) : [],
    nalish: round && s.phase === 'nalish' ? { open: !round.nalish, callers: nalishCallers(s) } : null,
    picked: round && (s.phase === 'nalish' || revealed) ? [...round.winners] : null,
    result,
    you,
    waiting: viewer.kind === 'host' ? s.pendingJoins.map((p) => ({ id: p.id, name: p.name })) : [],
    end,
  };
}

