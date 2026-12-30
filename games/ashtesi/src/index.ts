import { defineGame } from '@tamasha/core';
import { ashtesiEngine } from './engine';
import { meta } from './meta';
import { AshtesiScreen } from './Screen';

export const ashtesiGame = defineGame({
  meta,
  engine: ashtesiEngine,
  defaultSettings: {},
  Screen: AshtesiScreen,
});

export type { AshtesiAction, AshtesiSettings, AshtesiState, AshtesiView } from './engine';
