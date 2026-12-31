import { describe, expect, it } from 'vitest';
import { createRng, playerId } from '@tamasha/core';
import { lateJoin, murubbiEngine } from './index';
import { makeSettings } from './settings';
import { Game, roster } from './test-kit';

// Spec, "Screen flow (own phones)", Lobby: a name with an optional avatar.
describe('avatars', () => {
  it('a player sets, changes and clears their avatar, and every view shows it', () => {
    const g = new Game({ mode: 'own-phones' });
    const [a, b] = g.answerers;
    g.do({ type: 'setAvatar', playerId: a, avatar: 'cha' });
    expect(g.view('public').players.find((p) => p.id === a)?.avatar).toBe('cha');
    expect(g.view(b).players.find((p) => p.id === a)?.avatar).toBe('cha');
    g.do({ type: 'setAvatar', playerId: a, avatar: 'mango' });
    expect(g.view(a).players.find((p) => p.id === a)?.avatar).toBe('mango');
    g.do({ type: 'setAvatar', playerId: a, avatar: null });
    expect(g.view('public').players.find((p) => p.id === a)?.avatar).toBeUndefined();
  });

  it('refuses one somebody else wears, and anything that is not an avatar id', () => {
    const g = new Game({ mode: 'own-phones' });
    const [a, b] = g.answerers;
    g.do({ type: 'setAvatar', playerId: a, avatar: 'cha' });
    expect(() => g.do({ type: 'setAvatar', playerId: b, avatar: 'cha' })).toThrow(/already/);
    expect(() => g.do({ type: 'setAvatar', playerId: b, avatar: '<img>' })).toThrow(/avatars/);
  });

  it('works in any phase, since it changes nothing in play', () => {
    const g = new Game({ mode: 'own-phones' });
    g.submitAll();
    g.do({ type: 'setAvatar', playerId: g.murubbi, avatar: 'tara' });
    expect(g.view('public').players.find((p) => p.id === g.murubbi)?.avatar).toBe('tara');
  });
});

// DECISIONS #38: players pick their avatar on the join page; the join carries it into the game.
describe('avatars from the join (DECISIONS #38)', () => {
  const settings = () => makeSettings({ deckLanguage: 'en', mode: 'own-phones' });
  const ctx = () => ({ rng: createRng(3), now: 1_000_000 });

  it('come in with the players at setup and show in every view', () => {
    const players = roster(4).map((p, i) => (i < 2 ? { ...p, avatar: ['cha', 'paan'][i] } : p));
    const s = murubbiEngine.setup(settings(), players, ctx());
    expect(s.players.map((p) => p.avatar)).toEqual(['cha', 'paan', undefined, undefined]);
    expect(murubbiEngine.view(s, { kind: 'public' }).players[1]?.avatar).toBe('paan');
  });

  it('drop a second copy of one avatar and anything that is not an avatar id', () => {
    const players = roster(4).map((p, i) => ({ ...p, avatar: ['cha', 'cha', '<img>', 'tara'][i] }));
    const s = murubbiEngine.setup(settings(), players, ctx());
    expect(s.players.map((p) => p.avatar)).toEqual(['cha', undefined, undefined, 'tara']);
  });

  it('come in with a late joiner, also after waiting for the host, unless someone wears it', () => {
    const g = new Game({ mode: 'own-phones' }, 3);
    const next = lateJoin(g.state, { id: playerId('zed'), name: 'Zed', avatar: 'mango' }, g.ctx());
    expect(next.players.find((p) => p.id === 'zed')?.avatar).toBe('mango');

    const w = new Game({ mode: 'own-phones', joinMidGame: 'host-approval' }, 3);
    w.do({ type: 'join', player: { id: playerId('zed'), name: 'Zed', avatar: 'mango' } });
    w.do({ type: 'approve', playerId: playerId('zed'), accept: true });
    expect(w.state.players.find((p) => p.id === 'zed')?.avatar).toBe('mango');

    const t = new Game({ mode: 'own-phones' }, 3);
    t.do({ type: 'setAvatar', playerId: t.murubbi, avatar: 'mango' });
    t.do({ type: 'join', player: { id: playerId('zed'), name: 'Zed', avatar: 'mango' } });
    expect(t.state.players.find((p) => p.id === 'zed')?.avatar).toBeUndefined();
  });
});
