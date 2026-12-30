import { defineGame } from '@tamasha/core';
import { DEFAULT_SETTINGS, murubbiEngine } from './engine';
import { meta } from './meta';
import { MurubbiRemoteScreen } from './own-phones/RemoteScreen';
import { MurubbiScreen } from './Screen';

export const murubbiGame = defineGame({
  meta,
  engine: murubbiEngine,
  defaultSettings: DEFAULT_SETTINGS,
  Screen: MurubbiScreen,
  RemoteScreen: MurubbiRemoteScreen,
});

export type { MurubbiAction, MurubbiSettings, MurubbiState, MurubbiView } from './engine';
export { PRESETS, TEST_DECKS, TITLES, TWISTS, makeSettings } from './engine';
