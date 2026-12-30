import { describe, expect, it } from 'vitest';
import { currentIndex, done, markSeen, redeal, startDeal } from './deal';

describe('Dealing on one phone (spec: Dealing on one phone)', () => {
  it('step 1: starts with "Pass to" the first player', () => {
    const s = startDeal(5);
    expect(s.step).toEqual({ kind: 'pass', index: 0, seen: false });
  });

  it('step 3: Done does nothing until the card has been held once', () => {
    const s = startDeal(5);
    expect(done(s)).toBe(s);
    expect(currentIndex(done(markSeen(s)))).toBe(1);
  });

  it('step 5: after the last player the phone goes to the host', () => {
    let s = startDeal(3);
    for (let i = 0; i < 3; i++) s = done(markSeen(s));
    expect(s.step).toEqual({ kind: 'host' });
    expect(currentIndex(s)).toBeNull();
    expect(done(s)).toBe(s);
  });

  it('step 4: redeal starts over from the first player and counts the reshuffle', () => {
    let s = startDeal(5);
    s = done(markSeen(done(markSeen(s))));
    s = redeal(s);
    expect(s.step).toEqual({ kind: 'pass', index: 0, seen: false });
    expect(s.redeals).toBe(1);
  });

  it('refuses an empty table', () => {
    expect(() => startDeal(0)).toThrow();
  });
});
