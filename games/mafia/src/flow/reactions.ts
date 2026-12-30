import type { LoungeMessage, MafiaState } from '../engine';

/** How long a reaction stays on the host phone. */
export const REACTION_SHOW_MS = 2500;

/**
 * Spec "Player screens": Out of the game: reactions go to the host phone. The host phone shows the
 * newest one it has not shown yet; `seen` is how many lounge messages it had already looked at.
 */
export function nextReaction(state: Pick<MafiaState, 'lounge'>, seen: number): { readonly message: LoungeMessage; readonly seen: number } | null {
  const messages = state.lounge?.messages ?? [];
  for (let i = messages.length - 1; i >= seen; i--) {
    if (messages[i]!.kind === 'reaction') return { message: messages[i]!, seen: messages.length };
  }
  return null;
}

/** How many lounge messages exist now: the starting point, so a resumed game does not replay old reactions. */
export function loungeSize(state: Pick<MafiaState, 'lounge'>): number {
  return state.lounge?.messages.length ?? 0;
}
