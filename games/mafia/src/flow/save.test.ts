import { playerId } from '@tamasha/core';
import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS } from '../engine';
import { startDeal } from './deal';
import { act, startGame } from './game';
import { emptyDraft } from './players';
import { isResumable, parseSave, SAVE_VERSION, serialize, type SavedGame } from './save';

const players = Array.from({ length: 6 }, (_, i) => ({ id: playerId(`p${i + 1}`), name: `P${i + 1}` }));

function saved(): SavedGame {
  const game = act(startGame(DEFAULT_SETTINGS, players, 7, 0), { type: 'start' }, 1, 0);
  return { version: SAVE_VERSION, draft: emptyDraft, preset: 'party', rules: DEFAULT_SETTINGS.houseRules, pin: '1234', game, step: { kind: 'play' }, nightSeed: 99 };
}

describe('Saving and reconnecting (spec: the game saves after every action and can resume)', () => {
  it('round-trips a game in progress exactly', () => {
    const s = saved();
    expect(parseSave(serialize(s))).toEqual(s);
    expect(isResumable(parseSave(serialize(s)))).toBe(true);
  });

  it('a resumed game keeps playing through the engine', () => {
    const back = parseSave(serialize(saved()))!;
    expect(() => act(back.game, { type: 'mafia-kill', target: null }, 1, 0)).not.toThrow();
  });

  it('keeps the deal position so a resume mid-deal continues with the right player', () => {
    const s = { ...saved(), step: { kind: 'deal' as const, deal: { ...startDeal(6), step: { kind: 'pass' as const, index: 3, seen: false } } } };
    expect(parseSave(serialize(s))?.step).toEqual(s.step);
  });

  it('ignores nothing saved, broken data, another version and a finished game', () => {
    expect(parseSave(null)).toBeNull();
    expect(parseSave('{not json')).toBeNull();
    expect(parseSave(JSON.stringify({ ...saved(), version: 99 }))).toBeNull();
    expect(parseSave(JSON.stringify({ ...saved(), game: { players: 'x' } }))).toBeNull();
    const over = { ...saved(), game: { ...saved().game, phase: { kind: 'over' as const } } };
    expect(isResumable(parseSave(serialize(over)))).toBe(false);
  });
});
