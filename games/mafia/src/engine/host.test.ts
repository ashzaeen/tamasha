import { describe, expect, it } from 'vitest';
import { UNDO_LIMIT } from './host';
import type { Stage1RoleId } from './roles';
import { act, game, id, kill, night1, p, play, resolve } from './testkit';

const ROLES: Stage1RoleId[] = ['goon', 'doctor', 'detective', 'vanilla-townie', 'vanilla-townie', 'vanilla-townie'];

describe('Host tools (spec, "Host screens": Players; "Host mode")', () => {
  it('eliminate: the host removes a player at any point of play', () => {
    const s = play(night1(ROLES), { type: 'host-eliminate', player: id(4) });
    expect(p(s, 4).alive).toBe(false);
    expect(s.events).toContainEqual({ kind: 'host-eliminated', visibility: 'host', player: id(4) });
  });

  it('eliminate follows the reveal-card house rule', () => {
    const s = play(night1(ROLES, { rules: { revealDeadCard: true } }), { type: 'host-eliminate', player: id(4) });
    expect(s.revealed[id(4)]).toBe('vanilla-townie');
  });

  it('Role clashes, Player leaves for good: the host removes them and the app rechecks the win', () => {
    const s = play(night1(ROLES), { type: 'host-eliminate', player: id(1) });
    expect(s.outcome?.result).toBe('town');
  });

  it('revive: a dead player comes back', () => {
    const s = play(night1(ROLES), kill(4), resolve, { type: 'host-revive', player: id(4) });
    expect(p(s, 4).alive).toBe(true);
    expect(s.events[s.events.length - 1]).toEqual({ kind: 'revived', visibility: 'public', player: id(4) });
  });

  it('revive only works on the dead, and host tools only during play', () => {
    expect(() => play(night1(ROLES), { type: 'host-revive', player: id(4) })).toThrow(/alive/);
    expect(() => play(game(ROLES), { type: 'host-eliminate', player: id(4) })).toThrow(/during play/);
  });

  it('undo: every elimination and revival can be undone', () => {
    const before = night1(ROLES);
    const eliminated = play(before, { type: 'host-eliminate', player: id(4) });
    const undone = play(eliminated, { type: 'undo' });
    expect(undone).toEqual(before);
    const revived = play(eliminated, { type: 'host-revive', player: id(4) });
    expect(play(revived, { type: 'undo' })).toEqual(eliminated);
  });

  it('undo steps back through any host action, one at a time', () => {
    const n1 = night1(ROLES);
    const recorded = play(n1, act(2, 4));
    const resolved = play(recorded, kill(4), resolve);
    const back = play(resolved, { type: 'undo' }, { type: 'undo' });
    expect(back).toEqual(recorded);
    expect(play(back, { type: 'undo' })).toEqual(n1);
  });

  it('undo with nothing to undo throws', () => {
    expect(() => play(game(ROLES), { type: 'undo' })).toThrow(/Nothing to undo/);
  });

  it('the undo history is capped', () => {
    let s = night1(ROLES);
    for (let i = 0; i < UNDO_LIMIT + 10; i++) s = play(s, act(3, i % 2 === 0 ? 4 : 5));
    expect(s.history).toHaveLength(UNDO_LIMIT);
  });
});

describe('Night-by-night log (spec, "Host screens": Notes; "Drama": Story replay)', () => {
  it('keeps one record per night with choices, deaths and results', () => {
    const s = play(night1(ROLES), act(3, 1), kill(4), resolve, { type: 'end-day' }, act(2, 5), kill(5), resolve);
    expect(s.nights.map((n) => [n.night, n.deaths, n.results.length])).toEqual([
      [1, [id(4)], 1],
      [2, [], 0],
    ]);
    expect(s.nights[1]?.attacks[0]).toMatchObject({ target: id(5), outcome: 'protected' });
  });

  it('logs causes of death for the host only', () => {
    const s = play(night1(ROLES), kill(4), resolve);
    expect(s.events).toContainEqual({ kind: 'cause-of-death', visibility: 'host', player: id(4), causes: ['mafia'] });
  });
});
