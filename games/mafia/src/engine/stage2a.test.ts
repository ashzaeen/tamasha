// Stage 2, first batch: Escort, Bodyguard, Veteran, Tracker, Strongman, Consigliere, Serial Killer.
// Spec: "Town", "Mafia", "Third Party" tables, "Night resolution order", "Role clashes and edge cases", "Winning".
import { describe, expect, it } from 'vitest';
import { mafiaEngine } from './index';
import { act, id, kill, night1, p, play, resolve } from './testkit';
import { checkWin } from './win';

const V = 'vanilla-townie' as const;

describe('Escort (Town table: blocks a player; resolution step 2)', () => {
  it('blocks the Doctor so the shield never goes up', () => {
    const s = play(night1(['goon', 'escort', 'doctor', V, V, V]), act(2, 3), act(3, 4), kill(4), resolve);
    expect(p(s, 4).alive).toBe(false);
    expect(s.nights[0]?.blocked).toEqual([id(3)]);
  });

  it('a blocked Escort blocks nobody, in wake order (DECISIONS #9): Escort acts before Chatterbox', () => {
    const s = play(night1(['chatterbox', 'escort', 'doctor', V, V, V]), act(1, 2), act(2, 3), act(3, 4), kill(4), resolve);
    // Escort acts first, so the Doctor is blocked; the Chatterbox's block on the Escort comes too late.
    expect(p(s, 4).alive).toBe(false);
  });

  it('cannot target itself', () => {
    expect(() => play(night1(['goon', 'escort', V, V, V]), act(2, 2))).toThrow();
  });
});

describe('Strongman (Mafia table: a kill that ignores protection and blocks, 1 time)', () => {
  it('Role clashes: protected player attacked by the Strongman dies', () => {
    const s = play(night1(['goon', 'strongman', 'doctor', V, V, V]), act(3, 4), act(2, 4), resolve);
    expect(p(s, 4).alive).toBe(false);
  });

  it('is not stopped by a block, and the one use is spent', () => {
    const s = play(night1(['goon', 'strongman', 'escort', V, V, V]), act(3, 2), act(2, 4), resolve);
    expect(p(s, 4).alive).toBe(false);
    expect(p(s, 2).charges).toBe(0);
    expect(() => play(s, endDay2(), act(2, 5))).toThrow(/no kill left/);
  });

  it('still loses a Bulletproof life instead of killing outright', () => {
    const s = play(night1(['goon', 'strongman', 'bulletproof', V, V, V]), act(2, 3), resolve);
    expect([p(s, 3).alive, p(s, 3).extraLives]).toEqual([true, 0]);
  });
});

describe('Bodyguard (Town table: takes the attack meant for a player)', () => {
  it('takes the hit and dies; the guarded player lives', () => {
    const s = play(night1(['goon', 'bodyguard', V, V, V, V]), act(2, 3), kill(3), resolve);
    expect([p(s, 2).alive, p(s, 3).alive]).toEqual([false, true]);
  });

  it('Role clashes: Doctor and Bodyguard on the same player: Bodyguard takes the hit, and the Doctor can save the Bodyguard', () => {
    const s = play(night1(['goon', 'bodyguard', 'doctor', V, V, V]), act(2, 4), act(3, 4), kill(4), resolve);
    expect(p(s, 4).alive).toBe(true);
    expect(p(s, 2).alive).toBe(false);
    const saved = play(night1(['goon', 'bodyguard', 'doctor', V, V, V]), act(2, 4), act(3, 2), kill(4), resolve);
    expect([p(saved, 2).alive, p(saved, 4).alive]).toEqual([true, true]);
  });

  it('also kills the attacker only when the host turns it on (default off)', () => {
    const off = play(night1(['goon', 'bodyguard', V, V, V, V]), act(2, 3), kill(3), resolve);
    expect(p(off, 1).alive).toBe(true);
    const on = night1(['goon', 'bodyguard', V, V, V, V], { limits: { bodyguard: { killsAttacker: true } } });
    const s = play(on, act(2, 3), kill(3), resolve);
    expect([p(s, 1).alive, p(s, 2).alive, p(s, 3).alive]).toEqual([false, false, true]);
  });

  it('cannot cover the Strongman\'s kill from being lethal: the Bodyguard dies instead', () => {
    const s = play(night1(['goon', 'strongman', 'bodyguard', 'doctor', V, V]), act(3, 5), act(4, 3), act(2, 5), resolve);
    expect([p(s, 3).alive, p(s, 5).alive]).toEqual([false, true]);
  });
});

describe('Veteran (Town table: alert kills all visitors, 3 alerts)', () => {
  const vet = ['goon', 'veteran', 'doctor', V, V, V] as const;

  it('Role clashes: visitor to an alert Veteran dies, even if they came to help', () => {
    const s = play(night1([...vet]), act(2, 2), act(3, 2), resolve);
    expect([p(s, 3).alive, p(s, 2).alive]).toEqual([false, true]);
  });

  it('kills the Mafia member who carries out the kill on the Veteran', () => {
    const s = play(night1([...vet]), act(2, 2), kill(2), resolve);
    expect([p(s, 1).alive, p(s, 2).alive]).toEqual([false, false]);
  });

  it('spends an alert; stops at none left', () => {
    let s = night1([...vet]);
    s = play(s, act(2, 2), resolve);
    expect(p(s, 2).charges).toBe(2);
    expect(() => play(night1([...vet], { limits: { veteran: { alerts: 0 } } }), act(2, 2))).toThrow(/no alerts/);
  });

  it('a blocked alert is not spent and kills nobody (Role clashes: blocked limited-use power)', () => {
    const s = play(night1(['goon', 'veteran', 'escort', V, V, V]), act(3, 2), act(2, 2), kill(3), resolve);
    expect(p(s, 2).charges).toBe(3);
    expect(p(s, 1).alive).toBe(true);
  });

  it('can only go on alert, not target another player', () => {
    expect(() => play(night1([...vet]), act(2, 4))).toThrow();
  });
});

describe('Tracker (Town table: learns whom a player visited; step 7)', () => {
  it('learns whom the target visited', () => {
    const s = play(night1(['goon', 'tracker', 'doctor', V, V, V]), act(2, 3), act(3, 4), resolve);
    expect(s.nights[0]?.results).toContainEqual({ kind: 'tracker', player: id(2), target: id(3), visited: [id(4)] });
  });

  it('sees the Godfather\'s kill as a visit, and nothing from a blocked player', () => {
    const s = play(night1(['godfather', 'tracker', 'escort', V, V, V]), act(2, 1), act(3, 1), kill(4), resolve);
    expect(s.nights[0]?.results).toContainEqual({ kind: 'tracker', player: id(2), target: id(1), visited: [] });
    const open = play(night1(['godfather', 'tracker', V, V, V, V]), act(2, 1), kill(4), resolve);
    expect(open.nights[0]?.results).toContainEqual({ kind: 'tracker', player: id(2), target: id(1), visited: [id(4)] });
  });

  it('the Lookout does not see a Veteran visit themselves', () => {
    const s = play(night1(['goon', 'veteran', 'lookout', V, V, V]), act(2, 2), act(3, 2), resolve);
    expect(s.nights[0]?.results).toContainEqual({ kind: 'lookout', player: id(3), target: id(2), visitors: [] });
  });
});

describe('Consigliere (Mafia table: learns a player\'s exact role)', () => {
  it('gets the exact role', () => {
    const s = play(night1(['goon', 'consigliere', 'doctor', V, V, V]), act(2, 3), resolve);
    expect(s.nights[0]?.results).toContainEqual({ kind: 'consigliere', player: id(2), target: id(3), role: 'doctor' });
  });

  it('a blocked Consigliere learns nothing', () => {
    const s = play(night1(['goon', 'consigliere', 'escort', V, V, V]), act(3, 2), act(2, 4), resolve);
    expect(s.nights[0]?.results).toEqual([]);
  });

  it('the result goes only to the Consigliere\'s own view', () => {
    const s = play(night1(['goon', 'consigliere', 'doctor', V, V, V]), act(2, 3), resolve);
    const other = mafiaEngine.view(s, { kind: 'player', playerId: id(3) });
    expect(other.kind === 'player' && other.me.results).toEqual([]);
    const mine = mafiaEngine.view(s, { kind: 'player', playerId: id(2) });
    expect(mine.kind === 'player' && mine.me.results).toHaveLength(1);
  });
});

describe('Serial Killer (Third Party table: kills nightly; be the last one)', () => {
  it('kills every night and is visible to the Lookout', () => {
    const s = play(night1(['goon', 'serial-killer', 'lookout', V, V, V, V]), act(2, 4), act(3, 4), resolve);
    expect(p(s, 4).alive).toBe(false);
    expect(s.nights[0]?.results).toContainEqual({ kind: 'lookout', player: id(3), target: id(4), visitors: [id(2)] });
  });

  it('a Doctor shield stops it', () => {
    const s = play(night1(['goon', 'serial-killer', 'doctor', V, V, V, V]), act(2, 4), act(3, 4), resolve);
    expect(p(s, 4).alive).toBe(true);
  });

  it('reads Anti-Town to the Detective (Third Party)', () => {
    const s = play(night1(['goon', 'serial-killer', 'detective', V, V, V]), act(3, 2), resolve);
    expect(s.nights[0]?.results).toContainEqual({ kind: 'detective', player: id(3), target: id(2), reads: 'anti-town' });
  });

  it('Winning: Mafia cannot win and Town cannot win while a Serial Killer lives', () => {
    const roles = ['goon', 'serial-killer', V, V] as const;
    const s = night1([...roles]);
    expect(checkWin(s.players)).toBeNull();
    const noMafia = night1(['goon', 'serial-killer', V, V, V]);
    const players = noMafia.players.map((x) => (x.role === 'goon' ? { ...x, alive: false } : x));
    expect(checkWin(players)).toBeNull();
  });

  it('Winning: wins as the last player alive or one of the final two', () => {
    const s = night1(['goon', 'serial-killer', V, V, V]);
    const final2 = s.players.map((x) => (x.role === 'vanilla-townie' && x.id !== id(3) ? { ...x, alive: false } : x))
      .map((x) => (x.role === 'goon' ? { ...x, alive: false } : x));
    expect(checkWin(final2)).toEqual({ result: 'third-party', winners: [id(2)] });
    const alone = final2.map((x) => (x.id === id(3) ? { ...x, alive: false } : x));
    expect(checkWin(alone)).toEqual({ result: 'third-party', winners: [id(2)] });
  });

  it('Winning: Town wins once the Serial Killer and the Mafia are gone', () => {
    const s = night1(['goon', 'serial-killer', V, V, V]);
    const players = s.players.map((x) => (x.role === 'goon' || x.role === 'serial-killer' ? { ...x, alive: false } : x));
    expect(checkWin(players)?.result).toBe('town');
  });

  it('the night where the Serial Killer shoots the last rival ends the game for them', () => {
    const s = play(night1(['goon', 'serial-killer', V]), act(2, 3), kill(null), resolve);
    expect(s.outcome).toEqual({ result: 'third-party', winners: [id(2)] });
  });
});

function endDay2() {
  return { type: 'end-day' } as const;
}

describe('Strongman and the team kill (DECISIONS #32)', () => {
  it('by default the Strongman kill replaces the Mafia team kill: one death', () => {
    const s = play(night1(['goon', 'strongman', V, V, V, V]), act(2, 3), kill(4), resolve);
    expect(p(s, 3).alive).toBe(false);
    expect(p(s, 4).alive).toBe(true);
  });

  it('the team kill still lands on a night the Strongman does not act', () => {
    const s = play(night1(['goon', 'strongman', V, V, V, V]), kill(4), resolve);
    expect(p(s, 4).alive).toBe(false);
  });

  it('with the host setting "extra" both kills land', () => {
    const s = play(night1(['goon', 'strongman', V, V, V, V], { rules: { strongmanKill: 'extra' } }), act(2, 3), kill(4), resolve);
    expect(p(s, 3).alive).toBe(false);
    expect(p(s, 4).alive).toBe(false);
  });

  it('a blacked-out Strongman does not cancel the team kill', () => {
    const base = night1(['goon', 'strongman', V, V, V, V], { rules: { loadShedding: true } });
    const dark = { ...base, choices: { ...base.choices, blackout: 'strongman' as const } };
    const s = play(dark, act(2, 3), kill(4), resolve);
    // Same night as if the Strongman had not picked at all.
    const without = play(dark, kill(4), resolve);
    expect(p(s, 3).alive).toBe(true);
    expect(p(s, 4).alive).toBe(p(without, 4).alive);
  });
});
