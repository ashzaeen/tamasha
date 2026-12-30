import { playerId } from '@tamasha/core';
import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, newGame, type BuiltRoleId, type MafiaSettings, type MafiaState } from '../engine';
import { act } from './game';
import { addGame, EMPTY_HANGOUT, parseHangout, standings } from './hangout';

const id = (n: number) => playerId(`p${n}`);
function finished(names: string[]): MafiaState {
  const roles: BuiltRoleId[] = ['goon', 'doctor', 'vanilla-townie', 'vanilla-townie', 'vanilla-townie'];
  const deck: Partial<Record<BuiltRoleId, number>> = {};
  for (const r of roles) deck[r] = (deck[r] ?? 0) + 1;
  const settings: MafiaSettings = { ...DEFAULT_SETTINGS, setup: { kind: 'custom', roles: deck } };
  let s = act(newGame(settings, roles.map((_, i) => ({ id: id(i + 1), name: names[i]! })), deck, roles), { type: 'start' }, 1, 0);
  // Night 1 the Goon kills the Doctor; day 1 the Goon is voted out: Town wins.
  for (const a of [{ type: 'mafia-kill', target: id(2) }, { type: 'resolve-night' }, { type: 'start-vote' }, { type: 'vote-out', target: id(1) }, { type: 'confirm-vote-out' }] as const) s = act(s, a, 1, 0);
  return s;
}

describe('Night scoreboard across a hangout (spec: Across a hangout)', () => {
  it('each member of the winning side gets a point, dead or alive', () => {
    const h = addGame(EMPTY_HANGOUT, finished(['Rony', 'Mitu', 'Bappi', 'Nila', 'Tuli']));
    expect(h.games).toBe(1);
    expect(h.totals['mitu']).toEqual({ name: 'Mitu', score: 1 }); // dead Doctor still scores
    expect(h.totals['rony']).toEqual({ name: 'Rony', score: 0 });
  });

  it('adds up across games by name, ignoring case', () => {
    let h = addGame(EMPTY_HANGOUT, finished(['Rony', 'Mitu', 'Bappi', 'Nila', 'Tuli']));
    h = addGame(h, finished(['Tuli', 'MITU', 'Bappi', 'Nila', 'Rony']));
    expect(h.totals['mitu']!.score).toBe(2);
    expect(h.totals['tuli']!.score).toBe(1);
    // Bappi, Mitu and Nila were Town both times: tied on 2, then by name.
    expect(standings(h).slice(0, 3).map((r) => [r.name, r.score])).toEqual([['Bappi', 2], ['MITU', 2], ['Nila', 2]]);
  });

  it('reads back what it saved and ignores junk', () => {
    const h = addGame(EMPTY_HANGOUT, finished(['A', 'B', 'C', 'D', 'E']));
    expect(parseHangout(JSON.stringify(h))).toEqual(h);
    expect(parseHangout('nope')).toEqual(EMPTY_HANGOUT);
  });
});
