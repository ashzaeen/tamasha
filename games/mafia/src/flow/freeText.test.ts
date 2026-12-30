import { playerId } from '@tamasha/core';
import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, freeTextTasks } from '../engine';
import { toCard } from './customCards';
import { act, startGame } from './game';
import { dawn, legalTargets, nightCalls, recordCall } from './night';

const rickshaw = toCard({ name: 'Rickshawala', description: '', team: 'town', power: { kind: 'free-text', text: 'Pick a player; the host says if they went out.' } }, 'r');
const players = Array.from({ length: 6 }, (_, i) => ({ id: playerId(`p${i + 1}`), name: `P${i + 1}` }));
const deck = { goon: 1, doctor: 1, 'vanilla-townie': 3, [rickshaw.id]: 1 };
const night = () =>
  act(
    startGame({ ...DEFAULT_SETTINGS, houseRules: { ...DEFAULT_SETTINGS.houseRules, startsWith: 'night' }, setup: { kind: 'custom', roles: deck as never }, customCards: [rickshaw] }, players, 9, 0),
    { type: 'start' },
    1,
    0,
  );

describe('free-text powers as host tasks (spec "Custom cards"; "Host mode")', () => {
  it('the card is woken last, by its own name, and may pick any living player or nobody', () => {
    const s = night();
    const calls = nightCalls(s);
    const last = calls.at(-1)!;
    const holder = s.players.find((p) => p.custom?.id === rickshaw.id)!;
    expect(last).toMatchObject({ kind: 'act', actor: holder.id, custom: { name: rickshaw.name, power: rickshaw.power.kind === 'free-text' ? rickshaw.power.text : '' } });
    expect(legalTargets(s, last).sort()).toEqual(s.players.filter((p) => p.alive).map((p) => p.id).sort());
  });

  it('a dead holder still gets a fake call, so the table hears no difference (Table rulings: dead roles)', () => {
    const s0 = night();
    const holder = s0.players.find((p) => p.custom?.id === rickshaw.id)!;
    const s = act(s0, { type: 'host-eliminate', player: holder.id }, 1, 0);
    if (s.phase.kind !== 'night') return; // the kill ended the game
    expect(nightCalls(s).at(-1)).toMatchObject({ kind: 'fake', custom: { name: rickshaw.name } });
  });

  it('after the pick, the morning waits for the host to rule on it', () => {
    let s = night();
    const call = nightCalls(s).at(-1)!;
    s = recordCall(s, call, { target: players[0]!.id }, 1);
    expect(freeTextTasks(s)).toHaveLength(1);
    expect(() => dawn(s, 1, 0)).toThrow(/free-text/);
    s = act(s, { type: 'rule-free-text', player: freeTextTasks(s)[0]!.player, ruling: 'They stayed home.' }, 1, 0);
    expect(freeTextTasks(s)).toEqual([]);
  });
});
