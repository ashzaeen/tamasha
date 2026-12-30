import { describe, expect, it } from 'vitest';
import { roundLabel } from './copy';

// Spec, "Ending and edge cases": tied leaders play a sudden-death round.
describe('round label', () => {
  it('says the round number in each language', () => {
    expect(roundLabel({ roundNumber: 4, suddenDeath: null, phase: 'submitting' }, 'en')).toBe('Round 4');
    expect(roundLabel({ roundNumber: 4, suddenDeath: null, phase: 'submitting' }, 'bn')).toBe('রাউন্ড ৪');
  });
  it('says sudden death while the tie-break round is played', () => {
    for (const phase of ['submitting', 'reveal', 'pick', 'vote']) {
      expect(roundLabel({ roundNumber: 6, suddenDeath: ['a', 'b'], phase }, 'en')).toBe('Sudden death');
    }
    expect(roundLabel({ roundNumber: 6, suddenDeath: ['a', 'b'], phase: 'pick' }, 'bn')).toBe('সাডেন ডেথ');
  });
  it('keeps the round number on the result that announces the tie', () => {
    expect(roundLabel({ roundNumber: 5, suddenDeath: ['a', 'b'], phase: 'result' }, 'en')).toBe('Round 5');
  });
});
