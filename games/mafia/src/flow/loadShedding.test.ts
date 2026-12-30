import { playerId } from '@tamasha/core';
import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, mafiaEngine, newGame, type BuiltRoleId, type MafiaSettings, type MafiaState } from '../engine';
import { morningNews } from './day';
import { act } from './game';
import { callCut, canBlackout, canSilentDay, failedPower, isSilentDay, loadSheddingOn, silentDayRolls } from './loadShedding';
import { headlineText } from './news';
import { nightCalls } from './night';
import { nightLog } from './replay';

const id = (n: number) => playerId(`p${n}`);
const ROLES: BuiltRoleId[] = ['goon', 'doctor', 'vanilla-townie', 'vanilla-townie', 'vanilla-townie', 'vanilla-townie'];

function table(loadShedding: boolean): MafiaState {
  const deck: Partial<Record<BuiltRoleId, number>> = {};
  for (const r of ROLES) deck[r] = (deck[r] ?? 0) + 1;
  const settings: MafiaSettings = { ...DEFAULT_SETTINGS, houseRules: { ...DEFAULT_SETTINGS.houseRules, loadShedding }, setup: { kind: 'custom', roles: deck } };
  return act(newGame(settings, ROLES.map((_, i) => ({ id: id(i + 1), name: `P${i + 1}` })), deck, ROLES), { type: 'start' }, 1, 0);
}
const run = (s: MafiaState, ...actions: Parameters<typeof act>[1][]) => actions.reduce((st, a) => act(st, a, 1, 0), s);

describe('Load-shedding events (spec: Drama; Table rulings: load-shedding trigger)', () => {
  it('stays off unless the house rule is on (House rules: off by default)', () => {
    const s = table(false);
    expect(loadSheddingOn(s)).toBe(false);
    expect(canBlackout(s)).toBe(false);
    expect(() => act(s, { type: 'trigger-blackout' }, 1, 0)).toThrow();
  });

  it('the host button cuts one power for the night, once; the host sees which, the table only "lights out"', () => {
    const s0 = table(true);
    expect(canBlackout(s0)).toBe(true);
    const s = act(s0, { type: 'trigger-blackout' }, 1, 0);
    const failed = failedPower(s);
    expect(failed === 'mafia' || failed === 'doctor').toBe(true);
    expect(canBlackout(s)).toBe(false);
    const cut = nightCalls(s).filter((c) => callCut(s, c));
    expect(cut.length).toBeGreaterThan(0);
    expect(cut.every((c) => c.role === failed)).toBe(true);
    // The table's view never names the failed power.
    expect(JSON.stringify(mafiaEngine.view(s, { kind: 'public' }))).not.toMatch(/"blackout":"(mafia|doctor)"/);
  });

  it('a random roll can leave the lights on', () => {
    let empties = 0;
    for (let seed = 1; seed < 40; seed++) {
      const s = act(table(true), { type: 'trigger-blackout', random: true }, seed, 0);
      if (failedPower(s) === null) empties++;
    }
    expect(empties).toBeGreaterThan(0);
    expect(empties).toBeLessThan(39);
  });

  it('the morning paper leads with the blackout and never says whose power failed', () => {
    const s = run(table(true), { type: 'trigger-blackout' }, { type: 'mafia-kill', target: id(3) }, { type: 'resolve-night' });
    const news = morningNews(s);
    expect(news[0]).toEqual({ kind: 'blackout' });
    for (const locale of ['bn', 'en'] as const) {
      for (const ff of [true, false]) {
        const line = headlineText(news[0]!, 0, 1, ff, locale);
        expect(line).toBeTruthy();
        expect(line).not.toMatch(/Doctor|Mafia|ডাক্তার|মাফিয়া/);
      }
    }
  });

  it('a Silent Day is called by day during talk, once, and shows on the public view', () => {
    let s = run(table(true), { type: 'mafia-kill', target: id(3) }, { type: 'resolve-night' });
    expect(s.phase.kind).toBe('day');
    expect(canSilentDay(s)).toBe(true);
    expect(isSilentDay(s)).toBe(false);
    s = act(s, { type: 'trigger-silent-day' }, 1, 0);
    expect(isSilentDay(s)).toBe(true);
    expect(canSilentDay(s)).toBe(false);
    expect(canSilentDay(table(false))).toBe(false);
  });

  it('a random Silent Day rolls the blackout chance', () => {
    expect(silentDayRolls(0)).toBe(true);
    expect(silentDayRolls(0.99)).toBe(false);
  });
});

describe('Load-shedding in the story replay (spec: Drama, Story replay)', () => {
  it('the replay names the power that failed', () => {
    const s = run(table(true), { type: 'trigger-blackout' }, { type: 'mafia-kill', target: id(3) }, { type: 'resolve-night' });
    const lines = nightLog(s, 'en')[0]!.lines;
    expect(lines[0]).toMatch(/^Load-shedding: (Mafia|Doctor)$/);
    expect(nightLog(run(table(true), { type: 'mafia-kill', target: id(3) }, { type: 'resolve-night' }), 'en')[0]!.lines.join()).not.toMatch(/Load-shedding/);
  });
});
