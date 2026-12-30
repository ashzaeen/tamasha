// Spec, "Everyone's phones and app narrator": "Early vote: discussion ends when most living players tap Ready to vote."
import { describe, expect, it } from 'vitest';
import { mafiaEngine, voteReadyToday } from './index';
import { id, night1, play } from './testkit';
import type { MafiaAction, MafiaState } from './types';

const V = 'vanilla-townie' as const;
const ready = (n: number): MafiaAction => ({ type: 'ready-to-vote', from: id(n) });
const day1 = (): MafiaState => play(night1(['goon', V, V, V, V, V]), { type: 'mafia-kill', target: null }, { type: 'resolve-night' });

describe('Early vote (spec, "Everyone\'s phones": Early vote)', () => {
  it('the vote opens once more than half of the living are ready; a second tap counts once', () => {
    let s = play(day1(), ready(1), ready(2), ready(2));
    expect(voteReadyToday(s)).toEqual([id(1), id(2)]);
    s = play(s, ready(3));
    expect(s.phase.kind === 'day' && s.phase.step.kind).toBe('discussion'); // 3 of 6 is not more than half
    s = play(s, ready(4));
    expect(s.phase.kind === 'day' && s.phase.step.kind).toBe('voting');
  });

  it('everyone sees who is ready, like raised hands; nothing secret', () => {
    const s = play(day1(), ready(2));
    const pub = mafiaEngine.view(s, { kind: 'public' });
    expect(pub.kind === 'public' && pub.voteReady).toEqual([id(2)]);
  });

  it('only the living, only during discussion; tomorrow starts fresh', () => {
    const s = play(day1(), { type: 'host-eliminate', player: id(6) });
    expect(() => play(s, ready(6))).toThrow();
    const voting = play(day1(), { type: 'start-vote' });
    expect(() => play(voting, ready(1))).toThrow(/discussion/);
    const marked = play(day1(), ready(1));
    const nextDay = { ...marked, phase: { ...marked.phase, day: 99 } } as MafiaState;
    expect(voteReadyToday(nextDay)).toEqual([]);
  });

  it('day one of a day start stays talk only under that house rule', () => {
    const s0 = day1();
    const talkOnly = { ...s0, dayCount: 1, settings: { ...s0.settings, houseRules: { ...s0.settings.houseRules, startsWith: 'day' as const, dayOneVote: 'talk-only' as const } } };
    expect(() => play(talkOnly, ready(1))).toThrow(/talk only/);
  });
});

describe('Day timer on everyone\'s phones (spec, "Day": discussion timer)', () => {
  it('the host phone sets when discussion ends; every view carries it for today only', async () => {
    const { dayEndsAt } = await import('./index');
    const s = play(day1(), { type: 'set-day-timer', endsAt: 123_000 });
    expect(dayEndsAt(s)).toBe(123_000);
    const v = mafiaEngine.view(s, { kind: 'player', playerId: id(2) });
    expect(v.kind === 'player' && v.dayEndsAt).toBe(123_000);
    expect(dayEndsAt({ ...s, phase: { ...s.phase, day: 99 } } as MafiaState)).toBeNull();
    expect(() => play(play(day1(), { type: 'start-vote' }), { type: 'set-day-timer', endsAt: 1 })).toThrow(/discussion/);
  });
});
