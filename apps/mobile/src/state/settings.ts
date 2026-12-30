import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Locale } from '@tamasha/core';
import { useSyncExternalStore } from 'react';

/**
 * Device settings shared by home and (later) the Settings screen:
 * - locale: the বাং | EN switch. Bangla leads.
 * - familyFriendly: on by default (PRD "Core app flow"; DECISIONS.md #3: the
 *   switch lives on home and is mirrored in Settings).
 * Both are remembered on the device. Nothing here leaves the phone.
 */
export interface Settings {
  locale: Locale;
  familyFriendly: boolean;
  /** The crow has introduced itself once (first run). */
  introSeen: boolean;
}

export const DEFAULT_SETTINGS: Settings = { locale: 'bn', familyFriendly: true, introSeen: false };

const KEY = 'tamasha.settings.v1';

let state: Settings = DEFAULT_SETTINGS;
let hydrated = false;
const listeners = new Set<() => void>();

function emit() {
  for (const l of listeners) l();
}

/** Read back what the device remembered. Unknown or broken values fall back to defaults. */
export function parseSettings(raw: string | null): Settings {
  if (!raw) return DEFAULT_SETTINGS;
  try {
    const v = JSON.parse(raw) as Partial<Settings>;
    return {
      locale: v.locale === 'en' ? 'en' : 'bn',
      familyFriendly: v.familyFriendly !== false,
      introSeen: v.introSeen === true,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

/** Load the remembered settings once, at app start. A change made before it lands wins. */
export async function hydrateSettings(): Promise<void> {
  if (hydrated) return;
  let raw: string | null = null;
  try {
    raw = await AsyncStorage.getItem(KEY);
  } catch {
    // Storage unavailable (private browsing, quota): keep defaults for this session.
  }
  if (!hydrated) {
    hydrated = true;
    state = parseSettings(raw);
    emit();
  }
}

/** True once the remembered settings have loaded (or a change was made). */
export function settingsLoaded(): boolean {
  return hydrated;
}

export function updateSettings(patch: Partial<Settings>) {
  hydrated = true;
  state = { ...state, ...patch };
  emit();
  AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {});
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

const getSnapshot = () => state;

/** The current settings; re-renders when they change. */
export function useSettings(): Settings {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

export const setLocale = (locale: Locale) => updateSettings({ locale });
export const setFamilyFriendly = (familyFriendly: boolean) => updateSettings({ familyFriendly });
