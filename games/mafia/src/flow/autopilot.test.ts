import { playerId } from '@tamasha/core';
import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, liveVoteView, mafiaAgreement, mafiaTask, nightTask, pendingActors, type MafiaAction, type MafiaState } from '../engine';
import { AFTER_VOTE_PAUSE_MS, autopilot, stepKey, VERDICT_PAUSE_MS } from './autopilot';
import { act, startGame } from './game';

const players = Array.from({ length: 7 }, (_, i) => ({ id: playerId(`p${i + 1}`), name: `P${i + 1}` }));
const settings = { ...DEFAULT_SETTINGS, narrator: 'app' as const, setup: { kind: 'custom' as const, roles: { goon: 2, doctor: 1, 'vanilla-townie': 4 } } };

/** What the phones do when the game waits on them: Ready, a night choice, a vote. */
function phonesAct(s: MafiaState): MafiaAction[] {
  if (s.phase.kind === 'deal') return s.players.map((p) => ({ type: 'phone-ready', from: p.id }));
  if (s.phase.kind === 'night') {
    const out: MafiaAction[] = [];
    const town = s.players.filter((p) => p.alive && p.role !== 'goon');
    for (const id of pendingActors(s)) {
      if (nightTask(s, id)?.kind === 'act' && s.choices.byActor[id] === undefined) out.push({ type: 'phone-night-action', from: id, target: null });
      if (mafiaTask(s, id)?.myPick === undefined) out.push({ type: 'phone-mafia-pick', from: id, target: town[0]!.id });
    }
    return out;
  }
  if (s.phase.kind === 'day' && s.phase.step.kind === 'voting') {
    const goon = s.players.find((p) => p.alive && p.role === 'goon')!;
    return liveVoteView(s).waiting.map((from) => ({ type: 'cast-vote', from, choice: from === goon.id ? null : goon.id }));
  }
  return [];
}

describe("app narrator on everyone's phones: the creator's phone runs the game (spec \"Everyone's phones and app narrator\")", () => {
  it('a whole game runs from the phones alone: ready, nights, timer, votes, verdicts, until someone wins', () => {
    let s = startGame(settings, players, 5, 0);
    let now = 0;
    let since = 0;
    let key = stepKey(s);
    for (let i = 0; i < 400 && s.phase.kind !== 'over'; i++) {
      const move = autopilot(s, now, since);
      if (move.kind === 'act') s = act(s, move.action, i + 1, now);
      else if (move.kind === 'wait') now = move.until;
      else for (const a of phonesAct(s)) s = act(s, a, i + 1, now);
      if (stepKey(s) !== key) {
        key = stepKey(s);
        since = now;
      }
    }
    expect(s.phase.kind).toBe('over');
  });

  it('discussion: sets the shared timer first, waits for it, then opens the vote', () => {
    let s = startGame(settings, players, 5, 0);
    for (const a of phonesAct(s)) s = act(s, a, 1, 0);
    s = act(s, (autopilot(s, 0, 0) as { action: MafiaAction }).action, 1, 0); // start: night 1
    for (const a of phonesAct(s)) s = act(s, a, 1, 0);
    expect(mafiaAgreement(s).agreed).toBe(true);
    s = act(s, (autopilot(s, 0, 0) as { action: MafiaAction }).action, 1, 0); // dawn
    expect(autopilot(s, 1000, 1000)).toEqual({ kind: 'act', action: { type: 'set-day-timer', endsAt: 1000 + 3 * 60_000 } });
    s = act(s, { type: 'set-day-timer', endsAt: 181_000 }, 1, 1000);
    expect(autopilot(s, 2000, 1000)).toEqual({ kind: 'wait', until: 181_000 });
    expect(autopilot(s, 181_000, 1000)).toEqual({ kind: 'act', action: { type: 'start-vote' } });
  });

  it('a verdict waits for a Proxy, and the after-vote beat waits before night', () => {
    let s = startGame(settings, players, 5, 0);
    for (const a of phonesAct(s)) s = act(s, a, 1, 0);
    s = act(s, { type: 'start' }, 1, 0);
    for (const a of phonesAct(s)) s = act(s, a, 1, 0);
    s = act(s, { type: 'resolve-night' }, 1, 0);
    s = act(s, { type: 'start-vote' }, 1, 0);
    for (const a of phonesAct(s)) s = act(s, a, 1, 0);
    s = act(s, { type: 'close-vote' }, 1, 0);
    if (s.phase.kind === 'day' && s.phase.step.kind === 'verdict') {
      expect(autopilot(s, 5, 0)).toEqual({ kind: 'wait', until: VERDICT_PAUSE_MS });
      expect(autopilot(s, VERDICT_PAUSE_MS, 0)).toEqual({ kind: 'act', action: { type: 'confirm-vote-out' } });
      s = act(s, { type: 'confirm-vote-out' }, 1, 0);
    }
    if (s.phase.kind === 'day' && s.phase.step.kind === 'after-vote') {
      const pause = s.phase.step.lastWords ? 30_000 : AFTER_VOTE_PAUSE_MS;
      expect(autopilot(s, pause, 0)).toEqual({ kind: 'act', action: { type: 'end-day' } });
    }
  });
});

describe('autopilot waits for the Mafia to agree (spec "Night": Mafia kill)', () => {
  it('split picks keep the night open; agreement brings the morning', () => {
    let s = startGame(settings, players, 5, 0);
    for (const a of phonesAct(s)) s = act(s, a, 1, 0);
    s = act(s, { type: 'start' }, 1, 0);
    const goons = s.players.filter((p) => p.role === 'goon').map((p) => p.id);
    const town = s.players.filter((p) => p.role !== 'goon').map((p) => p.id);
    for (const id of pendingActors(s)) if (nightTask(s, id)?.kind === 'act' && !goons.includes(id)) s = act(s, { type: 'phone-night-action', from: id, target: null }, 1, 0);
    s = act(s, { type: 'phone-mafia-pick', from: goons[0]!, target: town[0]! }, 1, 0);
    s = act(s, { type: 'phone-mafia-pick', from: goons[1]!, target: town[1]! }, 1, 0);
    expect(pendingActors(s)).toEqual([]);
    expect(autopilot(s, 0, 0)).toEqual({ kind: 'idle' });
    s = act(s, { type: 'phone-mafia-pick', from: goons[1]!, target: town[0]! }, 1, 0);
    expect(autopilot(s, 0, 0)).toEqual({ kind: 'act', action: { type: 'resolve-night' } });
  });
});
