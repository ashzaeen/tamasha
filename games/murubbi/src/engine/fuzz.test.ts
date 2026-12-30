import { createRng, playerId } from '@tamasha/core';
import { describe, expect, it } from 'vitest';
import type { MurubbiAction } from './actions';
import { murubbiEngine } from './index';
import { makeSettings } from './settings';
import { TWIST_IDS } from './types';
import { roster } from './test-kit';

/** Throw anything but a deliberate rule error and the engine has a bug. */
describe('Game engines: random play never breaks the engine', () => {
  it('Game engines: 80 random games of random actions raise only rule errors', () => {
    let finished = 0;
    let rounds = 0;
    for (let seed = 1; seed <= 80; seed++) {
      const rng = createRng(seed);
      const mode = rng.next() < 0.3 ? 'one-phone' : 'own-phones';
      const settings = makeSettings({
        deckLanguage: rng.next() < 0.5 ? 'bn' : 'en',
        mode,
        judging: rng.next() < 0.3 ? 'group-vote' : 'murubbi',
        twists: { enabled: rng.next() < 0.7, frequency: 'often' },
        gameEnd: rng.next() < 0.5 ? { kind: 'points', target: 3 } : { kind: 'rounds', rounds: 4 },
        missedTimer: (['random-card', 'skip', 'shame', 'lose-point'] as const)[rng.int(4)] as 'skip',
        allowNegativeScores: rng.next() < 0.3,
        customAnswers: Array.from({ length: 40 }, (_, i) => `c${i}`),
      });
      const n = 3 + rng.int(5);
      const people = roster(n);
      let now = 1000;
      const ctx = () => ({ rng, now });
      let state = murubbiEngine.setup(settings, people, ctx());
      const extra = { id: playerId('late'), name: 'Late' };
      for (let step = 0; step < 600 && !murubbiEngine.isOver(state); step++) {
        const pid = () => people[rng.int(people.length)]!.id;
        const round = state.round;
        const meId = pid();
        const me = state.players.find((p) => p.id === meId)!;
        const card = () => me.hand[rng.int(Math.max(1, me.hand.length))]?.id ?? 'x';
        const candidates: MurubbiAction[] = [
          { type: 'submit', playerId: me.id, plays: [{ card: card() }, ...(round?.prompt.blanks === 2 ? [{ card: card() }] : [])] },
          { type: 'submit', playerId: me.id, plays: [{ own: 'hello' }, ...(round?.prompt.blanks === 2 ? [{ own: 'again' }] : [])] },
          { type: 'swap', playerId: me.id, cardIds: [card()] },
          { type: 'ghush', playerId: me.id },
          { type: 'openBlank', playerId: me.id },
          { type: 'innocentSwap', playerId: me.id, plays: [{ card: card() }] },
          { type: 'revealNext', by: round?.murubbiId ?? undefined },
          { type: 'pick', playerId: round?.murubbiId ?? me.id, answerId: `a${1 + rng.int(4)}` },
          { type: 'vote', playerId: me.id, answerId: `a${1 + rng.int(4)}` },
          { type: 'nalish', playerId: me.id, accused: pid() },
          { type: 'rishtaVote', playerId: me.id, vote: rng.next() < 0.5 ? 'up' : 'down' },
          { type: 'nextRound' },
          { type: 'tick' },
          { type: 'tick' },
          { type: 'tick' },
          { type: 'disconnect', playerId: me.id },
          { type: 'rejoin', playerId: me.id },
          { type: 'join', player: extra },
          { type: 'closeVoting' },
          { type: 'fireTwist', twist: TWIST_IDS[rng.int(TWIST_IDS.length)]! },
          { type: 'skipPrompt' },
          { type: 'restartRound' },
          { type: 'pause' },
          { type: 'resume' },
        ];
        // Mostly sensible play so games progress, with random noise mixed in.
        let action = candidates[rng.int(candidates.length)] as MurubbiAction;
        if (rng.next() < 0.7 && round) {
          const hand = (id: string) => state.players.find((p) => p.id === id)?.hand ?? [];
          const pending = round.participants.filter((id) => !round.submissions[id] && !round.missed.includes(id));
          const who = pending[0];
          const sensible: Partial<Record<string, MurubbiAction>> = {
            submitting: who
              ? { type: 'submit', playerId: who as never, plays: hand(who).slice(0, round.prompt.blanks).map((c) => ({ card: c.id })) }
              : { type: 'tick' },
            ashche: { type: 'tick' },
            reveal: { type: 'revealNext', by: round.murubbiId ?? undefined },
            pick: { type: 'pick', playerId: round.murubbiId as never, answerId: 'a1' },
            vote: { type: 'vote', playerId: me.id, answerId: `a${1 + rng.int(3)}` },
            nalish: { type: 'tick' },
            rishta: { type: 'rishtaVote', playerId: me.id, vote: 'up' },
            result: { type: 'nextRound' },
          };
          if (state.phase === 'nalish' || state.phase === 'ashche' || state.phase === 'rishta') now += 6000;
          if (state.phase === 'submitting' && !who) now += 50_000;
          action = sensible[state.phase] ?? action;
        }
        now += rng.int(8000);
        try {
          state = murubbiEngine.reduce(state, action, ctx());
        } catch (e) {
          expect(e).toBeInstanceOf(Error);
          expect((e as Error).constructor).toBe(Error);
        }
        // Every view must build, for every viewer.
        murubbiEngine.view(state, { kind: 'public' });
        murubbiEngine.view(state, { kind: 'host' });
        murubbiEngine.view(state, { kind: 'player', playerId: me.id });
      }
      if (murubbiEngine.isOver(state)) finished++;
      rounds += state.roundNumber;
    }
    // The noise must not stop games from being played through.
    expect(finished).toBeGreaterThan(15);
    expect(rounds).toBeGreaterThan(250);
  }, 60_000);
});
