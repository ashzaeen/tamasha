import { defineGame } from '@tamasha/core';
import { mafiaEngine } from './engine';
import { meta } from './meta';
import { MafiaScreen } from './Screen';

export const mafiaGame = defineGame({
  meta,
  engine: mafiaEngine,
  defaultSettings: {},
  Screen: MafiaScreen,
});

export type { MafiaAction, MafiaSettings, MafiaState, MafiaView } from './engine';
