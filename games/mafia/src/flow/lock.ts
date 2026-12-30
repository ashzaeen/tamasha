/**
 * Host lock (spec "Host mode"): the screen locks when the app is closed or left
 * idle; reopening asks for the PIN. A forgotten PIN is reset with a long hold.
 */
export const IDLE_LOCK_MS = 5 * 60_000;
export const PIN_RESET_HOLD_MS = 3000;

/** Should the host screen lock now? `lastTouch` and `now` are ms. */
export function shouldLock(lastTouch: number, now: number, idleMs: number = IDLE_LOCK_MS): boolean {
  return now - lastTouch >= idleMs;
}
