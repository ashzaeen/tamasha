import { dayEndsAt, liveVoteView, mafiaAgreement, pendingActors, votingAllowedToday, type MafiaAction, type MafiaState } from '../engine';
import { readyGate } from './lobby';

/**
 * Everyone's phones with the app narrating (spec "Modes"; "Everyone's phones and app narrator"):
 * nobody runs the game, so the creator's phone moves it on by itself. Pure: the screen ticks it with
 * the clock and dispatches what it returns. The creator may pause it (Creator controls).
 */
/** Time for a Proxy to step in from their phone before the vote-out stands (Table rulings: Proxy). */
export const VERDICT_PAUSE_MS = 10_000;
/** Last words for a voted-out player (status Q: 30 s). */
export const LAST_WORDS_MS = 30_000;
/** A short beat after the vote before night, so everyone reads the result. */
export const AFTER_VOTE_PAUSE_MS = 8_000;

export type AutoMove =
  /** Dispatch this now. */
  | { readonly kind: 'act'; readonly action: MafiaAction }
  /** Nothing yet; look again at this time. */
  | { readonly kind: 'wait'; readonly until: number }
  /** Waiting on the players (cards, night choices, votes). */
  | { readonly kind: 'idle' };

/**
 * The next automatic step. `stepSince` is when the game entered its current step (the creator's phone
 * notes it), for the verdict and after-vote pauses.
 */
export function autopilot(state: MafiaState, now: number, stepSince: number): AutoMove {
  const act = (action: MafiaAction): AutoMove => ({ kind: 'act', action });
  switch (state.phase.kind) {
    case 'deal':
      // Dealing on everyone's phones 4: the first phase starts once every phone is Ready.
      return readyGate(state).all ? act({ type: 'start' }) : { kind: 'idle' };
    case 'night':
      // Night: results resolve automatically once every choice is in ("Slow night": no timer).
      // The Mafia must agree first (spec "Night": Mafia kill); the creator can force the night on.
      return pendingActors(state).length === 0 && mafiaAgreement(state).agreed ? act({ type: 'resolve-night' }) : { kind: 'idle' };
    case 'over':
      return { kind: 'idle' };
    case 'day': {
      const step = state.phase.step;
      if (step.kind === 'discussion') {
        const endsAt = dayEndsAt(state);
        if (endsAt === null) return act({ type: 'set-day-timer', endsAt: now + state.settings.houseRules.discussionMinutes * 60_000 });
        if (now < endsAt) return { kind: 'wait', until: endsAt };
        return act(votingAllowedToday(state) ? { type: 'start-vote' } : { type: 'end-day' });
      }
      if (step.kind === 'voting') return liveVoteView(state).waiting.length === 0 ? act({ type: 'close-vote' }) : { kind: 'idle' };
      if (step.kind === 'verdict') {
        const until = stepSince + VERDICT_PAUSE_MS;
        return now < until ? { kind: 'wait', until } : act({ type: 'confirm-vote-out' });
      }
      const until = stepSince + (step.lastWords ? LAST_WORDS_MS : AFTER_VOTE_PAUSE_MS);
      return now < until ? { kind: 'wait', until } : act({ type: 'end-day' });
    }
  }
}

/** A key for "the step the game is in", so the creator's phone can note when it changed. */
export function stepKey(state: MafiaState): string {
  const p = state.phase;
  if (p.kind === 'night') return `night-${p.night}`;
  if (p.kind === 'day') return `day-${p.day}-${p.step.kind}${p.step.kind === 'voting' ? `-${p.step.round}` : ''}`;
  return p.kind;
}
