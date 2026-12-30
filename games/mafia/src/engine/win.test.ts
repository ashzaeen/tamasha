import { describe, expect, it } from 'vitest';
import { mafiaEngine } from './index';
import type { Stage1RoleId } from './roles';
import { act, endDay, id, kill, night1, play, resolve, voteOut } from './testkit';
import { checkWin } from './win';

const confirm = { type: 'confirm-vote-out' } as const;

describe('Winning (spec, "Winning")', () => {
  it('Town wins when no Mafia member is alive; every Town member scores, dead or alive', () => {
    const roles: Stage1RoleId[] = ['goon', 'vigilante', 'doctor', 'vanilla-townie', 'vanilla-townie', 'jester'];
    const s = play(night1(roles), kill(4), act(2, 1), resolve);
    expect(s.outcome).toEqual({ result: 'town', winners: [id(2), id(3), id(4), id(5)] });
    expect(mafiaEngine.isOver(s)).toBe(true);
    expect(s.phase).toEqual({ kind: 'over' });
  });

  it('Mafia win when they equal everyone else', () => {
    const roles: Stage1RoleId[] = ['goon', 'goon', 'vanilla-townie', 'vanilla-townie', 'vanilla-townie', 'vanilla-townie'];
    const s = play(night1(roles), kill(3), resolve, voteOut(4), confirm);
    expect(s.outcome).toEqual({ result: 'mafia', winners: [id(1), id(2)] });
  });

  it('Mafia win when they reach parity after a night death', () => {
    const roles: Stage1RoleId[] = ['goon', 'goon', 'goon', 'vanilla-townie', 'vanilla-townie', 'vanilla-townie', 'vanilla-townie'];
    const s = play(night1(roles), kill(4), resolve);
    expect(s.outcome?.result).toBe('mafia');
  });

  it('Mafia win when they outnumber everyone else', () => {
    // 3 Mafia against 4. The Mafia kill one and the Vigilante wrongly shoots another: 3 against 2.
    const roles: Stage1RoleId[] = ['goon', 'goon', 'goon', 'vanilla-townie', 'vanilla-townie', 'vanilla-townie', 'vigilante'];
    const s = play(night1(roles), kill(4), act(7, 5), resolve);
    expect(s.players.filter((x) => x.alive)).toHaveLength(5);
    expect(s.outcome).toEqual({ result: 'mafia', winners: [id(1), id(2), id(3)] });
  });

  it('the Jester counts as "everyone else" for the Mafia parity check', () => {
    const roles: Stage1RoleId[] = ['goon', 'goon', 'jester', 'vanilla-townie', 'vanilla-townie'];
    const s = play(night1(roles), resolve);
    expect(s.outcome).toBeNull();
  });

  it('Jester: a Jester who won earlier also scores at the end', () => {
    const roles: Stage1RoleId[] = ['goon', 'jester', 'vanilla-townie', 'vanilla-townie', 'vanilla-townie', 'vanilla-townie', 'vanilla-townie'];
    const s = play(night1(roles), resolve, voteOut(2), confirm, endDay, resolve, voteOut(1), confirm);
    expect(s.outcome).toEqual({ result: 'town', winners: [id(3), id(4), id(5), id(6), id(7), id(2)] });
  });

  it('Role clashes, Nobody is left alive: draw', () => {
    const players = [
      { id: id(1), name: 'A', role: 'goon', alive: false, extraLives: 0, charges: 0, lastTarget: null },
      { id: id(2), name: 'B', role: 'doctor', alive: false, extraLives: 0, charges: 0, lastTarget: null },
    ] as const;
    expect(checkWin(players)).toEqual({ result: 'draw', winners: [] });
  });

  it('no win while Mafia are alive and outnumbered', () => {
    const roles: Stage1RoleId[] = ['goon', 'vanilla-townie', 'vanilla-townie', 'vanilla-townie', 'vanilla-townie'];
    expect(play(night1(roles), kill(2), resolve).outcome).toBeNull();
  });

  it('the app checks after every death: a vote-out can end the game in the day', () => {
    const roles: Stage1RoleId[] = ['goon', 'vanilla-townie', 'vanilla-townie', 'vanilla-townie', 'vanilla-townie'];
    const s = play(night1(roles), resolve, voteOut(1), confirm);
    expect(s.outcome?.result).toBe('town');
    expect(s.events[s.events.length - 1]).toMatchObject({ kind: 'game-over', visibility: 'public' });
  });

  it('nothing but undo is accepted once the game is over', () => {
    const roles: Stage1RoleId[] = ['goon', 'vanilla-townie', 'vanilla-townie', 'vanilla-townie', 'vanilla-townie'];
    const s = play(night1(roles), resolve, voteOut(1), confirm);
    expect(() => play(s, endDay)).toThrow(/over/);
    expect(play(s, { type: 'undo' }).phase.kind).toBe('day');
  });
});
