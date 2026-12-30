import { playerId } from '@tamasha/core';
import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, newGame, type BuiltRoleId, type MafiaSettings, type MafiaState } from '../engine';
import { act } from './game';
import { replayPages } from './replay';

const id = (n: number) => playerId(`p${n}`);
function table(roles: BuiltRoleId[]): MafiaState {
  const deck: Partial<Record<BuiltRoleId, number>> = {};
  for (const r of roles) deck[r] = (deck[r] ?? 0) + 1;
  const settings: MafiaSettings = { ...DEFAULT_SETTINGS, setup: { kind: 'custom', roles: deck } };
  return act(newGame(settings, roles.map((_, i) => ({ id: id(i + 1), name: `P${i + 1}` })), deck, roles), { type: 'start' }, 1, 0);
}
const run = (s: MafiaState, ...actions: Parameters<typeof act>[1][]) => actions.reduce((st, a) => act(st, a, 1, 0), s);

describe('Story replay (spec: Drama, Story replay; Screen flows 9)', () => {
  // Goon, Doctor, Detective and two Townies. Night 1: Doctor saves P4, the Goon hits P4, the Detective checks the Goon.
  // Day 1: the Goon is voted out and Town wins.
  const over = () =>
    run(
      table(['goon', 'doctor', 'detective', 'vanilla-townie', 'vanilla-townie']),
      { type: 'night-action', actor: id(2), target: id(4) },
      { type: 'night-action', actor: id(3), target: id(1) },
      { type: 'mafia-kill', target: id(4) },
      { type: 'resolve-night' },
      { type: 'start-vote' },
      { type: 'vote-out', target: id(1) },
      { type: 'confirm-vote-out' },
    );

  it('is empty until the game is over, since it holds every secret', () => {
    expect(replayPages(table(['goon', 'doctor', 'vanilla-townie', 'vanilla-townie', 'vanilla-townie']), 'en')).toEqual([]);
  });

  it('tells the deal, each night in order, each day, then the end', () => {
    const pages = replayPages(over(), 'en');
    expect(pages.map((p) => p.title)).toEqual(['Who got what', 'Night 1', 'Day 1', 'Town wins!']);
    expect(pages[0]!.lines).toContain('P1: Goon');
  });

  it('shows who did what and who fooled whom at night', () => {
    const night = replayPages(over(), 'en')[1]!.lines;
    expect(night).toContain('Doctor P2 → P4');
    expect(night).toContain('Mafia (P1) → P4');
    expect(night).toContain('Attacked: P4, survived, saved');
    expect(night.some((l) => l.startsWith('P3 → P1') && l.includes('Anti-Town'))).toBe(true);
    expect(night).toContain('Nobody died');
  });

  it('shows the vote and the winners, in Bangla too', () => {
    const pages = replayPages(over(), 'bn');
    expect(pages[2]!.lines.some((l) => l.includes('ভোটে বের হলো') && l.includes('P1'))).toBe(true);
    expect(pages[3]!.title).toBe('পাড়া জিতছে!');
  });
});
