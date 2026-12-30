import type { ComponentType } from 'react';
import type { Locale, LocalizedText } from './i18n';
import type { Player, PlayerId } from './players';
import type { HostRoom, HostSnapshot } from './net/host-room';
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
  /**
   * Optional late-join hook (DECISIONS #30). Called on the host when someone joins a game already in
   * progress; return the state with the new player added, or throw to refuse (the phone sees "started").
   * Without it, a game in progress takes no new players.
   */
  join?(state: State, player: Player, ctx: EngineContext): State;
}

export interface GameScreenProps {
  readonly locale: Locale;
  /** Leave the game and return to the home screen. */
  readonly onExit: () => void;
  /** Everyone's-phones joining, when the app provides it. Absent in tests and previews. */
  readonly rooms?: GameRooms;
  /** The home Family friendly switch (DECISIONS #3, #27): the game's starting Family friendly value. Absent means on. */
  readonly familyFriendly?: boolean;
}

/** The app's joining services, handed to a game's root screen (DECISIONS #1: Supabase, host-authoritative). */
export interface GameRooms {
  /** False when no server is configured: the room works on this phone only and nobody else can join. */
  readonly online: boolean;
  /**
   * Open a room for this game. The host phone keeps the full state; others get engine.view only.
   * `authorize` decides which actions a phone may send (default: actions carrying its own playerId).
   * `restore` reopens a room from `room.snapshot()` after the host app was closed: same code, same
   * players, and phones that still hold their token come back without asking.
   */
  open(options?: {
    readonly authorize?: (action: any, sender: PlayerId) => boolean;
    readonly restore?: HostSnapshot<any>;
  }): Promise<HostRoom<any, any, any, any>>;
  /** The link for the QR code, or undefined when the app has no address to point at. */
  joinLink(room: HostRoom<any, any, any, any>): string | undefined;
  /** Draws a QR code for a link, with the room code under it. */
  readonly QrCode: ComponentType<{ readonly link: string; readonly code: string; readonly size?: number; readonly locale: Locale }>;
}

/**
 * What a phone or TV that joined from the browser shows. The join page hands
 * the game the last view the host sent; the game draws it and sends actions back.
 */
export interface RemoteScreenProps {
  readonly locale: Locale;
  /** 'player': one player's own phone. 'tv': the shared screen (public view). */
  readonly viewer: 'player' | 'tv';
  /** engine.view(state, viewer) as last sent by the host. */
  readonly view: unknown;
  /** Who this phone is (players only). */
  readonly you?: { readonly playerId: PlayerId; readonly name: string };
  /** Send an action to the host. Rejects if it could not be sent; the host may still refuse it. */
  readonly send: (action: unknown) => Promise<void>;
  /**
   * TV only, when the app knows its address: how someone joins a game in progress (DECISIONS #30).
   * The link carries no room key, so the host phone lets each late joiner in.
   */
  readonly invite?: { readonly link: string; readonly code: string; readonly QrCode: GameRooms['QrCode'] };
}

/** Everything the app shell needs to list, start and render a game. */
export interface GameModule<State = unknown, Action = unknown, Settings = unknown, View = unknown> {
  readonly meta: GameMeta;
  readonly engine: GameEngine<State, Action, Settings, View>;
  readonly defaultSettings: Settings;
  /** The game's root screen. The game owns all navigation inside it. */
  readonly Screen: ComponentType<GameScreenProps>;
  /** Optional: the screen for phones and TVs that joined from the browser. Without it the join page shows a plain status. */
  readonly RemoteScreen?: ComponentType<RemoteScreenProps>;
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
