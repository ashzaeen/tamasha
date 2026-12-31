import type { EngineContext, GameEngine, Player, Viewer } from '@tamasha/core';
import type { MurubbiAction } from './actions';
import { reduce } from './reduce';
import type { MurubbiSettings } from './settings';
import { setup } from './setup';
import type { MurubbiState } from './state';
import { view, type MurubbiView } from './view';

export type { MurubbiAction } from './actions';
export { allowedCards, countBlanks, TWO_BLANK_CHANCE } from './deck';
export type { MurubbiSettings } from './settings';
export {
  DEFAULT_SETTINGS,
  PRESETS,
  applyPreset,
  handSizeOf,
  makeSettings,
  mergeSettings,
  validateSettings,
} from './settings';
export type { DeepPartial, PresetId } from './settings';
export type { MurubbiState } from './state';
export { ASHCHE_MS } from './state';
export { HECKLE_COUNT, HECKLE_GAP_MS } from './heckles';
export { TEST_DECKS } from './test-deck';
export { TITLES, computeTitles } from './titles';
export type { AwardedTitle, TitleId } from './titles';
export { TWISTS, enabledTwists, nextTwistGap } from './twists';
export type { Deck, Play, Phase, PromptCard, AnswerCard, Theme, TwistId } from './types';
export { THEMES, TWIST_IDS } from './types';
export type { AnswerView, EndView, MurubbiView, PlayerView, ResultView, YouView } from './view';

/** Murubbi Shune Felbe rules, per docs/games/murubbi-shune-felbe/Murubbi Shune Felbe - Game Spec - v1.md. */
export const murubbiEngine: GameEngine<MurubbiState, MurubbiAction, MurubbiSettings, MurubbiView> = {
  setup: (settings: MurubbiSettings, players: readonly Player[], ctx: EngineContext) => setup(settings, players, ctx),
  reduce,
  view: (state: MurubbiState, viewer: Viewer) => view(state, viewer),
  isOver: (state: MurubbiState) => state.phase === 'over',
  join: lateJoin,
};

/**
 * DECISIONS #30: someone joins from their phone while the game is running.
 * They get a hand next round (spec, "Joining mid-game"). "Lobby only" refuses.
 * With "host approval" the room has already asked the host before calling this,
 * so the engine's own approval step is passed straight through.
 */
export function lateJoin(state: MurubbiState, player: Player, ctx: EngineContext): MurubbiState {
  const joined = reduce(state, { type: 'join', player }, ctx);
  return joined.pendingJoins.some((p) => p.id === player.id) ? reduce(joined, { type: 'approve', playerId: player.id, accept: true }, ctx) : joined;
}
