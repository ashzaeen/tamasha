import { playerId } from '@tamasha/core';
import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, newGame, type BuiltRoleId, type MafiaSettings, type MafiaState } from '../engine';
import { act } from './game';
import { autoMarkers, EMPTY_NOTES, markersFor, NOTE_MAX, parseNotes, setNote, toggleTag } from './notes';
import { nightLog } from './replay';

const id = (n: number) => playerId(`p${n}`);
function table(roles: BuiltRoleId[]): MafiaState {
  const deck: Partial<Record<BuiltRoleId, number>> = {};
  for (const r of roles) deck[r] = (deck[r] ?? 0) + 1;
  const settings: MafiaSettings = { ...DEFAULT_SETTINGS, setup: { kind: 'custom', roles: deck } };
  return act(newGame(settings, roles.map((_, i) => ({ id: id(i + 1), name: `P${i + 1}` })), deck, roles), { type: 'start' }, 1, 0);
}
const run = (s: MafiaState, ...actions: Parameters<typeof act>[1][]) => actions.reduce((st, a) => act(st, a, 1, 0), s);

// Night 1: the Doctor saves P4, the Detective checks the Goon, the Goon hits P4.
const afterNight = () =>
  run(
    table(['goon', 'doctor', 'detective', 'vanilla-townie', 'vanilla-townie', 'vanilla-townie']),
    { type: 'night-action', actor: id(2), target: id(4) },
    { type: 'night-action', actor: id(3), target: id(1) },
    { type: 'mafia-kill', target: id(4) },
    { type: 'resolve-night' },
  );

describe('Host Notes and Markers (spec: Host mode, Host screens: Notes, Markers)', () => {
  it('keeps one note per player, trims to the limit and drops empty notes', () => {
    let n = setNote(EMPTY_NOTES, id(1), 'claims Doctor');
    expect(n.notes[id(1)]).toBe('claims Doctor');
    n = setNote(n, id(2), 'x'.repeat(NOTE_MAX + 50));
    expect(n.notes[id(2)]).toHaveLength(NOTE_MAX);
    n = setNote(n, id(1), '  ');
    expect(n.notes[id(1)]).toBeUndefined();
  });

  it('toggles the host’s own tags in a fixed order', () => {
    let n = toggleTag(EMPTY_NOTES, id(1), 'suspect');
    n = toggleTag(n, id(1), 'protected');
    expect(n.tags[id(1)]).toEqual(['protected', 'suspect']);
    n = toggleTag(toggleTag(n, id(1), 'protected'), id(1), 'suspect');
    expect(n.tags[id(1)]).toBeUndefined();
  });

  it('fills in protected and checked from the night itself', () => {
    const s = afterNight();
    const auto = autoMarkers(s);
    expect(auto[id(4)]).toEqual(['protected']);
    expect(auto[id(1)]).toEqual(['checked']);
    expect(markersFor(s, toggleTag(EMPTY_NOTES, id(4), 'suspect'), id(4))).toEqual(['protected', 'suspect']);
    expect(markersFor(s, toggleTag(EMPTY_NOTES, id(4), 'protected'), id(4))).toEqual(['protected']);
  });

  it('the automatic log has one page per finished night', () => {
    const s = afterNight();
    const log = nightLog(s, 'en');
    expect(log).toHaveLength(1);
    expect(log[0]!.title).toBe('Night 1');
    expect(log[0]!.lines.join('\n')).toContain('P4');
    expect(nightLog(table(['goon', 'doctor', 'vanilla-townie', 'vanilla-townie', 'vanilla-townie']), 'en')).toEqual([]);
  });

  it('reads saved notes back and drops anything malformed (Saving and reconnecting)', () => {
    expect(parseNotes(null)).toEqual(EMPTY_NOTES);
    expect(parseNotes({ notes: { p1: 'hi', p2: 3 }, tags: { p1: ['lover', 'nope'], p2: 'x' } })).toEqual({ notes: { p1: 'hi' }, tags: { p1: ['lover'] } });
  });
});
