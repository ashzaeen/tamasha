import { describe, expect, it } from 'vitest';
import { dayPart, greeting } from './greeting';
import { artWords, cardCopy, lines, words } from './strings';

/** Walks any nested structure and returns every { bn, en } pair in it. */
function allTexts(value: unknown, out: { bn: unknown; en: unknown }[] = []): { bn: unknown; en: unknown }[] {
  if (value && typeof value === 'object') {
    if ('bn' in value && 'en' in value) out.push(value as { bn: unknown; en: unknown });
    else for (const v of Object.values(value)) allTexts(v, out);
  }
  return out;
}

describe('home strings (AGENTS.md: every string in Bangla and English)', () => {
  const texts = allTexts({ words, lines, cardCopy });

  it('finds the strings', () => {
    expect(texts.length).toBeGreaterThan(60);
  });

  it('every string has non-empty Bangla and English', () => {
    for (const t of texts) {
      expect(typeof t.bn === 'string' && t.bn.trim().length > 0, JSON.stringify(t)).toBe(true);
      expect(typeof t.en === 'string' && t.en.trim().length > 0, JSON.stringify(t)).toBe(true);
    }
  });

  it('Bangla copy calls a game গেম, never খেলা', () => {
    for (const t of texts) expect(String(t.bn)).not.toContain('খেলা');
  });

  it('art words follow the language', () => {
    expect(artWords('bn').noPosters).toBe('এখানে পোস্টার লাগাবেন না');
    expect(artWords('en').noPosters).toBe('NO POSTERS');
    expect(artWords('en').en).toBe(true);
  });
});

describe('time-of-day hello (home mock, crow greeting)', () => {
  it('late night before 5am', () => {
    expect(dayPart(0)).toBe('late');
    expect(dayPart(4)).toBe('late');
  });
  it('morning from 5 until noon', () => {
    expect(dayPart(5)).toBe('morning');
    expect(dayPart(11)).toBe('morning');
  });
  it('afternoon from noon until 6pm', () => {
    expect(dayPart(12)).toBe('afternoon');
    expect(dayPart(17)).toBe('afternoon');
  });
  it('evening from 6pm', () => {
    expect(dayPart(18)).toBe('evening');
    expect(dayPart(23)).toBe('evening');
  });
  it('says the matching line', () => {
    expect(greeting(20).bn).toBe('আড্ডা জমুক। কে কে আছো?');
    expect(greeting(2).en).toBe('Late night adda? No sleep?');
  });
});
