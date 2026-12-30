import AsyncStorage from '@react-native-async-storage/async-storage';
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
