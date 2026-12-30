import type { EngineContext, GameEngine, Player, Viewer } from '@tamasha/core';

/**
 * Ashtesi, Rastay rules engine. Placeholder: it only holds the players.
 * Rules come from docs/product/Tamasha - Product Requirements Document - v1.md.
 */
export type AshtesiSettings = Record<string, never>;

export interface AshtesiState {
  readonly players: readonly Player[];
}

export type AshtesiAction = never;

export interface AshtesiView {
  readonly playerNames: readonly string[];
}

export const ashtesiEngine: GameEngine<AshtesiState, AshtesiAction, AshtesiSettings, AshtesiView> = {
  setup(_settings: AshtesiSettings, players: readonly Player[], _ctx: EngineContext): AshtesiState {
    return { players };
  },
  reduce(state: AshtesiState, _action: AshtesiAction, _ctx: EngineContext): AshtesiState {
    return state;
  },
  view(state: AshtesiState, _viewer: Viewer): AshtesiView {
    return { playerNames: state.players.map((p) => p.name) };
  },
  isOver(): boolean {
    return false;
  },
};
