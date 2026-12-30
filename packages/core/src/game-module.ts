import type { ComponentType } from 'react';
import type { Locale, LocalizedText } from './i18n';
import type { Player, PlayerId } from './players';
import type { Rng } from './rng';

export type GameId = 'mafia' | 'murubbi' | 'ashtesi';

/** How phones are used. Each game lists the ones it supports. */
export type PlayMode = 'one-phone' | 'own-phones';

export interface GameMeta {
  readonly id: GameId;
  /** Bangla name first and biggest on the game card (design system, GameCard). */
  readonly name: LocalizedText;
  readonly tagline: LocalizedText;
  readonly players: { readonly min: number; readonly max: number };
  readonly modes: readonly PlayMode[];
}

/**
 * Who is looking at a view. The host phone holds the full state; every other
 * screen gets only engine.view(state, viewer).
 */
export type Viewer =
  | { readonly kind: 'player'; readonly playerId: PlayerId }
  | { readonly kind: 'host' }
  | { readonly kind: 'public' };

export interface EngineContext {
  readonly rng: Rng;
  /** Milliseconds since epoch. Passed in, never read from the clock inside an engine. */
  readonly now: number;
}

/**
 * A game's rules as a pure state machine: no React, no I/O, no Date.now(),
 * no Math.random(). It runs on the host phone, and the same code powers tests.
 */
export interface GameEngine<State, Action, Settings, View> {
  setup(settings: Settings, players: readonly Player[], ctx: EngineContext): State;
  /** Returns the next state. Must not mutate `state`. Throws on an illegal action. */
  reduce(state: State, action: Action, ctx: EngineContext): State;
  /**
   * What one viewer may see. This is the only thing sent to other screens,
   * so it must never include another player's hidden information.
   */
  view(state: State, viewer: Viewer): View;
  isOver(state: State): boolean;
}

export interface GameScreenProps {
  readonly locale: Locale;
  /** Leave the game and return to the home screen. */
  readonly onExit: () => void;
}

/** Everything the app shell needs to list, start and render a game. */
export interface GameModule<State = unknown, Action = unknown, Settings = unknown, View = unknown> {
  readonly meta: GameMeta;
  readonly engine: GameEngine<State, Action, Settings, View>;
  readonly defaultSettings: Settings;
  /** The game's root screen. The game owns all navigation inside it. */
  readonly Screen: ComponentType<GameScreenProps>;
}

/** Erases a module's type parameters so modules can share one registry. */
export type AnyGameModule = GameModule<any, any, any, any>;

export function defineGame<State, Action, Settings, View>(
  module: GameModule<State, Action, Settings, View>,
): GameModule<State, Action, Settings, View> {
  const { min, max } = module.meta.players;
  if (min < 1 || max < min) {
    throw new Error(`Game "${module.meta.id}": invalid player range ${min}-${max}`);
  }
  if (module.meta.modes.length === 0) {
    throw new Error(`Game "${module.meta.id}": must support at least one play mode`);
  }
  return module;
}
