import AsyncStorage from '@react-native-async-storage/async-storage';
import { parseHangout, type Hangout } from '../flow/hangout';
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

const HANGOUT_KEY = 'tamasha.mafia.hangout.v1';

/** The hangout's running scoreboard (spec, "Across a hangout"). */
export async function loadHangout(): Promise<Hangout> {
  try {
    return parseHangout(await AsyncStorage.getItem(HANGOUT_KEY));
  } catch {
    return parseHangout(null);
  }
}

export function writeHangout(h: Hangout): void {
  AsyncStorage.setItem(HANGOUT_KEY, JSON.stringify(h)).catch(() => {});
}
