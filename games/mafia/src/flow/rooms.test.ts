import { playerId } from '@tamasha/core';
import { describe, expect, it } from 'vitest';
import { authorizeFor } from './rooms';

const host = playerId('h');
const p1 = playerId('p1');
const p2 = playerId('p2');
const ok = authorizeFor(() => host);

describe("Who may send what on everyone's phones (spec: Modes; Player screens)", () => {
  it('the host phone may send anything', () => {
    expect(ok({ type: 'resolve-night' }, host)).toBe(true);
    expect(ok({ type: 'start-vote' }, host)).toBe(true);
  });

  it('a player acts only as themselves', () => {
    expect(ok({ type: 'phone-night-action', from: p1, target: p2 }, p1)).toBe(true);
    expect(ok({ type: 'phone-night-action', from: p2, target: p1 }, p1)).toBe(false);
    expect(ok({ type: 'cast-vote', from: p1, choice: p2 }, p1)).toBe(true);
    expect(ok({ type: 'cast-vote', from: p2, choice: p2 }, p1)).toBe(false);
    expect(ok({ type: 'set-will', player: p1, text: 'x' }, p1)).toBe(true);
    expect(ok({ type: 'set-will', player: p2, text: 'x' }, p1)).toBe(false);
  });

  it('a player cannot run the game', () => {
    for (const type of ['resolve-night', 'force-end-night', 'start-vote', 'close-vote', 'host-eliminate', 'undo', 'mafia-kill'])
      expect(ok({ type, from: p1 }, p1)).toBe(false);
    expect(ok(null, p1)).toBe(false);
    expect(authorizeFor(() => null)({ type: 'resolve-night' }, p1)).toBe(false);
  });
});
