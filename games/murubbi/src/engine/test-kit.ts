import { createRng, playerId, type EngineContext, type PlayerId, type Rng } from '@tamasha/core';
import type { MurubbiAction } from './actions';
import { murubbiEngine } from './index';
import { makeSettings, type DeepPartial, type MurubbiSettings } from './settings';
import type { MurubbiState } from './state';
import type { MurubbiView } from './view';

/** A list of ids that can be destructured up to five without undefined. */
export type Ids = PlayerId[] & { 0: PlayerId; 1: PlayerId; 2: PlayerId; 3: PlayerId; 4: PlayerId };

export const NAMES = ['Anika', 'Bashir', 'Chitra', 'Dipu', 'Eshita', 'Farhan', 'Gul', 'Hasan', 'Ishrat', 'Jamal', 'Kabir'];

export const ids = (n: number): PlayerId[] => NAMES.slice(0, n).map((x) => playerId(x.toLowerCase()));

export const roster = (n: number) => NAMES.slice(0, n).map((name) => ({ id: playerId(name.toLowerCase()), name }));

/** A small harness: one rng and one clock for a whole game. */
export class Game {
  state: MurubbiState;
  readonly rng: Rng;
  now = 1_000_000;

  constructor(patch: DeepPartial<MurubbiSettings> = {}, n = 4, seed = 7) {
    this.rng = createRng(seed);
    // The 30-answer test deck only fills four 7-card hands; pad bigger tables with custom cards.
    const pad = n > 4 && patch.customAnswers === undefined && patch.cardSource === undefined;
    const settings = makeSettings({
      deckLanguage: 'en',
      ...(pad ? { customAnswers: Array.from({ length: 60 }, (_, i) => `pad ${i}`) } : {}),
      ...patch,
    });
    this.state = murubbiEngine.setup(settings, roster(n), this.ctx());
  }

  ctx(): EngineContext {
    return { rng: this.rng, now: this.now };
  }

  do(action: MurubbiAction): this {
    this.state = murubbiEngine.reduce(this.state, action, this.ctx());
    return this;
  }

  advance(ms: number): this {
    this.now += ms;
    return this.do({ type: 'tick' });
  }

  view(who: PlayerId | 'host' | 'public'): MurubbiView {
    if (who === 'host') return murubbiEngine.view(this.state, { kind: 'host' });
    if (who === 'public') return murubbiEngine.view(this.state, { kind: 'public' });
    return murubbiEngine.view(this.state, { kind: 'player', playerId: who });
  }

  /** The phase, widened so loops can test for 'over' without narrowing. */
  get phase(): string {
    return this.state.phase;
  }

  get round() {
    if (!this.state.round) throw new Error('no round');
    return this.state.round;
  }

  get murubbi(): PlayerId {
    return this.round.murubbiId as PlayerId;
  }

  /** Players answering this round. */
  get answerers(): Ids {
    return this.round.participants as Ids;
  }

  hand(id: PlayerId) {
    return (this.state.players.find((p) => p.id === id) as MurubbiState['players'][number]).hand;
  }

  score(id: PlayerId): number {
    return (this.state.players.find((p) => p.id === id) as MurubbiState['players'][number]).score;
  }

  setScore(id: PlayerId, score: number): this {
    const p = this.state.players.find((x) => x.id === id) as MurubbiState['players'][number];
    this.state = { ...this.state, players: this.state.players.map((x) => (x === p ? { ...x, score } : x)) };
    return this;
  }

  /** Everyone answers with their first card(s). */
  submitAll(except: PlayerId[] = []): this {
    const order = this.state.settings.mode === 'one-phone' ? this.round.turnOrder : this.answerers;
    for (const id of order) {
      if (except.includes(id)) continue;
      this.submitFor(id);
    }
    if (this.state.phase === 'ashche') this.advance(5001);
    return this;
  }

  submitFor(id: PlayerId): this {
    const blanks = this.round.prompt.blanks;
    const plays = this.hand(id).slice(0, blanks).map((c) => ({ card: c.id }));
    return this.do({ type: 'submit', playerId: id, plays });
  }

  /** One phone: answer in turn order. */
  submitInTurns(): this {
    for (const id of this.round.turnOrder) this.submitFor(id);
    return this;
  }

  /** Show every answer. */
  revealAll(): this {
    while (this.state.phase === 'reveal') this.do({ type: 'revealNext', by: this.round.murubbiId ?? undefined });
    return this;
  }

  /** The id of the answer written by `id`. */
  answerOf(id: PlayerId): string {
    return (this.round.answers ?? []).find((a) => a.writer === id)?.id as string;
  }

  /** Run a Murubbi round to the Nalish window, with `winner` picked. */
  pickWinner(winner: PlayerId): this {
    this.submitAll().revealAll();
    return this.do({ type: 'pick', playerId: this.murubbi, answerId: this.answerOf(winner) });
  }

  /** Close the Nalish window (nobody calls) and land on the result. */
  closeNalish(): this {
    return this.advance(6000);
  }

  /** Reveal, pick the first answer and close the Nalish window. */
  pickAnswerAndFinish(): this {
    this.revealAll();
    this.do({ type: 'pick', playerId: this.murubbi, answerId: 'a1' });
    return this.closeNalish();
  }

  nextRound(): this {
    return this.do({ type: 'nextRound' });
  }

  /** Play a whole round where `winner` wins and nobody calls Nalish. */
  playRound(winner?: PlayerId): this {
    const w = winner ?? (this.answerers[0] as PlayerId);
    this.pickWinner(w);
    if (this.state.phase === 'nalish') this.closeNalish();
    if (this.state.phase === 'rishta') this.advance(21_000);
    return this;
  }
}
