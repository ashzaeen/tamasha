import { describe, expect, it } from 'vitest';
import { DEFAULT_MODE, isBuilt } from './mode';

describe('Mode step (spec: Modes; Setup step 1; Build order)', () => {
  it('defaults to one phone with a human host, the stage 1 mode', () => {
    expect(DEFAULT_MODE).toEqual({ phones: 'one-phone', narrator: 'host' });
    expect(isBuilt(DEFAULT_MODE)).toBe(true);
  });
  it('one phone with the app narrating is playable (stage 2); everyone\'s phones are not yet', () => {
    expect(isBuilt({ phones: 'one-phone', narrator: 'app' })).toBe(true);
    expect(isBuilt({ phones: 'own-phones', narrator: 'host' })).toBe(false);
    expect(isBuilt({ phones: 'own-phones', narrator: 'app' })).toBe(false);
  });
  it('everyone\'s phones, with a human host (stage 3) or the app narrating (stage 4), once the app can open a room (DECISIONS #1)', () => {
    expect(isBuilt({ phones: 'own-phones', narrator: 'host' }, true)).toBe(true);
    expect(isBuilt({ phones: 'own-phones', narrator: 'app' }, true)).toBe(true);
    expect(isBuilt({ phones: 'own-phones', narrator: 'app' }, false)).toBe(false);
  });
});
