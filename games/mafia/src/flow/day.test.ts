import { playerId } from '@tamasha/core';
import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, newGame, type BuiltRoleId, type MafiaSettings, type MafiaState } from '../engine';
import { clock, morningNews, proxyFor, revealedCard, secondsLeft, unrevealedMayors, voteFacts } from './day';
import { act } from './game';

const id = (n: number) => playerId(`p${n}`);

function table(roles: BuiltRoleId[], rules: Partial<MafiaSettings['houseRules']> = {}): MafiaState {
  const deck: Partial<Record<BuiltRoleId, number>> = {};
  for (const r of roles) deck[r] = (deck[r] ?? 0) + 1;
  const settings: MafiaSettings = { ...DEFAULT_SETTINGS, houseRules: { ...DEFAULT_SETTINGS.houseRules, ...rules }, setup: { kind: 'custom', roles: deck } };
  return act(newGame(settings, roles.map((_, i) => ({ id: id(i + 1), name: `P${i + 1}` })), deck, roles), { type: 'start' }, 1, 0);
}
const run = (s: MafiaState, ...actions: Parameters<typeof act>[1][]) => actions.reduce((st, a) => act(st, a, 1, 0), s);

describe('Day on one phone (spec: Day, Voting, Screen flows 6-8)', () => {
  it('morning news names the night death and hides the card by default (House rules: reveal off)', () => {
    const s = run(table(['goon', 'doctor', 'vanilla-townie', 'vanilla-townie', 'vanilla-townie', 'vanilla-townie']), { type: 'mafia-kill', target: id(3) }, { type: 'resolve-night' });
    expect(morningNews(s)).toEqual([{ kind: 'death', player: id(3), name: 'P3', revealed: null }]);
  });

  it('a Doctor save reads only as "nobody died" (Table rulings: Doctor save)', () => {
    let s = table(['goon', 'doctor', 'vanilla-townie', 'vanilla-townie', 'vanilla-townie']);
    s = run(s, { type: 'night-action', actor: id(2), target: id(3) }, { type: 'mafia-kill', target: id(3) }, { type: 'resolve-night' });
    expect(morningNews(s)).toEqual([{ kind: 'nobody-died' }]);
  });

  it('shows the card when the house rule reveals dead cards', () => {
    const s = run(table(['goon', 'doctor', 'vanilla-townie', 'vanilla-townie', 'vanilla-townie', 'vanilla-townie'], { revealDeadCard: true }), { type: 'mafia-kill', target: id(2) }, { type: 'resolve-night' });
    expect(morningNews(s)[0]).toMatchObject({ kind: 'death', revealed: 'doctor' });
    expect(revealedCard(s, id(2))).toBe('doctor');
  });

  it('majority is more than half the votes that can be cast; a revealed Mayor counts 2 (Voting)', () => {
    let s = run(table(['goon', 'mayor', 'vanilla-townie', 'vanilla-townie', 'vanilla-townie', 'vanilla-townie']), { type: 'mafia-kill', target: null }, { type: 'resolve-night' });
    expect(voteFacts(s)).toEqual({ total: 6, majority: 4, extra: [], barred: [] });
    expect(unrevealedMayors(s)).toEqual([id(2)]);
    s = run(s, { type: 'reveal-mayor', player: id(2) });
    expect(voteFacts(s)).toEqual({ total: 7, majority: 4, extra: [{ player: id(2), weight: 2, secret: false }], barred: [] });
    expect(unrevealedMayors(s)).toEqual([]);
  });

  it('reminds the host who cannot vote and of a secret Hammerer vote (Screen flows: Vote; Mafia table: Hammerer)', () => {
    let s = table(['silencer', 'hammerer', 'vanilla-townie', 'vanilla-townie', 'vanilla-townie', 'vanilla-townie']);
    s = run(s, { type: 'night-action', actor: id(1), target: id(3) }, { type: 'mafia-kill', target: null }, { type: 'resolve-night' });
    const f = voteFacts(s);
    expect(f.barred).toEqual([{ player: id(3), mark: 'silenced' }]);
    expect(f.extra).toEqual([{ player: id(2), weight: 2, secret: true }]);
    // 6 alive, one silenced; the Hammerer counts two: 1 + 2 + 3 = 6 votes, majority 4.
    expect(f.total).toBe(6);
    expect(f.majority).toBe(4);
  });

  it('offers the Proxy only when one is alive with a use left (Day step 5)', () => {
    const s = run(table(['goon', 'proxy', 'vanilla-townie', 'vanilla-townie', 'vanilla-townie']), { type: 'mafia-kill', target: null }, { type: 'resolve-night' });
    expect(proxyFor(s, id(3))).toBe(id(2));
    expect(proxyFor(s, id(2))).toBeNull();
  });

  it('a game that starts with day has no paper on day one (House rules: Game starts with)', () => {
    expect(morningNews(table(['goon', 'doctor', 'vanilla-townie', 'vanilla-townie', 'vanilla-townie'], { startsWith: 'day' }))).toEqual([]);
  });

  it('formats the discussion timer', () => {
    expect(secondsLeft(180_000, 0)).toBe(180);
    expect(secondsLeft(0, 5)).toBe(0);
    expect(clock(185)).toBe('3:05');
  });
});
