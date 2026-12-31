import { describe, expect, it } from 'vitest';
import { devNames, devRoomText } from './strings';

describe('dev room strings (AGENTS.md: every screen in Bangla and English)', () => {
  const texts = Object.values(devRoomText);
  it('every string has Bangla and English', () => {
    for (const t of texts) {
      expect(t.bn.trim().length).toBeGreaterThan(0);
      expect(t.en.trim().length).toBeGreaterThan(0);
    }
  });
  it('Bangla calls a game গেম, never খেলা', () => {
    for (const t of texts) expect(t.bn).not.toContain('খেলা');
  });
  it('has a default name per phone in both languages', () => {
    expect(devNames.bn.length).toBe(devNames.en.length);
  });
});
