/**
 * Small preferences remembered on the device: the language and, later, the
 * Family friendly switch. Synchronous so the first frame already uses them.
 * Web uses localStorage; native keeps them in memory until a native key-value
 * store lands (backlog: home-builder, "Language choice remembered").
 */
interface KeyValue {
  getItem(k: string): string | null;
  setItem(k: string, v: string): void;
}

const memory = new Map<string, string>();
const memoryStore: KeyValue = {
  getItem: (k) => memory.get(k) ?? null,
  setItem: (k, v) => void memory.set(k, v),
};

function store(): KeyValue {
  try {
    const s = (globalThis as { localStorage?: KeyValue }).localStorage;
    if (s) return s;
  } catch {
    // Blocked storage (private mode): fall through.
  }
  return memoryStore;
}

export function readPref(key: string): string | null {
  try {
    return store().getItem(`tamasha.${key}`);
  } catch {
    return null;
  }
}

export function writePref(key: string, value: string): void {
  try {
    store().setItem(`tamasha.${key}`, value);
  } catch {
    memoryStore.setItem(`tamasha.${key}`, value);
  }
}
