import { useCallback, useEffect, useRef, useState } from 'react';
import type { MurubbiAction } from '../engine';
import { apply, type HostGame } from './game';

/**
 * Runs a game on the host phone. Holds the full state, applies actions with
 * the clock, and ticks once a second so timers and the Nalish window close
 * (games/murubbi/AGENTS.md, "Using the engine"). The 1-second interval drives
 * game logic and the countdown number only, never animation.
 */
export function useHostGame(initial: HostGame) {
  const [game, setGame] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const ref = useRef(game);

  /** Apply actions in order on one clock reading, all or nothing. */
  const dispatchAll = useCallback((actions: readonly MurubbiAction[]): boolean => {
    const at = Date.now();
    let g = ref.current;
    let ok = true;
    for (const action of actions) {
      const r = apply(g, action, at);
      g = r.game;
      if (!r.ok) {
        ok = false;
        g = ref.current;
        if (action.type !== 'tick') setError(r.error);
        break;
      }
    }
    if (g !== ref.current) {
      ref.current = g;
      setGame(g);
    }
    return ok;
  }, []);
  const dispatch = useCallback((action: MurubbiAction) => dispatchAll([action]), [dispatchAll]);

  useEffect(() => {
    const id = setInterval(() => {
      setNow(Date.now());
      dispatch({ type: 'tick' });
    }, 1000);
    return () => clearInterval(id);
  }, [dispatch]);

  const clearError = useCallback(() => setError(null), []);
  return { game, dispatch, dispatchAll, error, clearError, now };
}

/** Whole seconds left until a deadline, never below zero. */
export function secondsLeft(deadline: number | null, now: number): number | null {
  if (deadline === null) return null;
  return Math.max(0, Math.ceil((deadline - now) / 1000));
}

export type HostGameApi = ReturnType<typeof useHostGame>;
