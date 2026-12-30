import { playerId } from '@tamasha/core';
import { describe, expect, it } from 'vitest';
import { AWARDS_FAMILY, AWARDS_FULL, NEWS_FAMILY, NEWS_FULL } from '../lines/news';
import { awardTitle, headlineText } from './news';

const death = { kind: 'death', player: playerId('p1'), name: 'Rina', revealed: null } as const;

describe('Morning newspaper (spec: Drama, Morning newspaper; Table rulings: headlines and awards follow Family friendly)', () => {
  it('every headline and award exists in both languages, death lines carry the name, and Bangla never says খেলা', () => {
    for (const set of [NEWS_FAMILY, NEWS_FULL]) {
      for (const pool of [set.death, set.nobodyDied, set.quiet, set.blackout]) {
        expect(pool.length).toBeGreaterThan(0);
        for (const t of pool) {
          expect(t.bn.trim() && t.en.trim()).toBeTruthy();
          expect(t.bn).not.toMatch(/খেলা/);
        }
      }
      for (const t of set.death) expect(t.bn.includes('{name}') && t.en.includes('{name}')).toBe(true);
    }
    for (const set of [AWARDS_FAMILY, AWARDS_FULL]) for (const t of Object.values(set)) expect(t.bn && t.en).toBeTruthy();
  });

  it('Family friendly headlines come from the family set and never mention killing', () => {
    for (let n = 0; n < 8; n++) {
      const line = headlineText(death, 0, n, true, 'en');
      expect(line).toContain('Rina');
      expect(line).not.toMatch(/kill|dead|died|body|done in/i);
      expect(NEWS_FAMILY.death.map((t) => t.en.replace('{name}', 'Rina'))).toContain(line);
    }
    expect(NEWS_FULL.death.map((t) => t.en.replace('{name}', 'Rina'))).toContain(headlineText(death, 0, 1, false, 'en'));
  });

  it('the same night and place always give the same line; a Doctor save says only that nobody died (Table rulings: Doctor save)', () => {
    expect(headlineText(death, 1, 3, false, 'bn')).toBe(headlineText(death, 1, 3, false, 'bn'));
    const saved = headlineText({ kind: 'nobody-died' }, 0, 2, true, 'en');
    expect(saved).toMatch(/Nobody died|Full attendance/);
    expect(saved).not.toMatch(/Doctor/);
  });

  it('award titles follow the switch', () => {
    expect(awardTitle('best-liar', true, 'en')).toBe('Best poker face');
    expect(awardTitle('best-liar', false, 'en')).toBe('Best liar');
    expect(awardTitle('first-to-die', false, 'bn')).toBe('সবার আগে খতম');
  });
});
