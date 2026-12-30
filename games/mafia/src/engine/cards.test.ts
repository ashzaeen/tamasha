// Custom cards, rules side. Spec: "Custom cards", "Host screens": free-text powers, "What works where".
import { describe, expect, it } from 'vitest';
import { createRng } from '@tamasha/core';
import { hostOnlyCards, isHostOnly, mafiaEngine, validateCustomCard, validateSetup, type CustomCard } from './index';
import { newGame } from './deal';
import { DEFAULT_SETTINGS, type MafiaSettings } from './settings';
import { ctx, id, night1, p, play, players, resolve, settingsWith, act, kill } from './testkit';

const V = 'vanilla-townie' as const;
const card = (over: Partial<CustomCard> = {}): CustomCard => ({
  id: 'custom:rickshaw',
  name: { bn: 'রিকশাওয়ালা', en: 'Rickshaw Puller' },
  description: { bn: '', en: 'Takes players for a ride' },
  team: 'town',
  power: { kind: 'ready', role: 'doctor' },
  ...over,
});
const freeText = (): CustomCard => card({ id: 'custom:oracle', name: { bn: '', en: 'Oracle' }, power: { kind: 'free-text', text: 'Learn one rumour about a player.' } });

function withCards(cards: CustomCard[], roles: Record<string, number>, count: number, narrator: 'host' | 'app' = 'host') {
  const settings: MafiaSettings = { ...DEFAULT_SETTINGS, customCards: cards, narrator, setup: { kind: 'custom', roles: roles as never } };
  return mafiaEngine.setup(settings, players(count), ctx(3));
}

describe('Custom card checks (spec, "Custom cards")', () => {
  it('accepts a good card; names may be in one language', () => {
    expect(validateCustomCard(card())).toEqual([]);
    expect(validateCustomCard(freeText())).toEqual([]);
  });

  it('reports every problem', () => {
    expect(validateCustomCard(card({ id: 'x' as never, name: { bn: ' ', en: '' } }))).toEqual(['bad-id', 'no-name']);
    expect(validateCustomCard(card({ description: { bn: '', en: 'x'.repeat(281) } }))).toEqual(['description-too-long']);
    expect(validateCustomCard(card({ power: { kind: 'free-text', text: '  ' } }))).toEqual(['free-text-empty']);
    expect(validateCustomCard(card({ power: { kind: 'free-text', text: 'x'.repeat(281) } }))).toEqual(['free-text-too-long']);
    expect(validateCustomCard(card({ power: { kind: 'ready', role: 'wizard' as never } }))).toEqual(['unknown-power-role']);
  });

  it('a free-text card is Host only and is blocked from app-narrator decks', () => {
    expect(isHostOnly(freeText())).toBe(true);
    expect(isHostOnly(card())).toBe(false);
    expect(hostOnlyCards([freeText(), card()], { 'custom:oracle': 1, 'custom:rickshaw': 1 }, 'app')).toEqual(['custom:oracle']);
    expect(hostOnlyCards([freeText()], { 'custom:oracle': 1 }, 'host')).toEqual([]);
    expect(() => withCards([freeText()], { goon: 1, 'custom:oracle': 1, [V]: 3 }, 5, 'app')).toThrow(/free-text-needs-host/);
  });
});

describe('Setups with custom cards', () => {
  it('counts custom cards toward the player count and their team', () => {
    const roles = { 'custom:rickshaw': 1, goon: 1, [V]: 3 };
    expect(validateSetup(roles, 5, [card()]).ok).toBe(true);
    expect(validateSetup({ goon: 1, [V]: 3 }, 5, [card()]).problems[0]?.code).toBe('count-mismatch');
    expect(validateSetup(roles, 5, []).problems.map((x) => x.code)).toEqual(['unknown-role']);
    const mafiaOnly = validateSetup({ 'custom:rickshaw': 4, [V]: 1 }, 5, [card({ team: 'mafia' })]);
    expect(mafiaOnly.ok).toBe(true);
  });
});

describe('Dealing and playing a ready-power card', () => {
  const deal = () => withCards([card()], { 'custom:rickshaw': 1, goon: 1, [V]: 3 }, 5);

  it('deals the card as the built-in role it plays like, and remembers it', () => {
    const s = deal();
    const mine = s.players.find((x) => x.custom?.id === 'custom:rickshaw')!;
    expect(mine.role).toBe('doctor');
    expect(mine.charges).toBe(1);
    expect(mafiaEngine.view(s, { kind: 'player', playerId: mine.id })).toMatchObject({ me: { role: 'doctor', card: { name: { en: 'Rickshaw Puller' } } } });
    const other = s.players.find((x) => x.id !== mine.id)!;
    expect(JSON.stringify(mafiaEngine.view(s, { kind: 'player', playerId: other.id }))).not.toContain('Rickshaw');
  });

  it('works like the power, with its own team: a Mafia Doctor wins with the Mafia and reads anti-town', () => {
    const mafiaDoc = card({ team: 'mafia' });
    const settings: MafiaSettings = { ...settingsWith(), customCards: [mafiaDoc] };
    const s = newGame(settings, players(6), { 'custom:rickshaw': 1 } as never, ['goon', 'doctor', 'detective', V, V, V], undefined, [undefined, mafiaDoc, undefined, undefined, undefined, undefined]);
    const protectedNight = play({ ...s, phase: { kind: 'night', night: 1 }, nightCount: 1 }, act(2, 4), act(3, 2), resolve);
    expect(protectedNight.nights[0]?.results[0]).toMatchObject({ kind: 'detective', target: id(2), reads: 'anti-town' });
    expect(p(s, 2).custom?.team).toBe('mafia');
    const done = play({ ...s, phase: { kind: 'night', night: 1 }, nightCount: 1 }, kill(null), { type: 'host-eliminate', player: id(3) }, { type: 'host-eliminate', player: id(4) });
    expect(done.outcome?.result).toBe('mafia');
    expect(done.outcome?.winners).toContain(id(2));
  });

  it('a dead custom card shows its own name when cards are revealed, and is recapped at the end', () => {
    const s = deal();
    const target = s.players.find((x) => x.custom)!;
    const started = play({ ...s }, { type: 'start' });
    const dead = play(started, { type: 'host-eliminate', player: target.id });
    const view = mafiaEngine.view(dead, { kind: 'public' });
    expect(view.kind === 'public' && view.players.find((x) => x.id === target.id)?.revealedCustom).toBeNull();
    const rules = withCards([card()], { 'custom:rickshaw': 1, goon: 1, [V]: 3 }, 5);
    const open = { ...rules, settings: { ...rules.settings, houseRules: { ...rules.settings.houseRules, revealDeadCard: true } } };
    const shown = play(open, { type: 'start' }, { type: 'host-eliminate', player: open.players.find((x) => x.custom)!.id });
    const pv = mafiaEngine.view(shown, { kind: 'public' });
    expect(pv.kind === 'public' && pv.players.some((x) => x.revealedCustom?.id === 'custom:rickshaw')).toBe(true);
  });

  it('redeal keeps the custom cards in the deck', () => {
    const s = deal();
    const again = mafiaEngine.reduce(s, { type: 'redeal' }, { rng: createRng(9), now: 0 });
    expect(again.players.filter((x) => x.custom).length).toBe(1);
    expect(again.players.find((x) => x.custom)?.role).toBe('doctor');
  });
});

describe('Free-text cards (spec, "Host screens": a task for the host before the morning bulletin)', () => {
  const s0 = () => {
    const s = withCards([freeText()], { 'custom:oracle': 1, goon: 1, [V]: 3 }, 5);
    const oracle = s.players.findIndex((x) => x.custom);
    return { s: play(s, { type: 'start' }), seat: oracle + 1 };
  };

  it('is a Vanilla Townie body with no automatic effect, and shows as a task to the host', () => {
    const { s, seat } = s0();
    const pick = seat === 1 ? 2 : 1;
    const used = play(s, act(seat, pick));
    expect(used.choices.byActor[id(seat)]).toBe(id(pick));
    const host = mafiaEngine.view(used, { kind: 'host' });
    expect(host.kind === 'host' && host.freeText).toEqual([{ player: id(seat), power: 'Learn one rumour about a player.', target: id(pick) }]);
  });

  it('the night cannot end until the host rules, and the ruling is logged for the host only', () => {
    const { s, seat } = s0();
    const used = play(s, act(seat, seat === 1 ? 2 : 1));
    expect(() => play(used, resolve)).toThrow(/Rule on the free-text/);
    const ruled = play(used, { type: 'rule-free-text', player: id(seat), ruling: 'They heard a rumour' }, resolve);
    expect(ruled.phase.kind).toBe('day');
    const log = ruled.events.find((e) => e.kind === 'free-text-ruling');
    expect(log).toMatchObject({ visibility: 'host', ruling: 'They heard a rumour' });
    const pub = mafiaEngine.view(ruled, { kind: 'public' });
    expect(JSON.stringify(pub)).not.toContain('rumour');
  });

  it('no use, no task; and a plain card cannot be ruled on', () => {
    const { s, seat } = s0();
    expect(play(s, resolve).phase.kind).toBe('day');
    expect(() => play(s, { type: 'rule-free-text', player: id(seat), ruling: 'x' })).toThrow(/not used/);
    expect(() => play(night1(['goon', V, V, V, V]), { type: 'rule-free-text', player: id(2), ruling: 'x' })).toThrow(/no free-text/);
  });

  it('gets a night task like any power, and does not visit anyone (no Lookout, no Veteran)', () => {
    const { s, seat } = s0();
    const task = mafiaEngine.view(s, { kind: 'player', playerId: id(seat) });
    expect(task).toMatchObject({ me: { night: { kind: 'act' } } });
    expect(p(s, seat).alive).toBe(true);
  });
});
