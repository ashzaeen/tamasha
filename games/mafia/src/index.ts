import { defineGame } from '@tamasha/core';
import { DEFAULT_SETTINGS, mafiaEngine } from './engine';
import { meta } from './meta';
import { MafiaScreen } from './Screen';
import { MafiaRemoteScreen } from './screens/PlayerPhone';

export const mafiaGame = defineGame({
  meta,
  engine: mafiaEngine,
  defaultSettings: DEFAULT_SETTINGS,
  Screen: MafiaScreen,
  RemoteScreen: MafiaRemoteScreen,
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
