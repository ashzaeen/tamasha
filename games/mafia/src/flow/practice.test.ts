import { describe, expect, it } from 'vitest';
import { PRACTICE_LINES } from '../lines/practice';
import { morningNews } from './day';
import { coachText, practiceRound, PRACTICE_STEP_SECONDS } from './practice';

describe('Practice game (spec: Beginners, "a two-minute guided round")', () => {
  const steps = practiceRound('en');

  it('fits in two minutes', () => {
    expect(steps.length * PRACTICE_STEP_SECONDS).toBeLessThanOrEqual(120);
  });

  it('plays through the real engine: the Doctor save means nobody died, and the vote wins it for the Town', () => {
    const morning = steps.find((s) => s.id === 'morning')!.state;
    expect(morningNews(morning)).toEqual([{ kind: 'nobody-died' }]);
    expect(morning.players.every((p) => p.alive)).toBe(true);
    const end = steps.at(-1)!.state;
    expect(end.phase.kind).toBe('over');
    expect(end.outcome?.result).toBe('town');
  });

  it('the Detective reads the Mafia as Mafia (Table rulings: Detective result)', () => {
    const morning = steps.find((s) => s.id === 'morning')!.state;
    const result = morning.nights[0]!.results.find((r) => r.kind === 'detective');
    expect(result).toMatchObject({ kind: 'detective', reads: 'anti-town' });
  });

  it('every coach line exists in both languages, fills every name, and Bangla never says খেলা', () => {
    for (const [id, l] of Object.entries(PRACTICE_LINES)) {
      for (const t of [l.title, l.coach]) {
        expect(t.bn.trim() && t.en.trim(), id).toBeTruthy();
        expect(t.bn).not.toMatch(/খেলা/);
      }
    }
    for (const locale of ['bn', 'en'] as const) {
      for (const step of practiceRound(locale)) {
        const { title, coach } = coachText(step, locale);
        expect(title + coach).not.toMatch(/[{}]/);
      }
    }
    expect(coachText(practiceRound('bn')[1]!, 'bn').coach).toContain('তুহিন');
  });
});
