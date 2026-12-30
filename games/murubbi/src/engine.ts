import type { EngineContext, GameEngine, Player, Viewer } from '@tamasha/core';

/**
 * Murubbi Shune Felbe rules engine. Placeholder: it only holds the players.
 * Rules come from docs/games/murubbi-shune-felbe/Murubbi Shune Felbe - Game Spec - v1.md.
 */
export type MurubbiSettings = Record<string, never>;

export interface MurubbiState {
  readonly players: readonly Player[];
}

export type MurubbiAction = never;

export interface MurubbiView {
  readonly playerNames: readonly string[];
}

export const murubbiEngine: GameEngine<MurubbiState, MurubbiAction, MurubbiSettings, MurubbiView> = {
  setup(_settings: MurubbiSettings, players: readonly Player[], _ctx: EngineContext): MurubbiState {
    return { players };
  },
  reduce(state: MurubbiState, _action: MurubbiAction, _ctx: EngineContext): MurubbiState {
    return state;
  },
  view(state: MurubbiState, _viewer: Viewer): MurubbiView {
    return { playerNames: state.players.map((p) => p.name) };
  },
  isOver(): boolean {
    return false;
  },
};
