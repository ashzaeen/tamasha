import { createRng, type Player, type PlayerId, type Rng, type Viewer } from '@tamasha/core';
import { murubbiEngine, type MurubbiAction, type MurubbiSettings, type MurubbiState, type MurubbiView } from '../engine';

/**
 * The host phone's copy of a running game: the full state, the seed and how
 * far the rng has drawn, and the action log, so a game can be replayed.
 * Nothing here touches React or the clock: `now` is always passed in.
 */
export interface HostGame {
  readonly seed: number;
  /** Numbers the rng has drawn so far. */
  readonly draws: number;
  readonly state: MurubbiState;
  readonly log: readonly { readonly action: MurubbiAction; readonly now: number }[];
}

/** An rng at a known position that counts what it draws. */
export function countingRng(seed: number, skip = 0): Rng & { readonly draws: () => number } {
  const base = createRng(seed);
  for (let i = 0; i < skip; i++) base.next();
  let n = skip;
  const next = () => {
    n += 1;
    return base.next();
  };
  const int = (max: number) => Math.floor(next() * max);
  const shuffle = <T>(items: readonly T[]): T[] => {
    const out = items.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = int(i + 1);
      [out[i], out[j]] = [out[j] as T, out[i] as T];
    }
    return out;
  };
  return { next, int, shuffle, draws: () => n };
}

/** Deal and open round 1. Throws the engine's reason if the setup is not playable. */
export function newGame(settings: MurubbiSettings, players: readonly Player[], seed: number, now: number): HostGame {
  const rng = countingRng(seed);
  const state = murubbiEngine.setup(settings, players, { rng, now });
  return { seed, draws: rng.draws(), state, log: [] };
}

export type Applied =
  | { readonly ok: true; readonly game: HostGame }
  | { readonly ok: false; readonly game: HostGame; readonly error: string };

/**
 * Apply one action. An illegal action leaves the game as it was and returns
 * the engine's reason, so a stray double tap never crashes a screen.
 */
export function apply(game: HostGame, action: MurubbiAction, now: number): Applied {
  const rng = countingRng(game.seed, game.draws);
  try {
    const state = murubbiEngine.reduce(game.state, action, { rng, now });
    // Ticks that change nothing keep the same object, so screens do not re-render every second.
    if (action.type === 'tick' && rng.draws() === game.draws && JSON.stringify(state) === JSON.stringify(game.state)) {
      return { ok: true, game };
    }
    return { ok: true, game: { seed: game.seed, draws: rng.draws(), state, log: [...game.log, { action, now }] } };
  } catch (e) {
    return { ok: false, game, error: e instanceof Error ? e.message : String(e) };
  }
}

/** Rebuild a game from its seed and log (story replay, bug reports). */
export function replay(settings: MurubbiSettings, players: readonly Player[], seed: number, startedAt: number, log: HostGame['log']): HostGame {
  let game = newGame(settings, players, seed, startedAt);
  for (const { action, now } of log) {
    const r = apply(game, action, now);
    if (!r.ok) throw new Error(`Replay failed at ${action.type}: ${r.error}`);
    game = r.game;
  }
  return game;
}

export function viewFor(game: HostGame, viewer: Viewer): MurubbiView {
  return murubbiEngine.view(game.state, viewer);
}

export function playerView(game: HostGame, id: PlayerId): MurubbiView {
  return viewFor(game, { kind: 'player', playerId: id });
}

export function nameIn(view: MurubbiView, id: PlayerId | 'aunty' | null | undefined): string {
  if (!id || id === 'aunty') return '';
  return view.players.find((p) => p.id === id)?.name ?? '';
}

/**
 * Host side only (spec, "Cards and decks": the game master can remove any card):
 * the deck cards played this round, once the answers are face up. Written
 * answers are not deck cards and are left out. Never sent to another screen.
 */
export function playedCards(state: MurubbiState): { id: string; text: string }[] {
  const entries = state.round?.answers ?? [];
  const seen = new Map<string, string>();
  for (const e of entries) {
    for (const slot of e.slots) {
      if (slot.kind === 'card' && !state.settings.removedCardIds.includes(slot.card.id)) seen.set(slot.card.id, slot.card.text);
    }
  }
  return [...seen].map(([id, text]) => ({ id, text }));
}
