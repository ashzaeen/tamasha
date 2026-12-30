// Everyone's phones: chats, Ghost Lounge, live voting.
// Spec: "Player screens": Chat, Vote; "Ghost Lounge"; "Voting"; "Out of the game"; "What works where".
import { describe, expect, it } from 'vitest';
import { betResults, CHAT_PRESETS, mafiaEngine, REACTION_COOLDOWN_MS } from './index';
import { act, endDay, id, night1, p, play, resolve, startVote } from './testkit';
import type { MafiaAction, MafiaState } from './types';

const V = 'vanilla-townie' as const;
const chat = (from: number, channel: string, text?: string, preset?: string): MafiaAction => ({ type: 'chat', from: id(from), channel, ...(text !== undefined ? { text } : {}), ...(preset !== undefined ? { preset } : {}) });
const cast = (from: number, choice: number | null): MafiaAction => ({ type: 'cast-vote', from: id(from), choice: choice === null ? null : id(choice) });
const view = (s: MafiaState, n: number) => mafiaEngine.view(s, { kind: 'player', playerId: id(n) }) as Extract<ReturnType<typeof mafiaEngine.view>, { kind: 'player' }>;
const at = (s: MafiaState, now: number, a: MafiaAction) => mafiaEngine.reduce(s, a, { rng: { next: () => 0, int: () => 0, shuffle: (x) => [...x] }, now });

describe('Chats (spec, "Player screens": Chat; "What works where")', () => {
  it('Jailor and prisoner talk once the Jailor has picked; nobody else sees it; the Jailor is anonymous', () => {
    const s = play(night1(['goon', 'jailor', V, V, V]), act(2, 3), chat(2, 'jail:p2', 'Who are you?'), chat(3, 'jail:p2', undefined, 'trust-me'));
    expect(view(s, 3).me.chats[0]).toMatchObject({ channel: 'jail', messages: [{ from: null, mine: false, text: 'Who are you?' }, { mine: true, preset: 'trust-me' }] });
    expect(view(s, 2).me.chats[0]?.messages[1]).toMatchObject({ from: id(3) });
    expect(view(s, 4).me.chats).toEqual([]);
    expect(() => play(s, chat(4, 'jail:p2', 'hi'))).toThrow(/not in that chat/);
  });

  it('no jail chat before the Jailor picks', () => {
    expect(() => play(night1(['goon', 'jailor', V, V, V]), chat(2, 'jail:p2', 'hi'))).toThrow(/not in that chat/);
  });

  it('Medium talks with dead Town players, and the Medium is anonymous to them', () => {
    const s = play(night1(['goon', 'medium', V, V, V]), { type: 'host-eliminate', player: id(3) }, chat(2, 'medium:p2', 'Hello?'));
    expect(view(s, 3).me.chats[0]).toMatchObject({ channel: 'medium', messages: [{ from: null, text: 'Hello?' }] });
    expect(() => play(s, chat(4, 'medium:p2', 'x'))).toThrow();
    const reply = play(s, chat(3, 'medium:p2', 'I am here'));
    expect(view(reply, 2).me.chats[0]?.messages[1]).toMatchObject({ from: id(3) });
  });

  it('Mason chat only if the host turns it on; Mafia chat only with full chat', () => {
    const roles = ['goon', 'goon', 'mason', V, 'mason'] as const;
    expect(() => play(night1(roles), chat(3, 'mason', 'hi'))).toThrow();
    const on = play(night1(roles, { rules: { masonChat: true, mafiaFullChat: true } }), chat(3, 'mason', 'hi'), chat(1, 'mafia', 'plan'));
    expect(view(on, 5).me.chats[0]).toMatchObject({ channel: 'mason', messages: [{ text: 'hi', from: id(3) }] });
    expect(view(on, 2).me.chats[0]).toMatchObject({ channel: 'mafia' });
    expect(view(on, 4).me.chats).toEqual([]);
  });

  it('Mafia names are hidden in full chat when the Mafia do not know each other', () => {
    const s = play(night1(['goon', 'goon', V, V, V], { rules: { mafiaFullChat: true, mafiaKnowTeammates: false } }), chat(1, 'mafia', 'hi'));
    expect(view(s, 2).me.chats[0]?.messages[0]).toMatchObject({ from: null });
  });

  it('closes when night ends and is kept in the night record for the replay', () => {
    const s = play(night1(['goon', 'jailor', V, V, V]), act(2, 3), chat(2, 'jail:p2', 'hi'), resolve);
    expect(s.chats).toEqual({});
    expect(s.nights[0]?.chats).toEqual([{ channel: 'jail:p2', messages: [{ from: id(2), text: 'hi', preset: null, at: 0 }] }]);
    expect(() => play(s, chat(2, 'jail:p2', 'late'))).toThrow(/closed/);
  });

  it('needs text or one preset, within the length, and a known preset', () => {
    const s = play(night1(['goon', 'jailor', V, V, V]), act(2, 3));
    expect(() => play(s, chat(2, 'jail:p2'))).toThrow(/either/);
    expect(() => play(s, chat(2, 'jail:p2', 'x'.repeat(201)))).toThrow(/200/);
    expect(() => play(s, chat(2, 'jail:p2', undefined, 'nope'))).toThrow(/preset/);
    for (const line of Object.values(CHAT_PRESETS)) expect(line.bn.length * line.en.length).toBeGreaterThan(0);
  });
});

describe('Ghost Lounge (spec, "Ghost Lounge")', () => {
  const dead = () => play(night1(['goon', V, V, V, V]), { type: 'host-eliminate', player: id(2) }, { type: 'host-eliminate', player: id(3) });

  it('only the dead can chat, and only ghosts see it', () => {
    const s = play(dead(), { type: 'ghost-chat', from: id(2), text: 'boo' });
    expect(view(s, 3).me.lounge?.messages).toEqual([{ from: id(2), kind: 'chat', text: 'boo', at: 0 }]);
    expect(view(s, 4).me.lounge).toBeNull();
    expect(JSON.stringify(mafiaEngine.view(s, { kind: 'public' }))).not.toContain('boo');
    expect(() => play(s, { type: 'ghost-chat', from: id(4), text: 'hi' })).toThrow(/dead/);
  });

  it('reactions have a cooldown and a fixed set', () => {
    let s = at(dead(), 1000, { type: 'ghost-react', from: id(2), reaction: 'clap' });
    expect(() => at(s, 1000 + REACTION_COOLDOWN_MS - 1, { type: 'ghost-react', from: id(2), reaction: 'laugh' })).toThrow(/Wait/);
    s = at(s, 1000 + REACTION_COOLDOWN_MS, { type: 'ghost-react', from: id(2), reaction: 'laugh' });
    expect(s.lounge?.messages).toHaveLength(2);
    expect(() => at(s, 99999, { type: 'ghost-react', from: id(3), reaction: 'spam' })).toThrow(/Unknown/);
  });

  it('bets are bragging rights: counted at the end, never scored', () => {
    let s = play(dead(), { type: 'ghost-bet', from: id(2), suspects: [id(1), id(4)] });
    s = play(s, { type: 'host-eliminate', player: id(1) });
    expect(s.phase.kind).toBe('over');
    expect(betResults(s)).toEqual([{ ghost: id(2), right: 1, wrong: 1 }]);
    const v = mafiaEngine.view(s, { kind: 'public' });
    expect(v.kind === 'public' && v.betResults).toEqual([{ ghost: id(2), right: 1, wrong: 1 }]);
    const noBet = play(dead(), { type: 'host-eliminate', player: id(1) });
    expect(s.outcome).toEqual(noBet.outcome);
  });
});

describe('Live voting on phones (spec, "Voting": public and live)', () => {
  const open = (rules = {}) => play(night1(['goon', V, V, V, V], { rules: { nightOneKill: false, ...rules } }), resolve, startVote);

  it('shows who voted for whom and each name\'s count; the Hammerer counts as one on screen', () => {
    const s0 = play(night1(['hammerer', V, V, V, V], { rules: { nightOneKill: false } }), resolve, startVote);
    const s = play(s0, cast(1, 2), cast(3, 2), cast(4, null));
    const pub = mafiaEngine.view(s, { kind: 'public' });
    expect(pub.kind === 'public' && pub.liveVotes).toEqual([{ voter: id(1), choice: id(2) }, { voter: id(3), choice: id(2) }, { voter: id(4), choice: null }]);
    expect(pub.kind === 'public' && pub.liveCounts).toEqual({ [id(2)]: 2 });
    expect(pub.kind === 'public' && pub.waitingToVote).toEqual([id(2), id(5)]);
  });

  it('can be changed until the timer ends, unless locked', () => {
    expect(play(open(), cast(1, 2), cast(1, 3)).liveVotes?.[id(1)]).toBe(id(3));
    expect(() => play(open({ voteChanging: 'locked' }), cast(1, 2), cast(1, 3))).toThrow(/locked/);
  });

  it('closing counts the live votes with the house rules', () => {
    const s = play(open(), cast(1, 2), cast(3, 2), cast(4, 2), { type: 'close-vote' });
    expect(s.days[0]?.votedOut).toBe(id(2));
    expect(s.liveVotes).toEqual({});
  });

  it('a revote starts fresh and only among the tied', () => {
    const s = play(open(), cast(1, 2), cast(2, 1), { type: 'close-vote' });
    expect(s.phase).toMatchObject({ step: { kind: 'voting', round: 2 } });
    expect(s.liveVotes).toEqual({});
    expect(() => play(s, cast(3, 4))).toThrow(/tied/);
  });

  it('a majority closes the vote at once when the house rule is on', () => {
    const s = play(open({ majorityEndsDayEarly: true }), cast(1, 2), cast(3, 2), cast(4, 2));
    expect(s.days[0]?.votedOut).toBe(id(2));
  });

  it('marked players and the dead cannot vote; nobody can vote outside a vote', () => {
    const marked = play(night1(['goon', 'old-hag', V, V, V, V], { rules: { nightOneKill: false } }), act(2, 3), resolve, startVote);
    expect(() => play(marked, cast(3, 1))).toThrow(/cannot vote today/);
    const dead = play(open(), { type: 'host-eliminate', player: id(5) });
    expect(() => play(dead, cast(5, 1))).toThrow(/not alive/);
    expect(() => play(night1(['goon', V, V, V, V]), cast(1, 2))).toThrow(/No vote/);
    expect(p(marked, 3).alive).toBe(true);
    expect(endDay).toBeTruthy();
  });
});
