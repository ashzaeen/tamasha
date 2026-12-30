import { playerId } from '@tamasha/core';
import { describe, expect, it } from 'vitest';
import type { LoungeMessage } from '../engine';
import { loungeSize, nextReaction } from './reactions';

const msg = (kind: 'chat' | 'reaction', text: string, at: number): LoungeMessage => ({ from: playerId('p2'), kind, text, at });
const lounge = (messages: LoungeMessage[]) => ({ lounge: { messages, bets: {}, lastReaction: {} } });

describe('reactions on the host phone (spec "Player screens": Out of the game)', () => {
  it('shows the newest reaction not shown yet, never a chat line (ghost chat stays in the lounge)', () => {
    const s = lounge([msg('reaction', 'clap', 1), msg('chat', 'secret ghost talk', 2), msg('reaction', 'fire', 3)]);
    expect(nextReaction(s, 0)).toEqual({ message: msg('reaction', 'fire', 3), seen: 3 });
    expect(nextReaction(s, 3)).toBeNull();
    expect(nextReaction(lounge([msg('chat', 'hi', 1)]), 0)).toBeNull();
  });

  it('starts from the lounge as it is, so a resumed game does not replay old reactions', () => {
    const s = lounge([msg('reaction', 'clap', 1)]);
    expect(nextReaction(s, loungeSize(s))).toBeNull();
    expect(loungeSize({})).toBe(0);
  });
});
