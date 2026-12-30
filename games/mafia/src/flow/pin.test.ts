import { describe, expect, it } from 'vitest';
import { cleanPin, isValidPin, pinMatches } from './pin';

describe('Host PIN (spec: Setup step 4, Host mode)', () => {
  it('keeps four digits only', () => {
    expect(cleanPin('12a3-45')).toBe('1234');
    expect(cleanPin('১২৩৪')).toBe('1234');
  });
  it('accepts exactly four digits', () => {
    expect(isValidPin('1234')).toBe(true);
    expect(isValidPin('123')).toBe(false);
  });
  it('unlocks only with the same PIN', () => {
    expect(pinMatches('2580', '2580')).toBe(true);
    expect(pinMatches('2580', '2581')).toBe(false);
    expect(pinMatches('', '')).toBe(false);
  });
});
