// Spec, "Player screens": Chat. A phone sends by the chat's kind, so a prisoner never learns the
// Jailor's channel key (which names the Jailor).
import { describe, expect, it } from 'vitest';
import { mafiaEngine } from './index';
import { act, id, night1, play } from './testkit';
import type { MafiaAction } from './types';

const V = 'vanilla-townie' as const;
const chat = (from: number, channel: string, text: string): MafiaAction => ({ type: 'chat', from: id(from), channel, text });
const view = (s: ReturnType<typeof night1>, n: number) => mafiaEngine.view(s, { kind: 'player', playerId: id(n) }) as Extract<ReturnType<typeof mafiaEngine.view>, { kind: 'player' }>;

describe('chat by kind from a phone (spec, "Player screens": Chat)', () => {
  it('the prisoner replies to "jail" and it lands in the Jailor\'s chat', () => {
    const s = play(night1(['goon', 'jailor', V, V, V]), act(2, 3), chat(2, 'jail', 'Who are you?'), chat(3, 'jail', 'Just a townie'));
    expect(view(s, 2).me.chats[0]?.messages.map((m) => m.text)).toEqual(['Who are you?', 'Just a townie']);
    // Nothing in the prisoner's view names the Jailor.
    expect(JSON.stringify(view(s, 3).me.chats)).not.toContain('p2');
  });

  it('a dead Town player answers the Medium by "medium"', () => {
    const s = play(night1(['goon', 'medium', V, V, V]), { type: 'host-eliminate', player: id(3) }, chat(3, 'medium', 'I am here'));
    expect(view(s, 2).me.chats[0]?.messages[0]).toMatchObject({ text: 'I am here', from: id(3) });
  });

  it('someone outside every jail cannot use "jail"', () => {
    const s = play(night1(['goon', 'jailor', V, V, V]), act(2, 3));
    expect(() => play(s, chat(4, 'jail', 'hi'))).toThrow(/not in that chat/);
  });
});
