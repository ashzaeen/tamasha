import { playerId } from '@tamasha/core';
import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, mafiaEngine, newGame, type BuiltRoleId, type MafiaPlayerView, type MafiaSettings, type MafiaState } from '../engine';
import { act } from './game';
import { aliveList, canPeek, canStepIn, canWriteWill, revealedCardOf, dayWills, guessTargets, phoneStage, voteTargets, votersByChoice } from './phone';

const id = (n: number) => playerId(`p${n}`);
const ROLES: BuiltRoleId[] = ['goon', 'detective', 'vanilla-townie', 'doctor', 'vanilla-townie', 'vanilla-townie'];

function dealt(): MafiaState {
  const deck: Partial<Record<BuiltRoleId, number>> = {};
  for (const r of ROLES) deck[r] = (deck[r] ?? 0) + 1;
  const settings: MafiaSettings = { ...DEFAULT_SETTINGS, setup: { kind: 'custom', roles: deck } };
  return newGame(settings, ROLES.map((_, i) => ({ id: id(i + 1), name: `P${i + 1}` })), deck, ROLES);
}
const run = (s: MafiaState, a: Parameters<typeof act>[1]) => act(s, a, 1, 0);
const viewOf = (s: MafiaState, n: number) => mafiaEngine.view(s, { kind: 'player', playerId: id(n) }) as MafiaPlayerView;

describe("A player's own phone (spec: Player screens; Dealing on everyone's phones)", () => {
  it('after the deal, the phone holds only its own card', () => {
    const s = dealt();
    expect(phoneStage(viewOf(s, 3))).toEqual({ kind: 'deal' });
    const json = JSON.stringify(viewOf(s, 3));
    for (const r of ['goon', 'detective', 'doctor']) expect(json).not.toContain(`"${r}"`);
  });

  it('at night each phone has a turn: a power, a Mafia pick or a decoy; it shows sent once the engine has it', () => {
    let s = run(dealt(), { type: 'start' });
    const det = phoneStage(viewOf(s, 2));
    expect(det).toMatchObject({ kind: 'night', sent: false });
    expect(det.kind === 'night' && det.turn?.power?.kind).toBe('act');
    const townie = phoneStage(viewOf(s, 3));
    expect(townie.kind === 'night' && townie.turn?.power?.kind).toBe('fake');
    expect(townie).toMatchObject({ sent: false });
    s = run(s, { type: 'phone-night-action', from: id(2), target: id(1) });
    expect(phoneStage(viewOf(s, 2))).toMatchObject({ kind: 'night', sent: true });
    s = run(s, { type: 'phone-mafia-pick', from: id(1), target: id(3) });
    expect(phoneStage(viewOf(s, 1))).toMatchObject({ kind: 'night', sent: true });
  });

  it('a Townie phone never sees the Mafia\'s live picks', () => {
    const s = run(run(dealt(), { type: 'start' }), { type: 'phone-mafia-pick', from: id(1), target: id(3) });
    const st = phoneStage(viewOf(s, 3));
    expect(st.kind === 'night' && st.turn?.livePicks).toEqual([]);
    expect(JSON.stringify(viewOf(s, 3))).not.toContain('mafiaPicks');
  });

  it('by day the phone shows the morning news and, while the vote is open, whom it voted for (Voting)', () => {
    let s = run(dealt(), { type: 'start' });
    s = run(s, { type: 'mafia-kill', target: id(6) });
    s = run(s, { type: 'resolve-night' });
    const day = phoneStage(viewOf(s, 3));
    expect(day).toMatchObject({ kind: 'day', voting: false, news: [{ kind: 'death', player: id(6) }] });
    expect(aliveList(viewOf(s, 3)).map((p) => p.id)).not.toContain(id(6));
    s = run(s, { type: 'start-vote' });
    expect(voteTargets(viewOf(s, 3))).toEqual([id(1), id(2), id(3), id(4), id(5)]);
    s = run(s, { type: 'cast-vote', from: id(3), choice: id(1) });
    expect(phoneStage(viewOf(s, 3))).toMatchObject({ kind: 'day', voting: true, myVote: id(1) });
    expect(phoneStage(viewOf(s, 4))).toMatchObject({ myVote: undefined });
  });

  it('a dead player waits at night', () => {
    let s = run(dealt(), { type: 'start' });
    s = run(run(s, { type: 'mafia-kill', target: id(6) }), { type: 'resolve-night' });
    s = run(s, { type: 'end-day' });
    expect(phoneStage(viewOf(s, 6))).toEqual({ kind: 'night', turn: null, sent: true });
  });
});

describe('Wills on phones (spec "Wills": up to 280 characters, editable while alive, locked at death)', () => {
  it('a living player may write once the game is on, only with the house rule on', async () => {
    const s = dealt();
    expect(canWriteWill(viewOf(s, 3))).toBe(false); // still dealing
    const night = run(s, { type: 'start' });
    expect(canWriteWill(viewOf(night, 3))).toBe(true);
    const off = { ...night, settings: { ...night.settings, houseRules: { ...night.settings.houseRules, wills: false } } };
    expect(canWriteWill(viewOf(off, 3))).toBe(false);
  });

  it("a will stays private until its writer dies, then is read with the news", async () => {
    const { newsFromView } = await import('./day');
    let s = run(dealt(), { type: 'start' });
    s = run(s, { type: 'set-will', player: id(3), text: 'It was the tea seller.' });
    expect(viewOf(s, 3).me.will).toBe('It was the tea seller.');
    expect(JSON.stringify(viewOf(s, 4))).not.toContain('tea seller');
    s = run(s, { type: 'mafia-kill', target: id(3) });
    s = run(s, { type: 'resolve-night' });
    const news = newsFromView(viewOf(s, 4));
    expect(news).toContainEqual(expect.objectContaining({ kind: 'death', player: id(3), will: 'It was the tea seller.' }));
    expect(canWriteWill(viewOf(s, 3))).toBe(false);
  });

  it("a player voted out by day has their will read with today's news", () => {
    let s = run(dealt(), { type: 'start' });
    s = run(s, { type: 'set-will', player: id(5), text: 'Check P1.' });
    s = run(s, { type: 'mafia-kill', target: null });
    s = run(s, { type: 'resolve-night' });
    expect(dayWills(viewOf(s, 2))).toEqual([]);
    s = run(s, { type: 'start-vote' });
    s = run(s, { type: 'vote-out', target: id(5) });
    if (s.phase.kind === 'day' && s.phase.step.kind !== 'discussion') s = run(s, { type: 'confirm-vote-out' });
    expect(dayWills(viewOf(s, 2))).toEqual([{ name: 'P5', will: 'Check P1.' }]);
  });
});

describe('Little Girl on phones (spec "Little Girl on phones" 1-3)', () => {
  const GIRL: BuiltRoleId[] = ['goon', 'goon', 'little-girl', 'vanilla-townie', 'vanilla-townie', 'vanilla-townie'];
  const night = () => {
    const deck: Partial<Record<BuiltRoleId, number>> = {};
    for (const r of GIRL) deck[r] = (deck[r] ?? 0) + 1;
    const settings: MafiaSettings = { ...DEFAULT_SETTINGS, setup: { kind: 'custom', roles: deck } };
    return run(newGame(settings, GIRL.map((_, i) => ({ id: id(i + 1), name: `P${i + 1}` })), deck, GIRL), { type: 'start' });
  };

  it('only a living Little Girl may peek, and only at night', () => {
    const s = night();
    expect(canPeek(viewOf(s, 3))).toBe(true);
    expect(canPeek(viewOf(s, 4))).toBe(false);
  });

  it('the press shows the picks without names; nobody is warned at 0 s', () => {
    let s = run(night(), { type: 'phone-mafia-pick', from: id(1), target: id(5) });
    s = run(s, { type: 'phone-peek', from: id(3), seconds: 0 });
    expect(viewOf(s, 3).me.livePicks).toEqual([{ target: id(5), votes: 1 }]);
    expect(JSON.stringify(viewOf(s, 3).me.livePicks)).not.toContain('"p1"');
    expect(guessTargets(viewOf(s, 1))).toEqual([]);
  });

  it('warned Mafia may guess any living player but themselves and their known teammates', () => {
    const s0 = night();
    const warned = { ...s0, choices: { ...s0.choices, peek: { girl: id(3), seconds: 9, warned: true } } };
    const targets = guessTargets(viewOf(warned, 1));
    expect(targets).toEqual([id(3), id(4), id(5), id(6)]);
    expect(guessTargets(viewOf(warned, 4))).toEqual([]);
  });
});

describe('Proxy at a verdict on phones (Table rulings: Proxy)', () => {
  it('the living Proxy, and nobody else, gets the step-in key; never for themselves', () => {
    const R: BuiltRoleId[] = ['goon', 'proxy', 'vanilla-townie', 'vanilla-townie', 'vanilla-townie', 'vanilla-townie'];
    const deck: Partial<Record<BuiltRoleId, number>> = { goon: 1, proxy: 1, 'vanilla-townie': 4 };
    const settings: MafiaSettings = { ...DEFAULT_SETTINGS, setup: { kind: 'custom', roles: deck } };
    let s = run(newGame(settings, R.map((_, i) => ({ id: id(i + 1), name: `P${i + 1}` })), deck, R), { type: 'start' });
    s = run(s, { type: 'mafia-kill', target: null });
    s = run(s, { type: 'resolve-night' });
    s = run(s, { type: 'start-vote' });
    const accused = run(s, { type: 'vote-out', target: id(4) });
    expect(accused.phase.kind === 'day' && accused.phase.step.kind).toBe('verdict');
    expect(canStepIn(viewOf(accused, 2))).toBe(true);
    expect(canStepIn(viewOf(accused, 3))).toBe(false);
    const self = run(s, { type: 'vote-out', target: id(2) });
    expect(canStepIn(viewOf(self, 2))).toBe(false);
  });
});

describe('after the vote on phones', () => {
  it('a dead card shows only if the house rules reveal it (public events only)', () => {
    let s = run(dealt(), { type: 'start' });
    s = run(s, { type: 'mafia-kill', target: id(3) });
    s = run(s, { type: 'resolve-night' });
    expect(revealedCardOf(viewOf(s, 2), id(3))).toBeNull();
    const shown = { ...dealt(), settings: { ...dealt().settings, houseRules: { ...dealt().settings.houseRules, revealDeadCard: true } } };
    let t = run(shown, { type: 'start' });
    t = run(t, { type: 'mafia-kill', target: id(3) });
    t = run(t, { type: 'resolve-night' });
    expect(revealedCardOf(viewOf(t, 2), id(3))).toEqual({ role: 'vanilla-townie', custom: null });
  });
});

describe('Live voters on phones (spec "Player screens": Vote, live vote counts and voters)', () => {
  it('groups voters under each choice, nobody included, in first-picked order', () => {
    const [a, b, c, d] = ['a', 'b', 'c', 'd'].map((x) => playerId(x));
    expect(votersByChoice([{ voter: a!, choice: c! }, { voter: b!, choice: null }, { voter: d!, choice: c! }])).toEqual([
      { choice: c, voters: [a, d] },
      { choice: null, voters: [b] },
    ]);
    expect(votersByChoice([])).toEqual([]);
  });
});
