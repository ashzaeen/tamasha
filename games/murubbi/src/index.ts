import { defineGame } from '@tamasha/core';
import { murubbiEngine } from './engine';
import { meta } from './meta';
import { MurubbiScreen } from './Screen';

export const murubbiGame = defineGame({
  meta,
  engine: murubbiEngine,
  defaultSettings: {},
  Screen: MurubbiScreen,
});

export type { MurubbiAction, MurubbiSettings, MurubbiState, MurubbiView } from './engine';
