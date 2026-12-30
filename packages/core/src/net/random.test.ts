import { describe, expect, it } from 'vitest';
import { createRoomCode, createToken, normalizeRoomCode, ROOM_CODE_ALPHABET, ROOM_CODE_LENGTH } from './random';
import { buildJoinLink, parseRoomKey } from './protocol';
import { testRandom } from './test-helpers';

describe('room codes', () => {
  it('are short, readable and never use lookalike characters', () => {
    const r = testRandom(3);
    for (let i = 0; i < 200; i++) {
      const code = createRoomCode(r);
      expect(code).toHaveLength(ROOM_CODE_LENGTH);
      for (const ch of code) expect(ROOM_CODE_ALPHABET).toContain(ch);
      expect(code).not.toMatch(/[01OIL]/);
    }
  });
  it('normalise typed input and refuse nonsense', () => {
    expect(normalizeRoomCode(' k7-m2 ')).toBe('K7M2');
    expect(normalizeRoomCode('abc')).toBeNull();
    expect(normalizeRoomCode('AB0C')).toBeNull();
  });
  it('make 128-bit hex tokens', () => {
    expect(createToken(testRandom(1))).toMatch(/^[0-9a-f]{32}$/);
  });
});

describe('join links', () => {
  it('carry the room key in the fragment, never the query', () => {
    const link = buildJoinLink('https://example.test/', { code: 'K7M2', roomKey: 'ab'.repeat(16) });
    expect(link).toBe(`https://example.test/join/K7M2#k=${'ab'.repeat(16)}`);
    expect(parseRoomKey(link.slice(link.indexOf('#')))).toBe('ab'.repeat(16));
  });
  it('work without a key', () => {
    expect(buildJoinLink('https://x.test', { code: 'K7M2' })).toBe('https://x.test/join/K7M2');
    expect(parseRoomKey('')).toBeUndefined();
    expect(parseRoomKey('#k=zz')).toBeUndefined();
  });
});
