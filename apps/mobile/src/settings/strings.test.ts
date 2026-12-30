import { describe, expect, it } from 'vitest';
import { settingsText } from './strings';

describe('settings strings (AGENTS.md: every screen in Bangla and English)', () => {
  const texts = Object.values(settingsText);
  it('every string has Bangla and English', () => {
    for (const t of texts) {
      expect(t.bn.trim().length).toBeGreaterThan(0);
      expect(t.en.trim().length).toBeGreaterThan(0);
    }
  });
  it('Bangla calls a game গেম, never খেলা', () => {
    for (const t of texts) expect(t.bn).not.toContain('খেলা');
  });
  it('the family help says own cards are never filtered (PRD Customization)', () => {
    expect(settingsText.familyHelp.en).toMatch(/Cards you made always stay/);
  });
});
