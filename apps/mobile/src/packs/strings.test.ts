import { describe, expect, it } from 'vitest';
import { packsText } from './strings';

describe('packs strings (AGENTS.md: every screen in Bangla and English)', () => {
  const texts = Object.values(packsText).flatMap((v) => (Array.isArray(v) ? v : [v])) as { bn: string; en: string }[];
  it('every string has Bangla and English', () => {
    for (const t of texts) {
      expect(t.bn.trim().length).toBeGreaterThan(0);
      expect(t.en.trim().length).toBeGreaterThan(0);
    }
  });
  it('Bangla calls a game গেম, never খেলা', () => {
    for (const t of texts) expect(t.bn).not.toContain('খেলা');
  });
});
