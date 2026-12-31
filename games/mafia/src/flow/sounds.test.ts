import { describe, expect, it } from 'vitest';
import { REACTIONS } from '../engine';
import { BOARD_SOUNDS, crossedZero, nightSound, onNightSound, reactionSound, setNightSound } from './sounds';

describe('Mafia sounds (DECISIONS #36)', () => {
  it('spec "Table rulings": the discussion alarm fires once, when the clock reaches zero', () => {
    expect(crossedZero(1, 0)).toBe(true);
    expect(crossedZero(0, 0)).toBe(false);
    expect(crossedZero(null, 0)).toBe(false);
    expect(crossedZero(5, 4)).toBe(false);
  });

  it('spec "Player screens": every reaction has a sound on the host phone', () => {
    for (const r of REACTIONS) expect(reactionSound(r)).not.toBeNull();
    expect(reactionSound('nonsense')).toBeNull();
  });

  it('spec "Host screens": the sounds board has labels in both languages', () => {
    expect(BOARD_SOUNDS.length).toBeGreaterThan(3);
    for (const b of BOARD_SOUNDS) {
      expect(b.label.bn.trim()).not.toBe('');
      expect(b.label.en.trim()).not.toBe('');
    }
  });

  it('spec "Table rulings": night sound is on by default and the switch tells listeners', () => {
    expect(nightSound()).toBe(true);
    const seen: boolean[] = [];
    const off = onNightSound((on) => seen.push(on));
    setNightSound(false);
    setNightSound(false);
    setNightSound(true);
    off();
    setNightSound(false);
    expect(seen).toEqual([false, true]);
    setNightSound(true);
  });
});
