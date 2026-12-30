import { playerId } from '@tamasha/core';
import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, newGame, type BuiltRoleId, type MafiaSettings, type MafiaState } from '../engine';
import { act } from './game';
import { dawn, informResult, legalTargets, nightCalls, needsTwo, recordCall } from './night';

const id = (n: number) => playerId(`p${n}`);

function table(roles: BuiltRoleId[], rules: Partial<MafiaSettings['houseRules']> = {}): MafiaState {
  const deck: Partial<Record<BuiltRoleId, number>> = {};
  for (const r of roles) deck[r] = (deck[r] ?? 0) + 1;
  const settings: MafiaSettings = { ...DEFAULT_SETTINGS, houseRules: { ...DEFAULT_SETTINGS.houseRules, ...rules }, setup: { kind: 'custom', roles: deck } };
  const players = roles.map((_, i) => ({ id: id(i + 1), name: `P${i + 1}` }));
  return act(newGame(settings, players, deck, roles), { type: 'start' }, 1, 0);
}

describe('Host night script (spec: Screen flows 5, Night resolution order)', () => {
  it('wakes roles in the night resolution order, Mafia as one call', () => {
    const s = table(['godfather', 'goon', 'doctor', 'detective', 'chatterbox', 'vanilla-townie']);
    expect(nightCalls(s).map((c) => c.role)).toEqual(['chatterbox', 'doctor', 'mafia', 'detective']);
  });

  it('still calls a dead role, as a fake pause (Table rulings: Dead roles)', () => {
    let s = table(['goon', 'doctor', 'detective', 'vanilla-townie', 'vanilla-townie']);
    s = act(s, { type: 'host-eliminate', player: id(2) }, 1, 0);
    const doctor = nightCalls(s).find((c) => c.role === 'doctor');
    expect(doctor).toEqual({ kind: 'fake', role: 'doctor' });
  });

  it('night 1 with the Mafia kill off is a fake call (House rules)', () => {
    const s = table(['goon', 'doctor', 'vanilla-townie', 'vanilla-townie', 'vanilla-townie'], { nightOneKill: false });
    expect(nightCalls(s).find((c) => c.role === 'mafia')?.kind).toBe('fake');
  });

  it('offers only picks the engine allows: the Mafia never target their own', () => {
    const s = table(['godfather', 'goon', 'doctor', 'vanilla-townie', 'vanilla-townie']);
    const mafia = nightCalls(s).find((c) => c.role === 'mafia')!;
    expect(legalTargets(s, mafia)).toEqual([id(3), id(4), id(5)]);
  });

  it('signals the Detective result right after the pick: the Godfather reads Town, a Goon Anti-Town (Mafia table; Table rulings)', () => {
    let s = table(['godfather', 'detective', 'goon', 'vanilla-townie', 'vanilla-townie']);
    const det = nightCalls(s).find((c) => c.role === 'detective')!;
    s = recordCall(s, det, id(1), 5);
    expect(informResult(s, det, 5)).toMatchObject({ kind: 'detective', reads: 'town' });
    const s2 = recordCall(s, det, id(3), 5);
    expect(informResult(s2, det, 5)).toMatchObject({ kind: 'detective', reads: 'anti-town' });
  });

  it('a Transporter picks two different players, never themselves (Night resolution order: Redirect)', () => {
    let s = table(['goon', 'transporter', 'vanilla-townie', 'vanilla-townie', 'vanilla-townie']);
    const t = nightCalls(s).find((c) => c.role === 'transporter')!;
    expect(needsTwo(t)).toBe(true);
    expect(legalTargets(s, t)).not.toContain(id(2));
    expect(legalTargets(s, t, id(3))).toEqual([id(1), id(4), id(5)]);
    s = recordCall(s, t, id(3), 1, id(4));
    expect(s.choices.secondByActor?.[id(2)]).toBe(id(4));
  });

  it('dawn resolves the recorded night and moves to day', () => {
    let s = table(['goon', 'doctor', 'vanilla-townie', 'vanilla-townie', 'vanilla-townie']);
    const calls = nightCalls(s);
    s = recordCall(s, calls.find((c) => c.role === 'doctor')!, id(4), 3);
    s = recordCall(s, calls.find((c) => c.role === 'mafia')!, id(4), 3);
    s = dawn(s, 3, 0);
    expect(s.phase.kind).toBe('day');
    expect(s.players.every((p) => p.alive)).toBe(true);
  });
});
