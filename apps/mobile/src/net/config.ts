/**
 * Joining configuration, from EXPO_PUBLIC_ keys (bundled into the app and visible to anyone, so only
 * public values belong here). Each key is read as a literal so Expo can inline it at build time.
 */
export interface NetConfig {
  readonly supabaseUrl: string | undefined;
  readonly supabaseAnonKey: string | undefined;
  /** Where the QR link points: the address the join page is hosted at. */
  readonly joinBaseUrl: string | undefined;
}

export const netConfig: NetConfig = {
  supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL || undefined,
  supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || undefined,
  joinBaseUrl: process.env.EXPO_PUBLIC_JOIN_BASE_URL || undefined,
};

/** False means the app runs on the in-memory transport: fine for one device, no other phone can join. */
export const isOnline = (c: NetConfig = netConfig): boolean => Boolean(c.supabaseUrl && c.supabaseAnonKey);

/** Where the join page is hosted for now (DECISIONS #31): GitHub Pages, next to the web build. */
export const DEFAULT_JOIN_BASE_URL = 'https://ashzaeen.github.io/tamasha/app';

/** The base address for join links: the configured one, else the default GitHub Pages address (DECISIONS #31). */
export function joinBaseUrl(c: NetConfig = netConfig): string | undefined {
  return c.joinBaseUrl || DEFAULT_JOIN_BASE_URL;
}
