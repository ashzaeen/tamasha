import AsyncStorage from '@react-native-async-storage/async-storage';
import { parsePhotos, type CardPhotos } from '../flow/cardPhotos';
import { parseHangout, type Hangout } from '../flow/hangout';
import { parseLibrary, type Library } from '../flow/library';
import { parseLastSetup, type LastSetup } from '../flow/lastSetup';
import { parseSave, serialize, type SavedGame } from '../flow/save';
import { parseBox, type CardBox } from '../flow/customCards';
import { parseRoomSave, serializeRoom, type SavedRoom } from '../flow/roomSave';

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

const LIBRARY_KEY = 'tamasha.mafia.library.v1';

/** The host's own setups (spec "Setup library": saved on the phone). */
export async function loadLibrary(): Promise<Library> {
  try {
    return parseLibrary(await AsyncStorage.getItem(LIBRARY_KEY));
  } catch {
    return parseLibrary(null);
  }
}

export function writeLibrary(lib: Library): void {
  AsyncStorage.setItem(LIBRARY_KEY, JSON.stringify(lib)).catch(() => {});
}

const ROOM_KEY = 'tamasha.mafia.room.v1';

/** The open room on everyone's phones (holds every card and token: host phone only, never uploaded). */
export async function loadRoomSave(): Promise<SavedRoom | null> {
  try {
    return parseRoomSave(await AsyncStorage.getItem(ROOM_KEY));
  } catch {
    return null;
  }
}

export function writeRoomSave(save: SavedRoom): void {
  AsyncStorage.setItem(ROOM_KEY, serializeRoom(save)).catch(() => {});
}

export function clearRoomSave(): void {
  AsyncStorage.removeItem(ROOM_KEY).catch(() => {});
}

const CARDS_KEY = 'tamasha.mafia.cards.v1';

/** My cards (spec "Custom cards"): kept on this phone. */
export async function loadCards(): Promise<CardBox> {
  try {
    return parseBox(await AsyncStorage.getItem(CARDS_KEY));
  } catch {
    return parseBox(null);
  }
}

export function writeCards(box: CardBox): void {
  AsyncStorage.setItem(CARDS_KEY, JSON.stringify(box)).catch(() => {});
}

const PHOTOS_KEY = 'tamasha.mafia.cardphotos.v1';

/** Photos on my cards (DECISIONS #35): file paths on this phone, never shared. */
export async function loadPhotos(): Promise<CardPhotos> {
  try {
    return parsePhotos(await AsyncStorage.getItem(PHOTOS_KEY));
  } catch {
    return parsePhotos(null);
  }
}

export function writePhotos(photos: CardPhotos): void {
  AsyncStorage.setItem(PHOTOS_KEY, JSON.stringify(photos)).catch(() => {});
}
