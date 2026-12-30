import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, PRESETS, applyPreset, handSizeOf, makeSettings, validateSettings } from './settings';
import { Game } from './test-kit';
import { murubbiEngine } from './index';
import { createRng } from '@tamasha/core';

describe('Settings and defaults', () => {
  it('Settings and defaults: every default matches the table', () => {
    const d = DEFAULT_SETTINGS;
    expect(d.mode).toBe('own-phones');
    expect(d.tv).toBe(false);
    expect(d.deckLanguage).toBeNull();
    expect(d.themes).toEqual(['family', 'student', 'dhaka', 'love']);
    expect(d.familyFriendly).toBe(true);
    expect(d.cardSource).toBe('both');
    expect(d.handSize).toBe('auto');
    expect(d.writeYourOwn).toBe(2);
    expect(d.judging).toBe('murubbi');
    expect(d.gameEnd).toEqual({ kind: 'points', target: 5 });
    expect(d.answerTimer).toBe(45);
    expect(d.missedTimer).toBe('random-card');
    expect(d.twists.enabled).toBe(false);
    expect(d.twists.frequency).toBe('sometimes');
    expect(Object.values(d.twists.toggles).every(Boolean)).toBe(true);
    expect(d.twists.points).toEqual({ rishtaUp: 1, rishtaDown: 1, auntyNalish: 1 });
    expect(d.joinMidGame).toBe('anytime');
    expect(d.endScreen).toEqual({ titles: true, bestAnswers: true, shareImage: true, shareImageNames: false, loserDare: true });
    expect(d.hostRole).toBe('plays');
    expect(d.allowNegativeScores).toBe(false);
    expect(d.twoBlankPrompts).toBe(true);
  });

  it('Settings and defaults: hand size is 7 on own phones and 4 on one phone, or 3-10', () => {
    expect(handSizeOf(makeSettings())).toBe(7);
    expect(handSizeOf(makeSettings({ mode: 'one-phone' }))).toBe(4);
    expect(handSizeOf(makeSettings({ handSize: 9 }))).toBe(9);
    expect(validateSettings(makeSettings({ deckLanguage: 'en', handSize: 2 }))).not.toEqual([]);
    expect(validateSettings(makeSettings({ deckLanguage: 'en', handSize: 11 }))).not.toEqual([]);
    expect(validateSettings(makeSettings({ deckLanguage: 'en', handSize: 3 }))).toEqual([]);
    expect(validateSettings(makeSettings({ deckLanguage: 'en', handSize: 10 }))).toEqual([]);
  });

  it('Cards and decks: a deck language must be chosen before every game', () => {
    expect(validateSettings(DEFAULT_SETTINGS)).toEqual(['Choose a deck language before every game.']);
    expect(() => murubbiEngine.setup(DEFAULT_SETTINGS, [], { rng: createRng(1), now: 0 })).toThrow(/deck language/);
  });

  it('Settings and defaults: game end, timer and write-your-own accept their other choices', () => {
    for (const patch of [
      { gameEnd: { kind: 'points' as const, target: 8 } },
      { gameEnd: { kind: 'rounds' as const, rounds: 6 } },
      { gameEnd: { kind: 'endless' as const } },
      { answerTimer: 30 },
      { answerTimer: 60 },
      { answerTimer: null },
      { writeYourOwn: 0 },
      { writeYourOwn: null },
    ]) {
      expect(validateSettings(makeSettings({ deckLanguage: 'bn', ...patch }))).toEqual([]);
    }
  });

  it('Settings screen: Classic is all defaults', () => {
    const classic = applyPreset(makeSettings({ deckLanguage: 'bn', gameEnd: { kind: 'points', target: 9 }, answerTimer: 60 }), 'classic');
    expect(classic).toEqual({ ...DEFAULT_SETTINGS, deckLanguage: 'bn' });
  });

  it('Settings screen: Pura Pagol is all twists on, often', () => {
    const s = applyPreset(makeSettings({ deckLanguage: 'en' }), 'pura-pagol');
    expect(s.twists.enabled).toBe(true);
    expect(s.twists.frequency).toBe('often');
    expect(Object.values(s.twists.toggles).every(Boolean)).toBe(true);
  });

  it('Settings screen: Quick Adda is 3 points and a 30-second timer', () => {
    const s = applyPreset(makeSettings({ deckLanguage: 'en' }), 'quick-adda');
    expect(s.gameEnd).toEqual({ kind: 'points', target: 3 });
    expect(s.answerTimer).toBe(30);
    expect(s.twists.enabled).toBe(false);
  });

  it('Settings screen: Dawat Safe is family friendly, all twists on, rarely', () => {
    const s = applyPreset(makeSettings({ deckLanguage: 'en', familyFriendly: false }), 'dawat-safe');
    expect(s.familyFriendly).toBe(true);
    expect(s.twists.enabled).toBe(true);
    expect(s.twists.frequency).toBe('rarely');
    expect(Object.values(s.twists.toggles).every(Boolean)).toBe(true);
  });

  it('Settings screen: a preset keeps the room, the language and the custom cards', () => {
    const cur = makeSettings({ deckLanguage: 'bn', mode: 'one-phone', tv: true, customAnswers: ['x'], removedCardIds: ['bn-a1'] });
    const s = applyPreset(cur, 'pura-pagol');
    expect([s.deckLanguage, s.mode, s.tv, s.customAnswers, s.removedCardIds]).toEqual(['bn', 'one-phone', true, ['x'], ['bn-a1']]);
  });

  it('Settings screen: there are exactly the four presets', () => {
    expect(PRESETS.map((p) => p.id)).toEqual(['classic', 'pura-pagol', 'quick-adda', 'dawat-safe']);
    for (const p of PRESETS) expect(p.name.bn && p.name.en && p.summary.bn && p.summary.en).toBeTruthy();
  });

  it('Settings screen: changes apply from the next round, but mode and language cannot change mid-game', () => {
    const g = new Game({}, 4);
    g.do({ type: 'updateSettings', changes: { answerTimer: 30, gameEnd: { kind: 'points', target: 3 } } });
    expect(g.state.settings.answerTimer).toBe(45);
    expect(g.round.deadline).toBe(g.now + 45_000);
    expect(() => g.do({ type: 'updateSettings', changes: { mode: 'one-phone' } })).toThrow(/mid-game/);
    expect(() => g.do({ type: 'updateSettings', changes: { deckLanguage: 'bn' } })).toThrow(/mid-game/);
    g.playRound().nextRound();
    expect(g.state.settings.answerTimer).toBe(30);
    expect(g.state.settings.gameEnd).toEqual({ kind: 'points', target: 3 });
    expect(g.round.deadline).toBe(g.now + 30_000);
  });

  it('Settings screen: choosing a preset mid-game also applies from the next round', () => {
    const g = new Game({}, 4);
    g.do({ type: 'preset', id: 'quick-adda' });
    expect(g.state.settings.answerTimer).toBe(45);
    g.playRound().nextRound();
    expect(g.state.settings.answerTimer).toBe(30);
  });
});
