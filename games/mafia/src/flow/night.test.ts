import { playerId } from '@tamasha/core';
import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, newGame, type BuiltRoleId, type MafiaSettings, type MafiaState } from '../engine';
import { act } from './game';
import { callShape, canExecute, dawn, informResult, legalTargets, modesLeft, nightCalls, needsTwo, recordCall } from './night';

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
    s = recordCall(s, det, { target: id(1) }, 5);
    expect(informResult(s, det, 5)).toMatchObject({ kind: 'detective', reads: 'town' });
    const s2 = recordCall(s, det, { target: id(3) }, 5);
    expect(informResult(s2, det, 5)).toMatchObject({ kind: 'detective', reads: 'anti-town' });
  });

  it('a Transporter picks two different players, never themselves (Night resolution order: Redirect)', () => {
    let s = table(['goon', 'transporter', 'vanilla-townie', 'vanilla-townie', 'vanilla-townie']);
    const t = nightCalls(s).find((c) => c.role === 'transporter')!;
    expect(needsTwo(t)).toBe(true);
    expect(legalTargets(s, t)).not.toContain(id(2));
    expect(legalTargets(s, t, { first: id(3) })).toEqual([id(1), id(4), id(5)]);
    s = recordCall(s, t, { target: id(3), second: id(4) }, 1);
    expect(s.choices.secondByActor?.[id(2)]).toBe(id(4));
  });

  it('Jack of All Trades picks one unused power, each once (Town table)', () => {
    let s = table(['goon', 'jack-of-all-trades', 'vanilla-townie', 'vanilla-townie', 'vanilla-townie']);
    const j = nightCalls(s).find((c) => c.role === 'jack-of-all-trades')!;
    expect(callShape(j)).toBe('modal');
    expect(modesLeft(s, j).sort()).toEqual(['block', 'heal', 'investigate', 'kill']);
    s = recordCall(s, j, { target: id(3), mode: 'heal' }, 1);
    expect(s.choices.modeByActor?.[id(2)]).toBe('heal');
  });

  it('the Announcer writes a note with no target and cannot claim (Town table; Table rulings)', () => {
    let s = table(['goon', 'announcer', 'vanilla-townie', 'vanilla-townie', 'vanilla-townie']);
    const a = nightCalls(s).find((c) => c.role === 'announcer')!;
    expect(callShape(a)).toBe('note');
    s = recordCall(s, a, { target: null, text: 'P1 is sus' }, 1);
    expect(s.choices.textByActor?.[id(2)]).toBe('P1 is sus');
    expect(() => recordCall(s, a, { target: null, text: 'I am the Announcer' }, 1)).toThrow();
  });

  it('the Jailor may execute; the Arsonist ignites with no target (Town table; Third Party table)', () => {
    let s = table(['goon', 'jailor', 'arsonist', 'vanilla-townie', 'vanilla-townie', 'vanilla-townie']);
    const jail = nightCalls(s).find((c) => c.role === 'jailor')!;
    expect(callShape(jail)).toBe('jail');
    expect(canExecute(s, jail)).toBe(true);
    const arson = nightCalls(s).find((c) => c.role === 'arsonist')!;
    expect(callShape(arson)).toBe('arson');
    s = recordCall(s, arson, { target: null, execute: true }, 1);
    expect(s.choices.executeByActor?.[id(3)]).toBe(true);
  });

  it('dawn resolves the recorded night and moves to day', () => {
    let s = table(['goon', 'doctor', 'vanilla-townie', 'vanilla-townie', 'vanilla-townie']);
    const calls = nightCalls(s);
    s = recordCall(s, calls.find((c) => c.role === 'doctor')!, { target: id(4) }, 3);
    s = recordCall(s, calls.find((c) => c.role === 'mafia')!, { target: id(4) }, 3);
    s = dawn(s, 3, 0);
    expect(s.phase.kind).toBe('day');
    expect(s.players.every((p) => p.alive)).toBe(true);
  });
});

import { ROLES } from '../engine';
import { WAKE_LINES } from '../lines/night';

describe('Night script lines', () => {
  it('every built role with a night action has its own wake line in both languages', () => {
    for (const def of Object.values(ROLES)) {
      if (def.timing !== 'night') continue;
      const line = WAKE_LINES[def.id];
      expect(line, def.id).toBeDefined();
      expect(line!.bn && line!.en, def.id).toBeTruthy();
    }
  });
});
