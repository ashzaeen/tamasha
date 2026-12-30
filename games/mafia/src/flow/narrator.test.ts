import { playerId } from '@tamasha/core';
import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, newGame, type BuiltRoleId, type MafiaSettings, type MafiaState } from '../engine';
import { act } from './game';
import { actTurn, appBlockedRoles, beginTurn, endTurn, holder, startNarratedNight, startResults, tonightsResults, turnActions, turnReady } from './narrator';

const id = (n: number) => playerId(`p${n}`);
// Seat order matters: the Detective (p2) acts before the Framer (p4).
const ROLES: BuiltRoleId[] = ['goon', 'detective', 'vanilla-townie', 'framer', 'doctor', 'vanilla-townie'];

function table(): MafiaState {
  const deck: Partial<Record<BuiltRoleId, number>> = {};
  for (const r of ROLES) deck[r] = (deck[r] ?? 0) + 1;
  const settings: MafiaSettings = { ...DEFAULT_SETTINGS, narrator: 'app', setup: { kind: 'custom', roles: deck } };
  return act(newGame(settings, ROLES.map((_, i) => ({ id: id(i + 1), name: `P${i + 1}` })), deck, ROLES), { type: 'start' }, 1, 0);
}
const run = (s: MafiaState, a: Parameters<typeof act>[1]) => act(s, a, 1, 0);

describe('One phone, app narrator: the night (spec: Modes; Night, "each living player takes a private turn")', () => {
  it('passes the phone to every living player in seat order, then round again for results', () => {
    const game = table();
    let n = startNarratedNight(game);
    expect(n.order).toEqual(ROLES.map((_, i) => id(i + 1)));
    const seen: string[] = [];
    for (;;) {
      expect(n.stage).toBe('pass');
      seen.push(holder(n)!);
      const r = endTurn(beginTurn(n));
      if (r.done) break;
      n = r.night;
    }
    expect(seen).toEqual(n.order);
    n = startResults(n);
    expect(n).toMatchObject({ round: 'results', index: 0, stage: 'pass' });
  });

  it('players without a power get a decoy with the same list of names (Night: decoy question)', () => {
    const game = table();
    const townie = actTurn(game, id(3));
    expect(townie.power?.kind).toBe('fake');
    expect(townie.power?.targets.length).toBeGreaterThan(0);
    expect(townie.mafia).toBeNull();
    expect(actTurn(game, id(2)).power?.kind).toBe('act');
    expect(actTurn(game, id(1)).mafia?.targets.length).toBeGreaterThan(0);
  });

  it('a turn shows only the holder\'s own view: no other card, no Mafia picks for Town (hidden information)', () => {
    let game = table();
    game = run(game, { type: 'phone-mafia-pick', from: id(1), target: id(3) });
    for (const who of [id(2), id(3), id(5), id(6)]) {
      const json = JSON.stringify(actTurn(game, who));
      for (const other of ROLES.filter((r) => r !== actTurn(game, who).role)) expect(json).not.toContain(`"${other}"`);
      expect(actTurn(game, who).livePicks).toEqual([]);
      expect(actTurn(game, who).teammates).toEqual([]);
    }
    // The Framer is Mafia: sees the team's pick as a count, and the Goon as a teammate (house rule on by default).
    const framer = actTurn(game, id(4));
    expect(framer.livePicks).toEqual([{ target: id(3), votes: 1 }]);
    expect(framer.teammates).toEqual([id(1)]);
  });

  it('results come from the whole night: a Framer later in the order still frames the Detective\'s pick (Night resolution order)', () => {
    let game = table();
    const n = startNarratedNight(game);
    game = run(game, { type: 'phone-mafia-pick', from: id(1), target: id(3) });
    game = run(game, { type: 'phone-night-action', from: id(2), target: id(6) }); // Detective checks P6
    game = run(game, { type: 'phone-night-action', from: id(4), target: id(6) }); // Framer frames P6, later in the order
    game = run(game, { type: 'phone-night-action', from: id(5), target: id(3) }); // Doctor saves P3
    game = run(game, { type: 'resolve-night' });
    const r = startResults(n);
    expect(tonightsResults(game, r, id(2))).toEqual([expect.objectContaining({ kind: 'detective', target: id(6), reads: 'anti-town' })]);
    for (const who of [id(1), id(3), id(4), id(5), id(6)]) expect(tonightsResults(game, r, who)).toEqual([]);
    // Next night shows only that night's news, not last night's again.
    const n2 = startNarratedNight(run(game, { type: 'end-day' }));
    expect(tonightsResults(run(game, { type: 'end-day' }), startResults(n2), id(2))).toEqual([]);
  });

  it('roles one phone cannot run with the app narrating are flagged (What works where)', () => {
    expect(appBlockedRoles({ jailor: 1, goon: 1, medium: 0 })).toEqual(['jailor']);
    expect(appBlockedRoles({ goon: 1 })).toEqual([]);
  });
});

describe('Night turn actions (spec: Player screens, Night; Night: decoy question)', () => {
  it('a decoy sends nothing; a power sends a phone action from the holder; a Mafia pick follows', () => {
    const game = table();
    const townie = actTurn(game, id(3));
    expect(turnReady(townie, {})).toBe(false);
    expect(turnReady(townie, { pick: id(1) })).toBe(true);
    expect(turnActions(id(3), townie, { pick: id(1) })).toEqual([]);
    const det = actTurn(game, id(2));
    expect(turnActions(id(2), det, { pick: id(6) })).toEqual([{ type: 'phone-night-action', from: id(2), target: id(6) }]);
    const framer = actTurn(game, id(4));
    expect(turnReady(framer, { pick: id(6) })).toBe(false);
    const acts = turnActions(id(4), framer, { pick: id(6), teamPick: id(3) });
    expect(acts).toEqual([
      { type: 'phone-night-action', from: id(4), target: id(6) },
      { type: 'phone-mafia-pick', from: id(4), target: id(3) },
    ]);
    // The engine takes them as they are.
    acts.reduce((s, a) => run(s, a), game);
  });
});
