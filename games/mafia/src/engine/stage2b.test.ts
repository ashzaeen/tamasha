// Stage 2, batch B: Transporter, Mafia Driver, Witch (control).
// Spec: "Night resolution order" step 1, "Town", "Mafia", "Third Party" tables, "Role clashes and edge cases".
import { describe, expect, it } from 'vitest';
import { act, id, kill, night1, p, play, resolve } from './testkit';

const V = 'vanilla-townie' as const;
const swap = (actor: number, a: number, b: number) => ({ type: 'night-action' as const, actor: id(actor), target: id(a), second: id(b) });

describe('Transporter (Town table: swaps two targets; resolution step 1)', () => {
  it('swaps the Mafia kill onto the other player', () => {
    const s = play(night1(['goon', 'transporter', V, V, V, V]), swap(2, 3, 4), kill(3), resolve);
    expect([p(s, 3).alive, p(s, 4).alive]).toEqual([true, false]);
    expect(s.nights[0]?.redirects).toEqual([{ by: id(2), kind: 'swap', a: id(3), b: id(4) }]);
  });

  it('swaps a Doctor save onto the other player', () => {
    const s = play(night1(['goon', 'transporter', 'doctor', V, V, V]), swap(2, 4, 5), act(3, 4), kill(5), resolve);
    // Doctor aimed at 4, lands on 5, so 5 is saved.
    expect(p(s, 5).alive).toBe(true);
  });

  it('Role clashes: an Escort targeting the Transporter has no effect, since redirects happen first', () => {
    const s = play(night1(['goon', 'transporter', 'escort', V, V, V]), swap(2, 4, 5), act(3, 2), kill(4), resolve);
    expect(p(s, 5).alive).toBe(false);
    expect(p(s, 4).alive).toBe(true);
  });

  it('Role clashes: Detective\'s target was swapped: result is about the new target', () => {
    const s = play(night1(['goon', 'transporter', 'detective', V, V, V]), swap(2, 4, 1), act(3, 4), resolve);
    const r = s.nights[0]?.results[0];
    expect(r).toMatchObject({ kind: 'detective', target: id(1), reads: 'anti-town' });
  });

  it('needs two different targets and cannot swap itself', () => {
    const base = night1(['goon', 'transporter', V, V, V, V]);
    expect(() => play(base, act(2, 3))).toThrow(/two targets/);
    expect(() => play(base, swap(2, 3, 3))).toThrow(/different/);
    expect(() => play(base, swap(2, 2, 3))).toThrow(/themselves/);
  });

  it('a single-target role cannot send a second target', () => {
    expect(() => play(night1(['goon', 'doctor', V, V, V]), swap(2, 3, 4))).toThrow(/single target/);
  });

  it('the Veteran\'s alert is not swapped away', () => {
    const s = play(night1(['goon', 'transporter', 'veteran', V, V, V]), swap(2, 3, 4), act(3, 3), resolve);
    expect(p(s, 3).charges).toBe(2);
  });
});

describe('Mafia Driver (Mafia table: swaps two targets)', () => {
  it('swaps the Detective\'s check and reads like the Transporter', () => {
    const s = play(night1(['goon', 'mafia-driver', 'detective', V, V, V]), swap(2, 4, 5), act(3, 4), resolve);
    expect(s.nights[0]?.results[0]).toMatchObject({ target: id(5), reads: 'town' });
  });

  it('is acting as a redirect, so two swaps compose in seat order', () => {
    const s = play(night1(['goon', 'mafia-driver', 'transporter', V, V, V]), swap(2, 4, 5), swap(3, 5, 6), kill(4), resolve);
    // Driver swaps 4<->5: kill on 5. Transporter then swaps 5<->6: kill on 6? Order is Transporter first, then Driver.
    expect(s.nights[0]?.redirects.map((r) => r.by)).toEqual([id(3), id(2)]);
    expect(p(s, 6).alive).toBe(true);
    expect([p(s, 4).alive, p(s, 5).alive]).toEqual([true, false]);
  });
});

describe('Witch (Third Party table: redirects another player\'s action)', () => {
  it('sends the Doctor\'s save onto another player', () => {
    const s = play(night1(['goon', 'witch', 'doctor', V, V, V]), swap(2, 3, 5), act(3, 4), kill(4), resolve);
    expect(p(s, 4).alive).toBe(false);
  });

  it('turns the Vigilante\'s shot onto the chosen player', () => {
    const s = play(night1(['goon', 'witch', 'vigilante', V, V, V], { rules: { nightOneKill: false } }), swap(2, 3, 4), act(3, 5), resolve);
    expect([p(s, 4).alive, p(s, 5).alive]).toEqual([false, true]);
  });

  it('Role clashes: an Escort targeting the Witch has no effect', () => {
    const s = play(night1(['goon', 'witch', 'escort', 'doctor', V, V]), swap(2, 4, 5), act(3, 2), act(4, 6), kill(5), resolve);
    expect(p(s, 5).alive).toBe(true);
  });

  it('cannot aim the victim at the victim themselves', () => {
    expect(() => play(night1(['goon', 'witch', V, V, V]), swap(2, 3, 3))).toThrow(/different/);
  });

  it('redirects the Mafia kill when the Witch controls the killer', () => {
    const s = play(night1(['godfather', 'witch', V, V, V, V]), swap(2, 1, 5), kill(3), resolve);
    expect([p(s, 3).alive, p(s, 5).alive]).toEqual([true, false]);
  });
});
