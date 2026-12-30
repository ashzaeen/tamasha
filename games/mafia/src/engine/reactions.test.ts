// Spec, "Player screens on their own phones": "Out of the game (human host only): harmless emoji and
// sound reactions sent to the host phone, with a cooldown the host sets."
import { describe, expect, it } from 'vitest';
import { DEFAULT_HOUSE_RULES, mafiaEngine, REACTION_COOLDOWNS, reactionCooldownMs } from './index';
import { id, night1, play } from './testkit';
import type { MafiaAction, MafiaState } from './types';

const V = 'vanilla-townie' as const;
const at = (s: MafiaState, now: number, a: MafiaAction) => mafiaEngine.reduce(s, a, { rng: { next: () => 0, int: () => 0, shuffle: (x) => [...x] }, now });
const react = (from: number): MafiaAction => ({ type: 'ghost-react', from: id(from), reaction: 'clap' });
const withCooldown = (s: MafiaState, c: 'short' | 'medium' | 'long' | undefined): MafiaState => ({
  ...s,
  settings: { ...s.settings, houseRules: { ...s.settings.houseRules, reactionCooldown: c } },
});
const dead = () => play(night1(['goon', V, V, V, V]), { type: 'host-eliminate', player: id(2) });

describe('Reaction cooldown the host sets (house rule, everyone\'s phones)', () => {
  it('defaults to short (3 s); older saves without the rule read as short', () => {
    expect(DEFAULT_HOUSE_RULES.reactionCooldown).toBe('short');
    expect(reactionCooldownMs(withCooldown(dead(), undefined))).toBe(3000);
  });

  it('each choice holds a player back for its own time', () => {
    for (const c of ['short', 'medium', 'long'] as const) {
      const s = at(withCooldown(dead(), c), 0, react(2));
      expect(() => at(s, REACTION_COOLDOWNS[c] - 1, react(2))).toThrow(/Wait/);
      expect(() => at(s, REACTION_COOLDOWNS[c], react(2))).not.toThrow();
    }
  });

  it('the cooldown is per player', () => {
    const s = at(withCooldown(play(dead(), { type: 'host-eliminate', player: id(3) }), 'long'), 0, react(2));
    expect(() => at(s, 1, react(3))).not.toThrow();
  });

  it('only the out-of-game react, and never with the app narrating', () => {
    expect(() => at(dead(), 0, react(3))).toThrow(/dead/);
    const app = { ...dead(), settings: { ...dead().settings, narrator: 'app' as const } };
    expect(() => at(app, 0, react(2))).toThrow(/human host/);
  });
});

describe('phones know who runs the game (public)', () => {
  it('the view says host or app, so phones offer reactions only to a human host', () => {
    const s = dead();
    const v = mafiaEngine.view(s, { kind: 'player', playerId: id(2) });
    expect(v.kind === 'player' && v.narrator).toBe('host');
    const app = { ...s, settings: { ...s.settings, narrator: 'app' as const } };
    const pub = mafiaEngine.view(app, { kind: 'public' });
    expect(pub.kind === 'public' && pub.narrator).toBe('app');
  });
});
