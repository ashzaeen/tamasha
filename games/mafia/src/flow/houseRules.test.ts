import { describe, expect, it } from 'vitest';
import { DEFAULT_HOUSE_RULES, type HouseRules } from '../engine';
import { HOUSE_RULE_ROWS, rowsFor, setMinutes, setRule } from './houseRules';

describe('House rules step (spec: House rules)', () => {
  it('covers every house rule; the discussion timer is a stepper', () => {
    const keys = new Set<string>([...HOUSE_RULE_ROWS.map((r) => r.key), 'discussionMinutes']);
    expect([...keys].sort()).toEqual(Object.keys(DEFAULT_HOUSE_RULES).sort());
  });

  it('every row offers its default and has both languages', () => {
    for (const row of HOUSE_RULE_ROWS) {
      expect(row.options.map((o) => o.value), row.key).toContain(DEFAULT_HOUSE_RULES[row.key as keyof HouseRules]);
      for (const t of [row.label, ...row.options.map((o) => o.label)]) {
        expect(t.bn && t.en, row.key).toBeTruthy();
      }
    }
  });

  it("hides the rows marked (everyone's phones) on one phone", () => {
    const onePhone = rowsFor('one-phone').map((r) => r.key);
    expect(onePhone).not.toContain('wills');
    expect(onePhone).not.toContain('masonChat');
    expect(onePhone).not.toContain('mafiaFullChat');
    expect(rowsFor('own-phones').map((r) => r.key)).toContain('wills');
  });

  it('discussion timer stays within 1 to 10 minutes', () => {
    expect(setMinutes(DEFAULT_HOUSE_RULES, 0).discussionMinutes).toBe(1);
    expect(setMinutes(DEFAULT_HOUSE_RULES, 12).discussionMinutes).toBe(10);
    expect(setRule(DEFAULT_HOUSE_RULES, 'startsWith', 'day').startsWith).toBe('day');
  });
});
