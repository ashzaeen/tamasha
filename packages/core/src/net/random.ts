/** Secure randomness for room codes and tokens. Never Math.random: tokens guard hidden information. */
export type SecureRandom = (byteCount: number) => Uint8Array;

/** Uses the platform's crypto when present. The app passes expo-crypto's on phones, where it is missing. */
export const defaultSecureRandom: SecureRandom = (byteCount) => {
  const c = (globalThis as { crypto?: { getRandomValues?: (a: Uint8Array) => Uint8Array } }).crypto;
  if (!c?.getRandomValues) {
    throw new Error('No secure random source: pass one (the app supplies expo-crypto).');
  }
  return c.getRandomValues(new Uint8Array(byteCount));
};

/** No 0/O, 1/I/L: a code read aloud or typed from a TV must not be ambiguous. */
export const ROOM_CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const ROOM_CODE_LENGTH = 4;

export function createRoomCode(random: SecureRandom): string {
  let out = '';
  // Rejection sampling keeps every letter equally likely.
  const limit = 256 - (256 % ROOM_CODE_ALPHABET.length);
  while (out.length < ROOM_CODE_LENGTH) {
    for (const b of random(ROOM_CODE_LENGTH * 2)) {
      if (b < limit && out.length < ROOM_CODE_LENGTH) out += ROOM_CODE_ALPHABET[b % ROOM_CODE_ALPHABET.length];
    }
  }
  return out;
}

/** Uppercases and drops spaces and dashes. Returns null if it cannot be a code. */
export function normalizeRoomCode(input: string): string | null {
  const code = input.trim().toUpperCase().replace(/[\s-]/g, '');
  if (code.length !== ROOM_CODE_LENGTH) return null;
  for (const ch of code) if (!ROOM_CODE_ALPHABET.includes(ch)) return null;
  return code;
}

/** 128 bits as 32 hex characters: unguessable, and safe inside a channel name. */
export function createToken(random: SecureRandom, byteCount = 16): string {
  let out = '';
  for (const b of random(byteCount)) out += b.toString(16).padStart(2, '0');
  return out;
}
