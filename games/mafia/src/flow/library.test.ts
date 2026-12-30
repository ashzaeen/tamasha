import { describe, expect, it } from 'vitest';
import { DEFAULT_HOUSE_RULES, type CustomCard } from '../engine';
import {
  copySetup,
  deleteSetup,
  EMPTY_LIBRARY,
  fromFile,
  newSetup,
  parseLibrary,
  saveSetup,
  setupChecks,
  SETUP_NAME_MAX,
  summary,
  toFile,
  type SavedSetup,
} from './library';

const host = { phones: 'one-phone', narrator: 'host' } as const;
const app = { phones: 'one-phone', narrator: 'app' } as const;

describe('Setup library (spec: Setup library)', () => {
  it('make your own: name, player count, role counts from Party; saved on the phone, newest first', () => {
    const a = newSetup('a', '  Friday   night ', 7);
    expect(a.name).toBe('Friday night');
    expect(summary(a)).toEqual({ name: 'Friday night', players: 7, cards: 7 });
    const lib = saveSetup(saveSetup(EMPTY_LIBRARY, a), newSetup('b', 'Office', 9));
    expect(lib.setups.map((s) => s.id)).toEqual(['b', 'a']);
    expect(newSetup('c', 'x'.repeat(99), 5).name).toHaveLength(SETUP_NAME_MAX);
  });

  it('edit replaces in place; copy sits after the original; delete removes', () => {
    let lib = saveSetup(saveSetup(EMPTY_LIBRARY, newSetup('a', 'A', 5)), newSetup('b', 'B', 6));
    lib = saveSetup(lib, { ...lib.setups[1]!, name: 'A2' });
    expect(lib.setups.map((s) => s.name)).toEqual(['B', 'A2']);
    lib = copySetup(lib, 'b', 'b2', '(copy)');
    expect(lib.setups.map((s) => [s.id, s.name])).toEqual([['b', 'B'], ['b2', 'B (copy)'], ['a', 'A2']]);
    expect(deleteSetup(lib, 'b').setups.map((s) => s.id)).toEqual(['b2', 'a']);
    expect(copySetup(lib, 'nope', 'z', 'x')).toBe(lib);
  });

  it('checks block a setup that does not fit the player count or the mode, and say why (Checks)', () => {
    const s = newSetup('a', 'A', 7);
    expect(setupChecks(s, 7, host)).toEqual([]);
    expect(setupChecks(s, 8, host)).toContainEqual({ code: 'wrong-table', players: 7, table: 8 });
    const jail: SavedSetup = { ...s, players: 5, roles: { goon: 1, jailor: 1, 'vanilla-townie': 3 } };
    expect(setupChecks(jail, 5, host)).toEqual([]);
    expect(setupChecks(jail, 5, app)).toContainEqual({ code: 'not-in-mode', roles: ['jailor'] });
    expect(setupChecks({ ...s, roles: { 'vanilla-townie': 7 } }, 7, host).map((p) => p.code)).toContain('no-mafia');
  });

  it('a file holds role counts, limits, house rules and custom cards, and imports with a fresh id (Download as a file; Import)', () => {
    const card: CustomCard = {
      id: 'custom:auntie',
      name: { bn: 'খালা', en: 'Auntie' },
      description: { bn: 'সব জানে।', en: 'Knows everything.' },
      team: 'town',
      power: { kind: 'ready', role: 'detective' },
    };
    const s: SavedSetup = { ...newSetup('a', 'With Auntie', 5), roles: { goon: 1, 'custom:auntie': 1, 'vanilla-townie': 3 } as SavedSetup['roles'], rules: { ...DEFAULT_HOUSE_RULES, lastWords: false }, customCards: [card] };
    const text = toFile(s);
    expect(text).not.toContain('"id": "a"');
    const back = fromFile(text, 'new');
    expect(back).toEqual({ ok: true, setup: { ...s, id: 'new' } });
  });

  it('import rejects junk with a reason and fills house rules a file does not have', () => {
    expect(fromFile('not json', 'x')).toEqual({ ok: false, reason: 'not-json' });
    expect(fromFile('{"kind":"other"}', 'x')).toEqual({ ok: false, reason: 'not-a-setup' });
    expect(fromFile(JSON.stringify({ kind: 'tamasha.mafia.setup', version: 99, setup: {} }), 'x')).toEqual({ ok: false, reason: 'newer-version' });
    expect(fromFile(JSON.stringify({ kind: 'tamasha.mafia.setup', version: 1, setup: { name: 'n', players: 5, roles: { goon: -1 } } }), 'x')).toEqual({ ok: false, reason: 'bad-roles' });
    const old = fromFile(JSON.stringify({ kind: 'tamasha.mafia.setup', version: 1, setup: { name: 'n', players: 5, roles: { goon: 1 }, rules: { lastWords: false, made: 'up', discussionMinutes: 'x' } } }), 'x');
    expect(old.ok && old.setup.rules).toEqual({ ...DEFAULT_HOUSE_RULES, lastWords: false });
  });

  it('the stored library survives a round trip and drops broken entries', () => {
    const lib = saveSetup(EMPTY_LIBRARY, newSetup('a', 'A', 5));
    expect(parseLibrary(JSON.stringify(lib))).toEqual(lib);
    expect(parseLibrary(JSON.stringify({ setups: [{ id: 'x' }, ...lib.setups] }))).toEqual(lib);
    expect(parseLibrary('junk')).toEqual(EMPTY_LIBRARY);
    expect(parseLibrary(null)).toEqual(EMPTY_LIBRARY);
  });
});
