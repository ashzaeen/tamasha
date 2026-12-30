// Spec, "Role clashes and edge cases": every ruling that involves a stage 1
// role has a test here. Rulings that only involve later roles are listed as
// todos so stage 2 picks them up.
import { describe, expect, it } from 'vitest';
import { mafiaEngine } from './index';
import type { Stage1RoleId } from './roles';
import { act, id, kill, night1, p, play, resolve, voteOut } from './testkit';

const V = 'vanilla-townie' as const;

describe('Role clashes and edge cases (spec)', () => {
  it('Protected player is attacked: survives', () => {
    const s = play(night1(['goon', 'doctor', V, V, V]), act(2, 3), kill(3), resolve);
    expect(p(s, 3).alive).toBe(true);
    expect(s.nights[0]?.attacks[0]?.outcome).toBe('protected');
  });

  it('Protected player is attacked: survives a Vigilante shot too', () => {
    const s = play(night1(['goon', 'doctor', 'vigilante', V, V]), act(2, 1), act(3, 1), resolve);
    expect(p(s, 1).alive).toBe(true);
  });

  it('Godfather or Bulletproof is attacked: loses a life; dies when none are left', () => {
    const roles: Stage1RoleId[] = ['godfather', 'goon', 'bulletproof', 'vigilante', V, V, V, V, V, V];
    const n1 = play(night1(roles), kill(3), act(4, 1), resolve);
    expect([p(n1, 1).alive, p(n1, 1).extraLives, p(n1, 3).alive, p(n1, 3).extraLives]).toEqual([true, 0, true, 0]);
    const n2 = play(n1, { type: 'end-day' }, kill(3), act(4, 1), resolve);
    expect([p(n2, 1).alive, p(n2, 3).alive]).toEqual([false, false]);
  });

  it('Blocked player with a limited-use power: the Doctor\'s self-save is not spent', () => {
    const s = play(night1(['chatterbox', 'doctor', V, V, V]), act(1, 2), act(2, 2), resolve);
    expect(p(s, 2).charges).toBe(1);
  });

  it('Blocked player with a limited-use power: the Vigilante\'s shot is not spent', () => {
    const s = play(night1(['chatterbox', 'vigilante', V, V, V]), act(1, 2), act(2, 3), resolve);
    expect(p(s, 2).charges).toBe(2);
    expect(p(s, 3).alive).toBe(true);
  });

  it('Two roles kill the same player: one death is announced', () => {
    const s = play(night1(['goon', 'vigilante', V, V, V, V]), kill(3), act(2, 3), resolve);
    expect(s.nights[0]?.deaths).toEqual([id(3)]);
    expect(s.nights[0]?.attacks).toEqual([{ target: id(3), attackers: [id(1), id(2)], causes: ['mafia', 'vigilante'], outcome: 'died' }]);
    expect(s.events.filter((e) => e.kind === 'death')).toHaveLength(1);
  });

  it('DECISIONS #12: each night attack takes one life, so two attackers kill a Bulletproof player; one death is announced', () => {
    const s = play(night1(['goon', 'vigilante', 'bulletproof', V, V, V]), kill(3), act(2, 3), resolve);
    expect(p(s, 3).alive).toBe(false);
    expect(s.nights[0]?.attacks).toEqual([{ target: id(3), attackers: [id(1), id(2)], causes: ['mafia', 'vigilante'], outcome: 'died' }]);
    expect(s.events.filter((e) => e.kind === 'death')).toHaveLength(1);
  });

  it('DECISIONS #12: two attackers kill the Godfather with an extra life', () => {
    const roles: Stage1RoleId[] = ['godfather', 'goon', 'vigilante', 'vigilante', V, V, V, V, V, V];
    const s = play(night1(roles), act(3, 1), act(4, 1), resolve);
    expect(p(s, 1).alive).toBe(false);
  });

  it('DECISIONS #12: a Bulletproof player with 2 lives survives two attackers in one night', () => {
    const s = play(night1(['goon', 'vigilante', 'bulletproof', V, V, V], { limits: { bulletproof: { lives: 2 } } }), kill(3), act(2, 3), resolve);
    expect(p(s, 3).alive).toBe(true);
    expect(p(s, 3).extraLives).toBe(0);
  });

  it('DECISIONS #9: a blocker blocked earlier in the wake order does not block', () => {
    // Seat 1 Chatterbox blocks seat 2 Chatterbox, who tried to block the Doctor.
    const s = play(night1(['chatterbox', 'chatterbox', 'doctor', 'lookout', V, V, V, V]), act(1, 2), act(2, 3), act(3, 5), act(4, 3), kill(5), resolve);
    expect(s.nights[0]?.blocked).toEqual([id(2)]);
    expect(p(s, 5).alive).toBe(true);
    // DECISIONS #10: the blocked Chatterbox did not visit, so the Lookout on the Doctor sees nobody.
    expect(s.nights[0]?.results.find((r) => r.player === id(4))).toMatchObject({ target: id(3), visitors: [] });
  });

  it('DECISIONS #9: a blocker whose block came first in the wake order still blocks', () => {
    // Seat 1 Chatterbox blocks the Doctor; seat 2 Chatterbox blocks seat 1 later in the order. Seat 6 Godfather kills.
    const s = play(night1(['chatterbox', 'chatterbox', 'doctor', V, V, 'godfather', V, V]), act(1, 3), act(2, 1), act(3, 5), kill(5), resolve);
    expect(s.nights[0]?.blocked).toEqual([id(1), id(3)]);
    expect(p(s, 5).alive).toBe(false);
  });

  it('Proxy replaces a voted-out Jester: no win, since that player was not voted out', () => {
    const s = play(night1(['goon', 'proxy', 'jester', V, V, V, V]), resolve, voteOut(3), { type: 'proxy-step-in', proxy: id(2) });
    expect(p(s, 3).alive).toBe(true);
    expect(s.jesterWins).toEqual([]);
  });

  it('Mafia do not know their teammates: no teammates are shown', () => {
    const roles: Stage1RoleId[] = ['godfather', 'goon', V, V, V, V];
    const teammates = (knows: boolean) => {
      const v = mafiaEngine.view(night1(roles, { rules: { mafiaKnowTeammates: knows } }), { kind: 'player', playerId: id(2) });
      return v.kind === 'player' ? v.me.teammates : null;
    };
    expect(teammates(false)).toEqual([]);
    expect(teammates(true)).toEqual([id(1)]);
  });

  it('Player leaves or disconnects for good: host removes them and the app rechecks the win', () => {
    const s = play(night1(['goon', 'goon', V, V, V]), { type: 'host-eliminate', player: id(3) });
    expect(s.outcome?.result).toBe('mafia');
  });

  it('Nobody is left alive: draw', () => {
    let s = night1(['goon', 'vigilante', 'vigilante', V, V]);
    s = play(s, { type: 'host-eliminate', player: id(4) }, { type: 'host-eliminate', player: id(5) });
    expect(s.outcome).toBeNull();
    s = play(s, kill(3), act(2, 1), act(3, 2), resolve);
    expect(s.players.every((x) => !x.alive)).toBe(true);
    expect(s.outcome).toEqual({ result: 'draw', winners: [] });
  });

  // Rulings for roles that arrive in stage 2.
  it.todo('Escort or Jailor targets the Witch or a Transporter: no effect, since redirects happen first');
  it.todo('Protected player is attacked by the Strongman: dies');
  it.todo('Arsonist ignites a protected player: fire ignores protection');
  it.todo('Doctor and Bodyguard protect the same player: Bodyguard takes the hit, and the Doctor can save the Bodyguard');
  it.todo('Visitor to an alert Veteran: dies, even if they came to help');
  it.todo('Detective\'s target was swapped: result is about the new target; the Detective is not told');
  it.todo('Both lovers, one protected: if one dies, both die');
  it.todo('Voted-out lover: the other dies at once');
  it.todo('Proxy replaces a voted-out Executioner target: no win');
  it.todo('Janitor cleans a body: card and will stay hidden until the recap');
  it.todo('Cult Leader dies: no new recruits, and the cult win is off');
});
