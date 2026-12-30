import { playerId } from '@tamasha/core';
import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, mafiaAgreement, nightTask, type MafiaState } from '../engine';
import { act, startGame } from './game';
import { tonightLog } from './hostNight';

const seats = Array.from({ length: 8 }, (_, i) => ({ id: playerId(`p${i + 1}`), name: `P${i + 1}` }));
const night = (): MafiaState =>
  act(startGame({ ...DEFAULT_SETTINGS, houseRules: { ...DEFAULT_SETTINGS.houseRules, startsWith: 'night' } }, seats, 4, 0), { type: 'start' }, 1, 0);

describe("host night log on everyone's phones (spec \"Host screens\": Night, watch them arrive live)", () => {
  it('lists each power as it arrives, with the role, in seat order; then the Mafia pick', () => {
    let s = night();
    const actors = s.players.filter((p) => nightTask(s, p.id)?.kind === 'act');
    const { members } = mafiaAgreement(s);
    expect(tonightLog(s).filter((l) => l.kind === 'power')).toEqual([]);
    const first = actors[0]!;
    const target = nightTask(s, first.id)!.targets[0]!;
    s = act(s, { type: 'phone-night-action', from: first.id, target }, 1, 0);
    expect(tonightLog(s)[0]).toMatchObject({ kind: 'power', actor: first.id, role: first.role, target });
    if (members.length > 0) expect(tonightLog(s).at(-1)).toMatchObject({ kind: 'mafia', agreed: false });
  });

  it('is empty by day', () => {
    const s = night();
    expect(tonightLog({ ...s, phase: { kind: 'over' } } as unknown as MafiaState)).toEqual([]);
  });
});
