import { playerId } from '@tamasha/core';
import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, newGame, type BuiltRoleId, type MafiaSettings, type MafiaState } from '../engine';
import { act } from './game';
import { nightCalls } from './night';
import { beginTurn, startNarratedNight } from './narrator';
import { dayPlaceFor, narratedPlaceFor, nightPlaceFor, parsePlace, type Place } from './place';
import { parseSave, SAVE_VERSION, serialize } from './save';

const id = (n: number) => playerId(`p${n}`);
function table(roles: BuiltRoleId[]): MafiaState {
  const deck: Partial<Record<BuiltRoleId, number>> = {};
  for (const r of roles) deck[r] = (deck[r] ?? 0) + 1;
  const settings: MafiaSettings = { ...DEFAULT_SETTINGS, setup: { kind: 'custom', roles: deck } };
  return act(newGame(settings, roles.map((_, i) => ({ id: id(i + 1), name: `P${i + 1}` })), deck, roles), { type: 'start' }, 1, 0);
}
const night1 = () => table(['goon', 'doctor', 'detective', 'vanilla-townie', 'vanilla-townie']);

describe('Resume lands on the same call and keeps the timer (spec: Saving and reconnecting)', () => {
  it('a night place is used only for the night it was saved in', () => {
    const s = night1();
    const place: Place = { kind: 'night', night: 1, calls: nightCalls(s), at: { kind: 'call', index: 1 } };
    expect(nightPlaceFor(place, s)).toBe(place);
    expect(nightPlaceFor({ ...place, night: 2 }, s)).toBeNull();
    expect(nightPlaceFor({ ...place, at: { kind: 'call', index: 99 } }, s)).toBeNull();
    expect(dayPlaceFor(place, s)).toBeNull();
  });

  it('a day place keeps the headline and the timer end for that day only', () => {
    const s = act(night1(), { type: 'resolve-night' }, 1, 0);
    const place: Place = { kind: 'day', day: 1, headline: 1, endsAt: 123_000 };
    expect(dayPlaceFor(place, s)).toBe(place);
    expect(dayPlaceFor({ ...place, day: 2 }, s)).toBeNull();
    expect(nightPlaceFor(place, s)).toBeNull();
  });

  it('survives a save round trip and rejects junk', () => {
    const s = night1();
    const place: Place = { kind: 'night', night: 1, calls: nightCalls(s), at: { kind: 'result', index: 2 } };
    const save = parseSave(serialize({ version: SAVE_VERSION, draft: { names: [], numbered: false, count: 5 } as never, preset: 'party', rules: s.settings.houseRules, pin: '1234', game: s, step: { kind: 'play' }, nightSeed: 7, place }));
    expect(parsePlace(save?.place)).toEqual(place);
    expect(parsePlace({ kind: 'day', day: 1, headline: 0, endsAt: null })).toEqual({ kind: 'day', day: 1, headline: 0, endsAt: null });
    expect(parsePlace({ kind: 'night', night: 1, calls: [], at: { kind: 'call' } })).toBeNull();
    expect(parsePlace({ kind: 'day', day: 'x' })).toBeNull();
    expect(parsePlace(undefined)).toBeNull();
  });

  it('an app-narrated night resumes at the same player, never mid-turn (Saving and reconnecting; hidden information)', () => {
    const s = night1();
    const open = beginTurn({ ...startNarratedNight(s), index: 2 });
    const place: Place = { kind: 'narrated', night: 1, stage: 'round', narrated: open };
    const back = narratedPlaceFor(parsePlace(JSON.parse(JSON.stringify(place))), s);
    expect(back?.narrated).toMatchObject({ round: 'act', index: 2, stage: 'pass' });
    expect(back?.stage).toBe('round');
    expect(narratedPlaceFor({ ...place, night: 2 }, s)).toBeNull();
    expect(narratedPlaceFor({ ...place, narrated: { ...open, index: 9 } }, s)).toBeNull();
    expect(nightPlaceFor(place, s)).toBeNull();
    expect(parsePlace({ kind: 'narrated', night: 1, stage: 'nap', narrated: open })).toBeNull();
    expect(parsePlace({ kind: 'narrated', night: 1, stage: 'round', narrated: { ...open, round: 'x' } })).toBeNull();
  });
});
