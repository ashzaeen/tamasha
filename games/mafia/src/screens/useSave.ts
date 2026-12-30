import AsyncStorage from '@react-native-async-storage/async-storage';
import { parseLastSetup, type LastSetup } from '../flow/lastSetup';
import { parseSave, serialize, type SavedGame } from '../flow/save';

/** The one saved Mafia game on this phone. Host phone only: it holds every card. */
const KEY = 'tamasha.mafia.game.v1';

export async function loadSave(): Promise<SavedGame | null> {
  try {
    return parseSave(await AsyncStorage.getItem(KEY));
  } catch {
    return null;
  }
}

export function writeSave(save: SavedGame): void {
  AsyncStorage.setItem(KEY, serialize(save)).catch(() => {});
}

export function clearSave(): void {
  AsyncStorage.removeItem(KEY).catch(() => {});
}

const SETUP_KEY = 'tamasha.mafia.setup.v1';

/** The last game's setup choices (spec, Setup: remembered). */
export async function loadLastSetup(): Promise<LastSetup> {
  try {
    return parseLastSetup(await AsyncStorage.getItem(SETUP_KEY));
  } catch {
    return parseLastSetup(null);
  }
}

export function writeLastSetup(setup: LastSetup): void {
  AsyncStorage.setItem(SETUP_KEY, JSON.stringify(setup)).catch(() => {});
}
