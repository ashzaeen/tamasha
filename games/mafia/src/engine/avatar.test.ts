// DECISIONS #38: players pick an avatar on the join page; the game carries it so the lobby,
// the table and every phone can show it. It is public (everyone saw it in the lobby).
import { createRng, playerId } from '@tamasha/core';
import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, mafiaEngine } from './index';
import type { MafiaState } from './types';
import type { MafiaPublicView } from './view';

const AV = ['cha', 'mango', 'ilish', 'ghuri', 'chhata', 'paan'];
const players = AV.map((avatar, i) => ({ id: playerId(`p${i}`), name: `P${i}`, ...(i === 5 ? {} : { avatar }) }));
const ctx = (seed = 1) => ({ rng: createRng(seed), now: 0 });

describe('Join avatars in the Mafia game (DECISIONS #38)', () => {
  const s = mafiaEngine.setup(DEFAULT_SETTINGS, players, ctx());

  it('setup keeps each player\'s avatar; a player without one has none', () => {
    expect(s.players.map((p) => p.avatar)).toEqual([...AV.slice(0, 5), undefined]);
    expect('avatar' in s.players[5]!).toBe(false);
  });

  it('the public view and every player view carry the avatars, and nothing else new', () => {
    const pub = mafiaEngine.view(s, { kind: 'public' }) as MafiaPublicView;
    expect(pub.players.map((p) => p.avatar)).toEqual([...AV.slice(0, 5), undefined]);
    for (const p of players) {
      const v = mafiaEngine.view(s, { kind: 'player', playerId: p.id }) as MafiaPublicView;
      expect(v.players.map((q) => q.avatar)).toEqual([...AV.slice(0, 5), undefined]);
    }
  });

  it('a redeal keeps the avatars', () => {
    const again = mafiaEngine.reduce(s, { type: 'redeal' }, ctx(2)) as MafiaState;
    expect(again.players.map((p) => p.avatar)).toEqual(s.players.map((p) => p.avatar));
  });

  it('a latecomer keeps their avatar (DECISIONS #30)', () => {
    const playing = mafiaEngine.reduce(s, { type: 'start' }, ctx()) as MafiaState;
    const next = mafiaEngine.join!(playing, { id: playerId('late'), name: 'Late', avatar: 'tara' }, ctx());
    expect(next.players.at(-1)!.avatar).toBe('tara');
  });
});
