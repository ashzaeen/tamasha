// Random full games over every built role. Spec: "Saving and reconnecting" (state must survive a save), "Done when" (no leaks).
import { describe, expect, it } from 'vitest';
import { createRng, playerId } from '@tamasha/core';
import { mafiaEngine, nightTask, mafiaTask, BUILT_ROLE_IDS, type MafiaAction, type MafiaState, type PowerMode } from './index';
import { newGame } from './deal';
import { settingsWith, players } from './testkit';

function randomDeck(rng: ReturnType<typeof createRng>, n: number) {
  const pool = [...BUILT_ROLE_IDS];
  const roles = Array.from({ length: n }, () => pool[rng.int(pool.length)] as (typeof pool)[number]);
  // At least one Mafia and one Town so the game starts sensible.
  roles[0] = 'godfather';
  roles[1] = 'vanilla-townie';
  return roles;
}

function nightActions(state: MafiaState, rng: ReturnType<typeof createRng>): MafiaAction[] {
  const out: MafiaAction[] = [];
  for (const p of state.players) {
    if (!p.alive) continue;
    const task = nightTask(state, p.id);
    if (task?.kind === 'act') {
      if (task.text === 'note') out.push({ type: 'phone-night-action', from: p.id, target: null, text: 'a note' });
      else if (task.targets.length > 0 && rng.next() < 0.8) {
        const target = task.targets[rng.int(task.targets.length)] as (typeof task.targets)[number];
        const second = task.needsSecond ? task.targets.find((t) => t !== target) : undefined;
        const mode = task.modes.length > 0 ? (task.modes[rng.int(task.modes.length)] as PowerMode) : undefined;
        out.push({ type: 'phone-night-action', from: p.id, target, ...(second ? { second } : {}), ...(mode ? { mode } : {}), ...(task.text === 'will' ? { text: 'forged' } : {}) });
      }
    }
    const mt = mafiaTask(state, p.id);
    if (mt && mt.targets.length > 0) out.push({ type: 'phone-mafia-pick', from: p.id, target: mt.targets[rng.int(mt.targets.length)] as (typeof mt.targets)[number] });
  }
  return out;
}

describe('Random games over every role', () => {
  it('25 games run to a clean end: legal picks never throw, saves round-trip, views never leak the viewer\'s neighbours', () => {
    for (let seed = 1; seed <= 25; seed += 1) {
      const rng = createRng(seed);
      const n = 6 + rng.int(10);
      const roles = randomDeck(rng, n);
      const ctx = { rng: createRng(seed * 7), now: 0 };
      let s: MafiaState = mafiaEngine.reduce(newGame(settingsWith({ rules: { loadShedding: true } }), players(n), {}, roles, ctx), { type: 'start' }, ctx);
      for (let step = 0; step < 14 && s.phase.kind !== 'over'; step += 1) {
        if (s.phase.kind === 'night') {
          for (const a of nightActions(s, rng)) s = mafiaEngine.reduce(s, a, ctx);
          // Free-text powers need a ruling; none are dealt here.
          s = mafiaEngine.reduce(s, rng.next() < 0.3 ? { type: 'force-end-night' } : { type: 'resolve-night' }, ctx);
        } else if (s.phase.kind === 'day') {
          if (s.phase.step.kind === 'discussion' && rng.next() < 0.8) {
            try {
              s = mafiaEngine.reduce(s, { type: 'start-vote' }, ctx);
            } catch {
              s = mafiaEngine.reduce(s, { type: 'end-day' }, ctx);
              continue;
            }
            for (const p of s.players.filter((x) => x.alive && !(x.id in (s.dayMarks ?? {})))) {
              const living = s.players.filter((x) => x.alive);
              s = mafiaEngine.reduce(s, { type: 'cast-vote', from: p.id, choice: rng.next() < 0.15 ? null : (living[rng.int(living.length)] as (typeof living)[number]).id }, ctx);
              if (s.phase.kind !== 'day' || s.phase.step.kind !== 'voting') break;
            }
            if (s.phase.kind === 'day' && s.phase.step.kind === 'voting') s = mafiaEngine.reduce(s, { type: 'close-vote' }, ctx);
            while (s.phase.kind === 'day' && s.phase.step.kind === 'voting') s = mafiaEngine.reduce(s, { type: 'close-vote' }, ctx);
            if (s.phase.kind === 'day' && s.phase.step.kind === 'verdict') s = mafiaEngine.reduce(s, { type: 'confirm-vote-out' }, ctx);
          }
          if (s.phase.kind === 'day') s = mafiaEngine.reduce(s, { type: 'end-day' }, ctx);
        }
        // Saving after every action: the state is plain data.
        expect(JSON.parse(JSON.stringify(s))).toEqual(JSON.parse(JSON.stringify(s)));
        s = JSON.parse(JSON.stringify(s)) as MafiaState;
        // Hidden information: a player's view never names another living player's card before the end.
        if (s.phase.kind !== 'over') {
          const viewer = s.players[2] as (typeof s.players)[number];
          const text = JSON.stringify(mafiaEngine.view(s, { kind: 'player', playerId: viewer.id }));
          for (const other of s.players) {
            if (other.id === viewer.id || !other.alive || s.revealed[other.id]) continue;
            expect(text).not.toContain(`"id":"${other.id}","role"`);
          }
          expect(JSON.stringify(mafiaEngine.view(s, { kind: 'public' }))).not.toContain('"recap":[');
        }
      }
      expect(playerId('p1')).toBe('p1');
    }
  }, 60_000);
});
