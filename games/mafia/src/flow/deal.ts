/**
 * Dealing on one phone (spec "Dealing on one phone", steps 1-5). Pure: it only
 * tracks whose turn it is. Which card each player holds comes from the engine.
 *
 * pass   -> "Pass to [name]". The player presses and holds to see their card.
 * seen   -> they have looked at least once; Done moves to the next name.
 * host   -> everyone has seen their card. The phone goes to the host (PIN),
 *           or, with the app narrating, play starts.
 */
export type DealStep =
  | { readonly kind: 'pass'; readonly index: number; readonly seen: boolean }
  | { readonly kind: 'host' };

export interface DealState {
  readonly count: number;
  readonly step: DealStep;
  /** How many times the deck was reshuffled. The screen uses it to ask the engine for a new deal. */
  readonly redeals: number;
}

export function startDeal(count: number): DealState {
  if (count < 1) throw new Error('Nobody to deal to');
  return { count, step: { kind: 'pass', index: 0, seen: false }, redeals: 0 };
}

/** The player let go after holding the card (step 2). Done is enabled from now on. */
export function markSeen(state: DealState): DealState {
  if (state.step.kind !== 'pass' || state.step.seen) return state;
  return { ...state, step: { ...state.step, seen: true } };
}

/** Done (step 3). Ignored until the card has been seen, so nobody skips by a stray tap. */
export function done(state: DealState): DealState {
  const { step } = state;
  if (step.kind !== 'pass' || !step.seen) return state;
  const next = step.index + 1;
  return { ...state, step: next >= state.count ? { kind: 'host' } : { kind: 'pass', index: next, seen: false } };
}

/** Redeal (step 4): reshuffle everything and start again with the first player. */
export function redeal(state: DealState): DealState {
  return { count: state.count, step: { kind: 'pass', index: 0, seen: false }, redeals: state.redeals + 1 };
}

/** Index of the player who should be holding the phone, or null once it goes to the host. */
export function currentIndex(state: DealState): number | null {
  return state.step.kind === 'pass' ? state.step.index : null;
}
