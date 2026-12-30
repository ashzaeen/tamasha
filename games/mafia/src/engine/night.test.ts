import { describe, expect, it } from 'vitest';
import { mafiaEngine } from './index';
import { chooseKiller, nightScript, resolveNight } from './night';
import type { Stage1RoleId } from './roles';
import type { MafiaState, NightRecord } from './types';
import { act, ctx, endDay, id, kill, night1, p, play, resolve } from './testkit';

// Seats: 1 Godfather, 2 Chatterbox, 3 Framer, 4 Doctor, 5 Detective, 6 Lookout,
// 7 Vigilante, 8 Bulletproof, 9 Jester, 10-11 Vanilla. 11 players, so the
// Godfather has an extra life.
const BIG: Stage1RoleId[] = [
  'godfather', 'chatterbox', 'framer', 'doctor', 'detective', 'lookout', 'vigilante', 'bulletproof', 'jester',
  'vanilla-townie', 'vanilla-townie',
];
// Seats: 1 Goon, 2 Goon, 3 Doctor, 4 Detective, 5 Vigilante, 6-8 Vanilla.
const SMALL: Stage1RoleId[] = ['goon', 'goon', 'doctor', 'detective', 'vigilante', 'vanilla-townie', 'vanilla-townie', 'vanilla-townie'];

const lastNight = (s: MafiaState): NightRecord => {
  const n = s.nights[s.nights.length - 1];
  if (!n) throw new Error('no night');
  return n;
};
const result = (s: MafiaState, seat: number) => lastNight(s).results.find((r) => r.player === id(seat));

/** Plays the day out with no vote and returns the next night. */
const nextNight = (s: MafiaState) => play(s, endDay);

describe('Night: host records each choice (spec, "Night": one phone, host)', () => {
  it('only living players with a night power can act', () => {
    const s = night1(BIG);
    expect(() => play(s, act(10, 1))).toThrow(/no night action/);
    expect(() => play(s, act(1, 4))).toThrow(/no night action/);
    const dead = play(s, { type: 'host-eliminate', player: id(5) });
    expect(() => play(dead, act(5, 1))).toThrow(/not alive/);
  });

  it('targets must be alive, and only the Doctor may target themselves', () => {
    const s = play(night1(BIG), { type: 'host-eliminate', player: id(10) });
    expect(() => play(s, act(5, 10))).toThrow(/not alive/);
    expect(() => play(s, act(5, 5))).toThrow(/themselves/);
    expect(() => play(s, act(2, 2))).toThrow(/themselves/);
    expect(play(s, act(4, 4)).choices.byActor[id(4)]).toBe(id(4));
  });

  it('a choice can be changed or cleared before the night resolves', () => {
    const s = play(night1(BIG), act(5, 1), act(5, 2), act(6, 3), act(6, null));
    expect(s.choices.byActor[id(5)]).toBe(id(2));
    expect(s.choices.byActor[id(6)]).toBeNull();
  });

  it('night actions are only recorded at night', () => {
    const day = play(night1(BIG), resolve);
    expect(() => play(day, act(5, 1))).toThrow(/Not night/);
    expect(() => play(day, kill(10))).toThrow(/Not night/);
  });

  it('the Mafia cannot target a Mafia member', () => {
    expect(() => play(night1(BIG), kill(2))).toThrow(/Mafia member/);
  });
});

describe('Mafia kill (spec, "Night" and "House rules": Mafia can kill on night 1)', () => {
  it('the target dies when nothing stops it', () => {
    const s = play(night1(SMALL), kill(6), resolve);
    expect(p(s, 6).alive).toBe(false);
    expect(lastNight(s).deaths).toEqual([id(6)]);
  });

  it('Table rulings, Night 1: the Mafia can kill on night 1 by default', () => {
    expect(() => play(night1(SMALL), kill(6))).not.toThrow();
  });

  it('Table rulings, Night 1: the host can turn the night 1 kill off; night 2 kills again', () => {
    const s = night1(SMALL, { rules: { nightOneKill: false } });
    expect(() => play(s, kill(6))).toThrow(/night 1/);
    const n2 = nextNight(play(s, kill(null), resolve));
    expect(play(n2, kill(6), resolve).players.find((x) => x.id === id(6))?.alive).toBe(false);
  });

  it('Who visits: the Godfather carries out the kill', () => {
    const s = play(night1(BIG), kill(10), resolve);
    expect(lastNight(s).killer).toBe(id(1));
  });

  it('Who visits: with no Godfather, a random Mafia member chosen with ctx.rng', () => {
    const s = play(night1(SMALL), kill(6));
    const killers = new Set<string>();
    for (let seed = 1; seed <= 20; seed++) {
      const k = chooseKiller(s.players, ctx(seed));
      expect([id(1), id(2)]).toContain(k?.id);
      killers.add(k?.id ?? '');
    }
    expect(killers.size).toBe(2);
    expect(resolveNight(s, ctx(3)).record.killer).toBe(resolveNight(s, ctx(3)).record.killer);
  });

  it('Who visits: a dead Godfather is replaced by a living Mafia member', () => {
    const s = play(night1(BIG), { type: 'host-eliminate', player: id(1) }, kill(10), resolve);
    expect([id(2), id(3)]).toContain(lastNight(s).killer);
  });

  it('no kill recorded means nobody is attacked', () => {
    const s = play(night1(SMALL), resolve);
    expect(lastNight(s).attacks).toEqual([]);
    expect(s.events.some((e) => e.kind === 'nobody-died')).toBe(true);
  });
});

describe('Block: Chatterbox (spec, Mafia table: blocks a player\'s action; night order step 2)', () => {
  it('a blocked Doctor saves nobody', () => {
    const s = play(night1(BIG), act(2, 4), act(4, 10), kill(10), resolve);
    expect(lastNight(s).blocked).toEqual([id(4)]);
    expect(p(s, 10).alive).toBe(false);
  });

  it('a blocked Detective gets no result', () => {
    const s = play(night1(BIG), act(2, 5), act(5, 1), resolve);
    expect(result(s, 5)).toBeUndefined();
  });

  it('a blocked killer carries out no kill', () => {
    const s = play(night1(BIG), act(2, 1), kill(10), resolve);
    expect(lastNight(s).killer).toBeNull();
    expect(p(s, 10).alive).toBe(true);
  });

  it('a blocked Vigilante shoots nobody', () => {
    const s = play(night1(BIG), act(2, 7), act(7, 10), resolve);
    expect(p(s, 10).alive).toBe(true);
  });
});

describe('Disguise: Framer (spec, Mafia table: makes Town look guilty, or Mafia look innocent)', () => {
  it('a framed Town player reads Anti-Town', () => {
    const s = play(night1(BIG), act(3, 10), act(5, 10), resolve);
    expect(result(s, 5)).toMatchObject({ kind: 'detective', target: id(10), reads: 'anti-town' });
  });

  it('a framed Mafia member reads Town', () => {
    const s = play(night1(BIG), act(3, 2), act(5, 2), resolve);
    expect(result(s, 5)).toMatchObject({ reads: 'town' });
  });

  it('a blocked Framer frames nobody', () => {
    const s = play(night1(BIG), act(2, 3), act(3, 10), act(5, 10), resolve);
    expect(lastNight(s).framed).toEqual([]);
    expect(result(s, 5)).toMatchObject({ reads: 'town' });
  });
});

describe('Detective (spec, Town table: learns Town or Anti-Town; Third Party reads Anti-Town)', () => {
  it.each([
    [10, 'town', 'Vanilla Townie'],
    [2, 'anti-town', 'Chatterbox'],
    [1, 'town', 'Godfather (Mafia table: reads Town when investigated)'],
    [9, 'anti-town', 'Jester (Third Party)'],
  ] as const)('seat %i reads %s: %s', (seat, reads, _who) => {
    const s = play(night1(BIG), act(5, seat), resolve);
    expect(result(s, 5)).toEqual({ kind: 'detective', player: id(5), target: id(seat), reads });
  });

  it('every night: the Detective can check again the next night', () => {
    const s = play(nextNight(play(night1(BIG), act(5, 2), resolve)), act(5, 2), resolve);
    expect(s.nights.flatMap((n) => n.results).filter((r) => r.player === id(5))).toHaveLength(2);
  });
});

describe('Protect: Doctor (spec, Town table: self-save once; not the same player twice in a row)', () => {
  it('a protected player survives the Mafia kill and the morning says nobody died', () => {
    const s = play(night1(SMALL), act(3, 6), kill(6), resolve);
    expect(p(s, 6).alive).toBe(true);
    expect(lastNight(s).attacks).toEqual([{ target: id(6), attackers: [expect.any(String)], causes: ['mafia'], outcome: 'protected' }]);
    expect(s.events.filter((e) => e.kind === 'nobody-died')).toHaveLength(1);
  });

  it('self-save once', () => {
    const n1 = play(night1(SMALL), act(3, 3), kill(3), resolve);
    expect(p(n1, 3).alive).toBe(true);
    expect(p(n1, 3).charges).toBe(0);
    const n3 = nextNight(play(nextNight(n1), act(3, 6), resolve));
    expect(() => play(n3, act(3, 3))).toThrow(/self-saves/);
  });

  it('not the same player twice in a row', () => {
    const n2 = nextNight(play(night1(SMALL), act(3, 6), resolve));
    expect(() => play(n2, act(3, 6))).toThrow(/twice in a row/);
    const n3 = nextNight(play(n2, act(3, 7), resolve));
    expect(() => play(n3, act(3, 6))).not.toThrow();
  });

  it('a night with no save resets "in a row"', () => {
    const n2 = nextNight(play(night1(SMALL), act(3, 6), resolve));
    const n3 = nextNight(play(n2, resolve));
    expect(() => play(n3, act(3, 6))).not.toThrow();
  });

  it('a host-changed limit can allow the same target twice', () => {
    const s = night1(SMALL, { limits: { doctor: { selfSaves: 1, noSameTargetTwice: false } } });
    const n2 = nextNight(play(s, act(3, 6), resolve));
    expect(() => play(n2, act(3, 6))).not.toThrow();
  });
});

describe('Kill: Vigilante (spec, Town table: 2 shots; loses the rest after killing a non-Mafia player)', () => {
  it('a shot kills and spends one shot', () => {
    const s = play(night1(SMALL), act(5, 1), resolve);
    expect(p(s, 1).alive).toBe(false);
    expect(p(s, 5).charges).toBe(1);
  });

  it('killing a Mafia member keeps the other shot', () => {
    const s = play(night1(SMALL), act(5, 1), resolve);
    expect(lastNight(s).vigilantesDisarmed).toEqual([]);
    expect(() => play(nextNight(s), act(5, 2))).not.toThrow();
  });

  it('killing a non-Mafia player loses the remaining shots', () => {
    const s = play(night1(SMALL), act(5, 6), resolve);
    expect(p(s, 6).alive).toBe(false);
    expect(p(s, 5).charges).toBe(0);
    expect(lastNight(s).vigilantesDisarmed).toEqual([id(5)]);
    expect(() => play(nextNight(s), act(5, 1))).toThrow(/no shots/);
  });

  it('killing a Jester counts as killing a non-Mafia player', () => {
    const s = play(night1(BIG), act(7, 9), resolve);
    expect(p(s, 7).charges).toBe(0);
  });

  it('a shot at a protected player is spent, and keeps the other shot', () => {
    const s = play(night1(SMALL), act(3, 6), act(5, 6), resolve);
    expect(p(s, 6).alive).toBe(true);
    expect(p(s, 5).charges).toBe(1);
  });

  it('after 2 shots there are none left', () => {
    const roles: Stage1RoleId[] = ['goon', 'goon', 'goon', 'vigilante', ...Array<Stage1RoleId>(6).fill('vanilla-townie')];
    const n2 = nextNight(play(night1(roles), act(4, 1), resolve));
    const n3 = nextNight(play(n2, act(4, 2), resolve));
    expect(p(n3, 4).charges).toBe(0);
    expect(() => play(n3, act(4, 3))).toThrow(/no shots/);
  });

  it('the host can turn off losing shots', () => {
    const s = play(night1(SMALL, { limits: { vigilante: { shots: 2, loseShotsAfterNonMafiaKill: false } } }), act(5, 6), resolve);
    expect(p(s, 5).charges).toBe(1);
  });
});

describe('Extra lives (spec, Town table: Bulletproof; Mafia table: Godfather)', () => {
  it('Bulletproof survives one night attack, then dies to the next', () => {
    const n1 = play(night1(BIG), kill(8), resolve);
    expect(p(n1, 8).alive).toBe(true);
    expect(p(n1, 8).extraLives).toBe(0);
    expect(lastNight(n1).attacks[0]?.outcome).toBe('life-lost');
    expect(n1.events.some((e) => e.kind === 'nobody-died')).toBe(true);
    const n2 = play(nextNight(n1), kill(8), resolve);
    expect(p(n2, 8).alive).toBe(false);
  });

  it('Godfather with 10 or more players survives one Vigilante shot', () => {
    const n1 = play(night1(BIG), act(7, 1), resolve);
    expect(p(n1, 1).alive).toBe(true);
    const n2 = play(nextNight(n1), act(7, 1), resolve);
    expect(p(n2, 1).alive).toBe(false);
  });

  it('Godfather with fewer than 10 players dies to the first attack', () => {
    const s = play(night1(['godfather', 'goon', 'vigilante', 'vanilla-townie', 'vanilla-townie', 'vanilla-townie']), act(3, 1), resolve);
    expect(p(s, 1).alive).toBe(false);
  });
});

describe('Inform: Lookout (spec, Town table: learns who visited a player; night order step 7)', () => {
  it('sees everyone whose action reached the target, including the killer', () => {
    const s = play(night1(BIG), act(4, 10), act(5, 10), act(3, 10), act(6, 10), kill(10), resolve);
    expect(result(s, 6)).toEqual({ kind: 'lookout', player: id(6), target: id(10), visitors: [id(1), id(3), id(4), id(5)] });
  });

  it('does not see blocked visitors, but sees the Chatterbox who blocked them', () => {
    const s = play(night1(BIG), act(2, 4), act(4, 10), act(6, 4), resolve);
    expect(result(s, 6)).toMatchObject({ target: id(4), visitors: [id(2)] });
    const s2 = play(night1(BIG), act(2, 4), act(4, 10), act(6, 10), resolve);
    expect(result(s2, 6)).toMatchObject({ target: id(10), visitors: [] });
  });

  it('sees the Vigilante', () => {
    const s = play(night1(BIG), act(7, 10), act(6, 10), resolve);
    expect(result(s, 6)).toMatchObject({ visitors: [id(7)] });
  });
});

describe('Night resolution order (spec, "Night resolution order")', () => {
  it('blocks land before protection, protection before kills, kills before results', () => {
    // Chatterbox blocks the Doctor; the Mafia and Vigilante attack; the Detective checks the dead player.
    const s = play(night1(BIG), act(2, 4), act(4, 10), kill(10), act(5, 10), resolve);
    const n = lastNight(s);
    expect(n.blocked).toEqual([id(4)]);
    expect(n.protected).toEqual([]);
    expect(n.deaths).toEqual([id(10)]);
    expect(result(s, 5)).toMatchObject({ target: id(10), reads: 'town' });
  });

  it('choices of players who died earlier are ignored', () => {
    let s = play(night1(BIG), act(5, 2));
    s = play(s, { type: 'host-eliminate', player: id(5) }, resolve);
    expect(result(s, 5)).toBeUndefined();
  });

  it('the night log records every choice for story replay', () => {
    const s = play(night1(BIG), act(4, 10), kill(10), resolve);
    expect(lastNight(s)).toMatchObject({ night: 1, choices: { byActor: { [id(4)]: id(10) }, mafiaKill: id(10) } });
  });

  it('a resolved night moves to day 1 discussion', () => {
    const s = play(night1(BIG), resolve);
    expect(s.phase).toEqual({ kind: 'day', day: 1, step: { kind: 'discussion' } });
    expect(s.choices).toEqual({ byActor: {} });
  });

  it('resolution is deterministic for the same seed', () => {
    const s = play(night1(SMALL), kill(6));
    expect(mafiaEngine.reduce(s, resolve, ctx(9))).toEqual(mafiaEngine.reduce(s, resolve, ctx(9)));
  });
});

describe('Host night script (spec, "Host screens": Night; "Table rulings": Dead roles)', () => {
  it('wakes roles in night order', () => {
    const steps = nightScript(night1(BIG)).map((x) => x.role);
    expect(steps).toEqual(['chatterbox', 'framer', 'doctor', 'mafia', 'vigilante', 'detective', 'lookout']);
  });

  it('dead roles are still called, marked inactive for a fake pause', () => {
    const s = play(night1(BIG), { type: 'host-eliminate', player: id(5) });
    const det = nightScript(s).find((x) => x.role === 'detective');
    expect(det).toEqual({ step: 'inform', role: 'detective', players: [id(5)], active: false });
  });

  it('the Mafia step is inactive on night 1 when the night 1 kill is off', () => {
    const mafia = nightScript(night1(SMALL, { rules: { nightOneKill: false } })).find((x) => x.role === 'mafia');
    expect(mafia?.active).toBe(false);
  });
});
