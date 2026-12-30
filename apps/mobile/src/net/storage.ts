import type { SavedSession } from '@tamasha/core';
import { secureRandom } from './transport';

/**
 * What the browser keeps so a refreshed or reopened join page gets the player back without asking
 * the host again. Names stay on the device (privacy rules); only the anonymous device id is ever counted.
 */
interface KeyValue {
  getItem(k: string): string | null;
  setItem(k: string, v: string): void;
  removeItem(k: string): void;
}

const memory = new Map<string, string>();
const memoryStore: KeyValue = {
  getItem: (k) => memory.get(k) ?? null,
  setItem: (k, v) => void memory.set(k, v),
  removeItem: (k) => void memory.delete(k),
};

function local(): KeyValue {
  try {
    const s = (globalThis as { localStorage?: KeyValue }).localStorage;
    if (s) return s;
  } catch {
    // Blocked storage (private mode): fall through.
  }
  return memoryStore;
}

const hex = (n: number): string => [...secureRandom(n)].map((b) => b.toString(16).padStart(2, '0')).join('');

export function getDeviceId(): string {
  const store = local();
  let id = store.getItem('tamasha.deviceId');
  if (!id) store.setItem('tamasha.deviceId', (id = hex(16)));
  return id;
}

const sessionKey = (code: string): string => `tamasha.session.${code}`;

export function loadSession(code: string): SavedSession | undefined {
  try {
    const raw = local().getItem(sessionKey(code));
    return raw ? (JSON.parse(raw) as SavedSession) : undefined;
  } catch {
    return undefined;
  }
}

export function saveSession(code: string, saved: SavedSession | null): void {
  const store = local();
  if (saved) store.setItem(sessionKey(code), JSON.stringify(saved));
  else store.removeItem(sessionKey(code));
}

export function loadName(): string {
  return local().getItem('tamasha.name') ?? '';
}
export function saveName(name: string): void {
  local().setItem('tamasha.name', name);
}
