import { playerId } from '@tamasha/core';
import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, mafiaEngine, newGame, type BuiltRoleId, type MafiaPlayerView, type MafiaSettings } from '../engine';
import { act } from './game';
import { turnActions, turnFromView, turnReady } from './narrator';
import { legalTargets, nightCalls, recordCall } from './night';

const id = (n: number) => playerId(`p${n}`);
const R: BuiltRoleId[] = ['goon', 'forger', 'vanilla-townie', 'vanilla-townie', 'vanilla-townie', 'vanilla-townie', 'vanilla-townie'];
const deck: Partial<Record<BuiltRoleId, number>> = { goon: 1, forger: 1, 'vanilla-townie': 5 };
const settings: MafiaSettings = { ...DEFAULT_SETTINGS, setup: { kind: 'custom', roles: deck } };
const night = () => act(newGame(settings, R.map((_, i) => ({ id: id(i + 1), name: `P${i + 1}` })), deck, R), { type: 'start' }, 1, 0);

describe('Forger (Mafia table: rewrites a will before it is shown, 1 time)', () => {
  it('one phone: the host can pick a player and must write the new will', () => {
    const s = night();
    const call = nightCalls(s).find((c) => c.kind === 'act' && c.role === 'forger')!;
    expect(legalTargets(s, call).length).toBeGreaterThan(0);
    expect(() => recordCall(s, call, { target: id(3) }, 1)).toThrow(/will/);
    const done = recordCall(s, call, { target: id(3), text: 'I was the Doctor.' }, 1);
    expect(done.choices.textByActor?.[id(2)]).toBe('I was the Doctor.');
  });

  it("on the Forger's own phone the turn asks for the will, and sends it with the pick", () => {
    const s = night();
    const turn = turnFromView(mafiaEngine.view(s, { kind: 'player', playerId: id(2) }) as MafiaPlayerView);
    expect(turn.power?.text).toBe('will');
    expect(turnReady(turn, { pick: id(3), teamPick: null })).toBe(false);
    expect(turnReady(turn, { pick: id(3), note: 'I was the Doctor.', teamPick: null })).toBe(true);
    expect(turnReady(turn, { pick: null, teamPick: null })).toBe(true);
    const [power] = turnActions(id(2), turn, { pick: id(3), note: 'I was the Doctor.', teamPick: null });
    expect(power).toMatchObject({ type: 'phone-night-action', from: id(2), target: id(3), text: 'I was the Doctor.' });
    expect(() => act(s, power!, 1, 0)).not.toThrow();
  });
});
