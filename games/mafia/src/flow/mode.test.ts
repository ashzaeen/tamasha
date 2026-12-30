import { describe, expect, it } from 'vitest';
import { DEFAULT_MODE, isBuilt } from './mode';

describe('Mode step (spec: Modes; Setup step 1; Build order)', () => {
  it('defaults to one phone with a human host, the stage 1 mode', () => {
    expect(DEFAULT_MODE).toEqual({ phones: 'one-phone', narrator: 'host' });
    expect(isBuilt(DEFAULT_MODE)).toBe(true);
  });
  it('the other three are not playable yet', () => {
    expect(isBuilt({ phones: 'one-phone', narrator: 'app' })).toBe(false);
    expect(isBuilt({ phones: 'own-phones', narrator: 'host' })).toBe(false);
    expect(isBuilt({ phones: 'own-phones', narrator: 'app' })).toBe(false);
  });
});
