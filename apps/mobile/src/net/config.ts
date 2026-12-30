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

/** The base address for join links: the configured one, else the page we are on (web), else none. */
export function joinBaseUrl(c: NetConfig = netConfig): string | undefined {
  if (c.joinBaseUrl) return c.joinBaseUrl;
  const loc = (globalThis as { location?: { origin?: string } }).location;
  return loc?.origin && loc.origin !== 'null' ? loc.origin : undefined;
}
