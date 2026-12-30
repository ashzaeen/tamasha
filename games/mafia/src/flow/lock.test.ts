import { describe, expect, it } from 'vitest';
import { IDLE_LOCK_MS, shouldLock } from './lock';

describe('Host lock (spec: Host mode, locks when left idle)', () => {
  it('locks only after the idle time passes', () => {
    expect(shouldLock(0, IDLE_LOCK_MS - 1)).toBe(false);
    expect(shouldLock(0, IDLE_LOCK_MS)).toBe(true);
  });
});
