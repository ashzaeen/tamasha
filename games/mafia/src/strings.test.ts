import { describe, expect, it } from 'vitest';
import { num, numberedName, playerCountLabel, s } from './strings';

describe('Mafia strings', () => {
  it('every string has Bangla and English (AGENTS.md: both languages)', () => {
    for (const [key, text] of Object.entries(s)) {
      expect(text.bn.trim(), key).not.toBe('');
      expect(text.en.trim(), key).not.toBe('');
    }
  });
  it('Bangla copy never calls a game খেলা', () => {
    for (const text of Object.values(s)) expect(text.bn).not.toMatch(/খেলা/);
  });
  it('shows numbers in the reader digits', () => {
    expect(num(12, 'bn')).toBe('১২');
    expect(num(12, 'en')).toBe('12');
    expect(numberedName(2, 'bn')).toBe('প্লেয়ার ৩');
    expect(numberedName(2, 'en')).toBe('Player 3');
    expect(playerCountLabel(7, 'en')).toBe('7 players');
  });
});
