import type { EngineContext, GameEngine, Player, Viewer } from '@tamasha/core';

/**
 * Mafia rules engine. Placeholder: it only holds the players.
 * Rules come from docs/games/mafia/Tamasha Mafia - Game Spec - v1.md.
 */
export type MafiaSettings = Record<string, never>;

export interface MafiaState {
  readonly players: readonly Player[];
}

export type MafiaAction = never;

export interface MafiaView {
  readonly playerNames: readonly string[];
}

export const mafiaEngine: GameEngine<MafiaState, MafiaAction, MafiaSettings, MafiaView> = {
  setup(_settings: MafiaSettings, players: readonly Player[], _ctx: EngineContext): MafiaState {
    return { players };
  },
  reduce(state: MafiaState, _action: MafiaAction, _ctx: EngineContext): MafiaState {
    return state;
  },
  view(state: MafiaState, _viewer: Viewer): MafiaView {
    return { playerNames: state.players.map((p) => p.name) };
  },
  isOver(): boolean {
    return false;
  },
};
