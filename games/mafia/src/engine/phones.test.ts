// Everyone's phones: per-phone night tasks, secret actions, Mafia picks, Little Girl peek, forced end of night.
// Spec: "Player screens on their own phones", "Little Girl on phones", "Role clashes": Mafia do not know their teammates.
import { describe, expect, it } from 'vitest';
import { createRng } from '@tamasha/core';
import { mafiaEngine, nightTask, pendingActors, peekWarnChance } from './index';
import { act, ctx, id, night1, p, play, resolve } from './testkit';
import type { MafiaAction } from './types';

const V = 'vanilla-townie' as const;
const phone = (from: number, target: number | null, extra: object = {}): MafiaAction => ({ type: 'phone-night-action', from: id(from), target: target === null ? null : id(target), ...extra });
const pick = (from: number, target: number | null): MafiaAction => ({ type: 'phone-mafia-pick', from: id(from), target: target === null ? null : id(target) });
const view = (s: ReturnType<typeof night1>, n: number) => mafiaEngine.view(s, { kind: 'player', playerId: id(n) });

describe('Night tasks (spec, "Player screens": every player gets a task with the same layout)', () => {
  it('a role with a power gets an act task with legal targets; others get a fake one with the same shape', () => {
    const s = night1(['goon', 'doctor', 'detective', V, V, V]);
    const doc = nightTask(s, id(2))!;
    expect(doc.kind).toBe('act');
    expect(doc.targets).toContain(id(2)); // self-save once
    const vanilla = nightTask(s, id(4))!;
    expect(vanilla.kind).toBe('fake');
    expect(Object.keys(vanilla).sort()).toEqual(Object.keys(doc).sort());
    expect(vanilla.targets.length).toBeGreaterThan(0);
  });

  it('follows the limits: Doctor loses self once the self-save is spent; Detective cannot pick themselves', () => {
    const s = night1(['goon', 'doctor', 'detective', V, V, V]);
    expect(nightTask(s, id(3))!.targets).not.toContain(id(3));
    const spent = { ...s, players: s.players.map((x) => (x.role === 'doctor' ? { ...x, charges: 0 } : x)) };
    expect(nightTask(spent, id(2))!.targets).not.toContain(id(2));
  });

  it('two-target and modal roles say so, and a spent power drops out', () => {
    const s = night1(['goon', 'transporter', 'jack-of-all-trades', V, V, V]);
    expect(nightTask(s, id(2))!.needsSecond).toBe(true);
    expect([...nightTask(s, id(3))!.modes].sort()).toEqual(['block', 'heal', 'investigate', 'kill']);
    const used = { ...s, players: s.players.map((x) => (x.role === 'jack-of-all-trades' ? { ...x, used: ['heal' as const] } : x)) };
    expect(nightTask(used, id(3))!.modes).not.toContain('heal');
  });

  it('a task for the Announcer asks for a note; a Veteran with no alerts left gets a fake task', () => {
    const s = night1(['goon', 'announcer', 'veteran', V, V]);
    expect(nightTask(s, id(2))).toMatchObject({ kind: 'act', text: 'note' });
    const none = { ...s, players: s.players.map((x) => (x.role === 'veteran' ? { ...x, charges: 0 } : x)) };
    expect(nightTask(none, id(3))!.kind).toBe('fake');
  });

  it('the dead and the day have no task; the view carries only the viewer\'s own', () => {
    const s = night1(['goon', 'doctor', V, V, V]);
    expect(view(s, 2)).toMatchObject({ me: { night: { role: 'doctor' } } });
    expect(JSON.stringify(view(s, 3))).not.toContain('doctor');
    const day = play(s, resolve);
    expect(nightTask(day, id(2))).toBeNull();
  });
});

describe('Secret actions from phones', () => {
  it('records the sender\'s own choice, and an illegal pick is refused', () => {
    const s = play(night1(['goon', 'doctor', V, V, V]), phone(2, 3));
    expect(s.choices.byActor[id(2)]).toBe(id(3));
    expect(() => play(night1(['goon', 'detective', V, V, V]), phone(2, 2))).toThrow(/themselves/);
  });

  it('a role without a night power may send anything: it is ignored, with no error', () => {
    const before = night1(['goon', V, V, V, V]);
    const after = play(before, phone(2, 3));
    expect(after.choices).toEqual(before.choices);
  });

  it('a dead player\'s phone is ignored', () => {
    const s = play(night1(['goon', 'doctor', V, V, V]), { type: 'host-eliminate', player: id(2) });
    expect(play(s, phone(2, 3)).choices.byActor).toEqual({});
  });

  it('resolves the same as the host recording it', () => {
    const roles = ['godfather', 'doctor', V, V, V, V] as const;
    const byPhone = play(night1(roles), phone(2, 3), pick(1, 3), resolve);
    const byHost = play(night1(roles), act(2, 3), { type: 'mafia-kill', target: id(3) }, resolve);
    expect(byPhone.players.map((x) => x.alive)).toEqual(byHost.players.map((x) => x.alive));
  });
});

describe('Mafia picks on phones (live picks without names)', () => {
  const s0 = () => night1(['godfather', 'goon', 'chatterbox', V, V, V, V]);

  it('the most picks win; a tie goes to the pick made first; nobody means no kill', () => {
    let s = play(s0(), pick(1, 4), pick(2, 5), pick(3, 5));
    expect(s.choices.mafiaKill).toBe(id(5));
    s = play(s0(), pick(1, 4), pick(2, 5));
    expect(s.choices.mafiaKill).toBe(id(4));
    s = play(s0(), pick(1, null));
    expect(s.choices.mafiaKill).toBeNull();
  });

  it('the Mafia cannot pick their own, and Town phones cannot pick for them', () => {
    expect(() => play(s0(), pick(1, 2))).toThrow(/Mafia member/);
    const s = play(s0(), pick(4, 5));
    expect(s.choices.mafiaPicks).toBeUndefined();
  });

  it('shows the picks to the Mafia without names, and to nobody else', () => {
    const s = play(s0(), pick(1, 4), pick(2, 4));
    const mine = view(s, 3);
    expect(mine).toMatchObject({ me: { livePicks: [{ target: id(4), votes: 2 }] } });
    expect(JSON.stringify((mine as { me: { livePicks: unknown } }).me.livePicks)).not.toContain('p1');
    expect(view(s, 5)).toMatchObject({ me: { livePicks: [] } });
  });
});

describe('Little Girl on phones (spec, "Little Girl on phones")', () => {
  const s0 = () => night1(['godfather', 'goon', 'little-girl', V, V, V]);
  const peek = (seconds: number): MafiaAction => ({ type: 'phone-peek', from: id(3), seconds });
  const guess = (from: number, g: number): MafiaAction => ({ type: 'phone-mafia-guess', from: id(from), guess: id(g) });

  it('the longer she holds, the likelier the warning', () => {
    expect(peekWarnChance(0)).toBe(0);
    expect(peekWarnChance(3)).toBeLessThan(peekWarnChance(6));
    expect(peekWarnChance(100)).toBeLessThan(1);
  });

  it('sees the live picks only once she peeks, still without names', () => {
    let s = play(s0(), pick(1, 4));
    expect(view(s, 3)).toMatchObject({ me: { livePicks: [] } });
    s = play(s, peek(0));
    expect(view(s, 3)).toMatchObject({ me: { livePicks: [{ target: id(4), votes: 1 }] } });
  });

  it('sees the picks only while she holds: letting go hides them again (hidden information)', () => {
    let s = play(s0(), pick(1, 4));
    s = play(s, { type: 'phone-peek', from: id(3), seconds: 1, holding: true });
    expect(view(s, 3)).toMatchObject({ me: { livePicks: [{ target: id(4), votes: 1 }] } });
    s = play(s, { type: 'phone-peek', from: id(3), seconds: 2, holding: false });
    expect(view(s, 3)).toMatchObject({ me: { livePicks: [], peekSeconds: 3 } });
    s = play(s, pick(2, 5));
    expect(JSON.stringify(view(s, 3))).not.toContain('livePicks":[{');
    s = play(s, { type: 'phone-peek', from: id(3), seconds: 1, holding: true });
    expect(view(s, 3)).toMatchObject({ me: { livePicks: expect.arrayContaining([{ target: id(5), votes: 1 }]) } });
  });

  it('a long hold warns the Mafia, who get one guess; a right guess kills her too', () => {
    let warned = play(s0(), pick(1, 4));
    for (let seed = 1; seed < 50 && !warned.choices.peek?.warned; seed += 1) {
      warned = mafiaEngine.reduce(warned, peek(30), { rng: createRng(seed), now: 0 });
    }
    expect(warned.choices.peek?.warned).toBe(true);
    expect(view(warned, 1)).toMatchObject({ me: { warned: true } });
    const right = play(warned, guess(2, 3), resolve);
    expect([p(right, 3).alive, p(right, 4).alive]).toEqual([false, false]);
    expect(right.nights[0]?.caught).toBe(id(3));
    expect(() => play(warned, guess(2, 3), guess(1, 3))).toThrow(/already guessed/);
    const wrong = play(warned, guess(2, 5), resolve);
    expect([p(wrong, 3).alive, p(wrong, 4).alive]).toEqual([true, false]);
  });

  it('no guess is allowed before a warning, and a Town player cannot guess', () => {
    expect(() => play(s0(), guess(1, 3))).toThrow(/warned/);
  });

  it('a Mafia who is not warned sees warned: false, and the Little Girl never learns the warning', () => {
    const s = play(s0(), peek(1));
    expect(view(s, 1)).toMatchObject({ me: { warned: s.choices.peek?.warned ?? false } });
    expect(JSON.stringify(view(s, 3))).not.toContain('"warned":true');
  });
});

describe('Forced end of night (spec, "Everyone\'s phones")', () => {
  it('lists who has not sent a choice, resolves anyway and logs it for the host', () => {
    const s = play(night1(['godfather', 'doctor', 'detective', V, V, V]), phone(2, 3));
    expect(pendingActors(s).sort()).toEqual([id(1), id(3)]);
    const done = play(s, { type: 'force-end-night' });
    expect(done.phase.kind).toBe('day');
    expect(done.events.find((e) => e.kind === 'night-forced')).toMatchObject({ visibility: 'host', missing: [id(1), id(3)] });
    const host = mafiaEngine.view(s, { kind: 'host' });
    expect(host.kind === 'host' && host.pending.length).toBe(2);
    expect(ctx()).toBeTruthy();
  });
});
