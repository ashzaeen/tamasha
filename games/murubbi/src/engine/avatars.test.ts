import { describe, expect, it } from 'vitest';
import { Game } from './test-kit';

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
