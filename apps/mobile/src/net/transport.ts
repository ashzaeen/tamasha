import { createSupabaseTransport, MemoryHub, type SecureRandom, type Transport } from '@tamasha/core';
import { getRandomBytes } from 'expo-crypto';
import { isOnline, netConfig, type NetConfig } from './config';

/** Secure random numbers on phones and in browsers. Room codes and tokens guard hidden information. */
export const secureRandom: SecureRandom = (n) => getRandomBytes(n);

let offlineHub: MemoryHub | null = null;
const cache = new Map<string, Transport>();

/**
 * The app's transport. Supabase when both keys are set; otherwise the in-memory transport so the app
 * still runs (host and players on the same device only). Each call returns a transport that talks to
 * the same network, so the host and a test player can live in one page.
 */
export function createAppTransport(config: NetConfig = netConfig, label = 'app'): Transport {
  if (config.supabaseUrl && config.supabaseAnonKey) {
    const key = `${config.supabaseUrl}`;
    let t = cache.get(key);
    if (!t) cache.set(key, (t = createSupabaseTransport({ url: config.supabaseUrl, anonKey: config.supabaseAnonKey })));
    return t;
  }
  offlineHub ??= new MemoryHub();
  return offlineHub.transport(label);
}

export { isOnline };
