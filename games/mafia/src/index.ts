import { defineGame } from '@tamasha/core';
import { DEFAULT_SETTINGS, mafiaEngine } from './engine';
import { meta } from './meta';
import { MafiaScreen } from './Screen';

export const mafiaGame = defineGame({
  meta,
  engine: mafiaEngine,
  defaultSettings: DEFAULT_SETTINGS,
  Screen: MafiaScreen,
});

export type {
  HouseRules,
  MafiaAction,
  MafiaHostView,
  MafiaPlayerView,
  MafiaPublicView,
  MafiaSettings,
  MafiaState,
  MafiaView,
  RoleId,
  RoleLimits,
  SetupChoice,
  Stage1RoleId,
} from './engine';
