// Stage 2, batch E: Arsonist, Hammerer, Jack of All Trades, Jack of All Scums, Witch potions.
// Spec: Third Party, Town and Mafia tables, "Winning", "Voting", "Role clashes and edge cases".
import { describe, expect, it } from 'vitest';
import { mafiaEngine } from './index';
import type { PowerMode } from './roles';
import { act, endDay, id, kill, night1, p, play, resolve, startVote, votes } from './testkit';
import { checkWin } from './win';

const V = 'vanilla-townie' as const;
const igniteAct = (n: number) => ({ type: 'night-action' as const, actor: id(n), target: null, execute: true });
const pick = (actor: number, target: number, mode: PowerMode) => ({ type: 'night-action' as const, actor: id(actor), target: id(target), mode });

describe('Arsonist (Third Party table: douses a player, or ignites everyone doused)', () => {
  it('dousing kills nobody; igniting burns everyone doused', () => {
    let s = play(night1(['goon', 'arsonist', V, V, V, V]), act(2, 3), resolve);
    expect(s.doused).toEqual([id(3)]);
    expect(s.nights[0]?.deaths).toEqual([]);
    s = play(s, endDay, act(2, 4), resolve, endDay, igniteAct(2), resolve);
    expect([p(s, 3).alive, p(s, 4).alive, p(s, 5).alive]).toEqual([false, false, true]);
    expect(s.doused).toEqual([]);
  });

  it('Role clashes: Arsonist ignites a protected player: fire ignores protection', () => {
    let s = play(night1(['goon', 'arsonist', 'doctor', V, V, V]), act(2, 4), resolve, endDay);
    s = play(s, igniteAct(2), act(3, 4), resolve);
    expect(p(s, 4).alive).toBe(false);
  });

  it('a blocked Arsonist does not ignite', () => {
    let s = play(night1(['goon', 'arsonist', 'escort', V, V, V]), act(2, 4), resolve, endDay);
    s = play(s, igniteAct(2), act(3, 2), resolve);
    expect(p(s, 4).alive).toBe(true);
    expect(s.doused).toEqual([id(4)]);
  });

  it('cannot douse and ignite in one night', () => {
    expect(() => play(night1(['goon', 'arsonist', V, V, V]), { type: 'night-action', actor: id(2), target: id(3), execute: true })).toThrow();
  });

  it('wins as the last or one of the final two, and the Mafia cannot win while it lives', () => {
    const base = night1(['goon', 'arsonist', V, V]).players;
    expect(checkWin(base.map((x) => (x.id === id(3) || x.id === id(4) ? { ...x, alive: false } : x)))).toMatchObject({ result: 'third-party', winners: [id(2)] });
    expect(checkWin(base.map((x) => (x.id === id(4) ? { ...x, alive: false } : x)))).toBeNull();
    expect(checkWin(base)).toBeNull();
  });
});

describe('Hammerer (Mafia table: vote secretly counts as two)', () => {
  const s0 = () => play(night1(['hammerer', V, V, V, V], { rules: { nightOneKill: false } }), resolve, startVote);

  it('counts two in the result, but the table sees one', () => {
    const s = play(s0(), votes([1, 2], [3, 2], [4, 2], [5, 4]));
    expect(s.days[0]?.rounds[0]?.tally).toEqual({ [id(2)]: 4, [id(4)]: 1 });
    expect(s.days[0]?.votedOut).toBe(id(2));
    const view = mafiaEngine.view(s, { kind: 'public' });
    expect(view.kind === 'public' && view.days[0]?.rounds[0]?.tally).toEqual({ [id(2)]: 3, [id(4)]: 1 });
    expect(JSON.stringify(mafiaEngine.view(s, { kind: 'player', playerId: id(3) }))).not.toContain('"shown"');
  });

  it('counts toward the majority of votes that can be cast', () => {
    // 6 votes can be cast; 4 is a majority. Hammerer (2) + one more is only 3.
    const s = play(s0(), votes([1, 2], [3, 2]));
    expect(s.days[0]?.votedOut).toBeNull();
  });
});

describe('Jack of All Trades (Town table: heal, kill, block, investigate; each once, one a night)', () => {
  const jack = () => night1(['goon', 'jack-of-all-trades', V, V, V, V]);

  it('heals like a Doctor', () => {
    const s = play(jack(), pick(2, 3, 'heal'), kill(3), resolve);
    expect(p(s, 3).alive).toBe(true);
    expect(p(s, 2).used).toEqual(['heal']);
  });

  it('kills like a Vigilante, and the cause is its own', () => {
    const s = play(night1(['goon', 'jack-of-all-trades', V, V, V, V], { rules: { nightOneKill: false } }), pick(2, 3, 'kill'), resolve);
    expect(p(s, 3).alive).toBe(false);
    expect(s.nights[0]?.attacks[0]?.causes).toEqual(['jack']);
  });

  it('blocks and investigates', () => {
    const b = play(night1(['goon', 'jack-of-all-trades', 'doctor', V, V, V]), pick(2, 3, 'block'), act(3, 4), kill(4), resolve);
    expect(p(b, 4).alive).toBe(false);
    const i = play(jack(), pick(2, 1, 'investigate'), resolve);
    expect(i.nights[0]?.results[0]).toMatchObject({ kind: 'detective', target: id(1), reads: 'anti-town' });
  });

  it('each power once only', () => {
    const s = play(jack(), pick(2, 3, 'heal'), resolve, endDay);
    expect(() => play(s, pick(2, 4, 'heal'))).toThrow(/already used/);
    expect(() => play(s, pick(2, 4, 'kill'))).not.toThrow();
  });

  it('a blocked use is not spent', () => {
    const s = play(night1(['goon', 'jack-of-all-trades', 'escort', V, V, V]), act(3, 2), pick(2, 4, 'kill'), resolve);
    expect(p(s, 2).used ?? []).toEqual([]);
  });

  it('needs a power, and other roles cannot send one', () => {
    expect(() => play(jack(), act(2, 3))).toThrow(/pick a power/);
    expect(() => play(night1(['goon', 'doctor', V, V, V]), pick(2, 3, 'heal'))).toThrow(/no power to pick/);
  });
});

describe('Jack of All Scums (Mafia table: single-use mix of Mafia powers)', () => {
  it('blocks, frames, reads a role, or makes a strong kill, once each', () => {
    const read = play(night1(['goon', 'jack-of-all-scums', V, V, V, V]), pick(2, 3, 'read'), resolve);
    expect(read.nights[0]?.results[0]).toMatchObject({ kind: 'consigliere', role: 'vanilla-townie' });
    const strong = play(night1(['goon', 'jack-of-all-scums', 'doctor', V, V, V]), pick(2, 4, 'kill'), act(3, 4), resolve);
    expect(p(strong, 4).alive).toBe(false);
    const framed = play(night1(['goon', 'jack-of-all-scums', 'detective', V, V, V]), pick(2, 4, 'frame'), act(3, 4), resolve);
    expect(framed.nights[0]?.results[0]).toMatchObject({ kind: 'detective', reads: 'anti-town' });
  });
});

describe('Witch potions (Town table: one save and one poison, once each, one a night)', () => {
  const w = () => night1(['goon', 'witch-potions', V, V, V, V], { rules: { nightOneKill: false } });

  it('poison kills, save protects, each once', () => {
    const s = play(w(), pick(2, 3, 'poison'), resolve);
    expect(p(s, 3).alive).toBe(false);
    expect(s.nights[0]?.attacks[0]?.causes).toEqual(['poison']);
    expect(() => play(s, endDay, pick(2, 4, 'poison'))).toThrow(/already used/);
    const saved = play(night1(['goon', 'witch-potions', V, V, V, V]), pick(2, 3, 'save'), kill(3), resolve);
    expect(p(saved, 3).alive).toBe(true);
  });

  it('cannot use other Jack powers', () => {
    expect(() => play(w(), pick(2, 3, 'heal'))).toThrow(/pick a power/);
  });
});
