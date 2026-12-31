import { PlayerSession, TvSession, type PlayerState, type SyncMessage } from '@tamasha/core';
import { useCallback, useEffect, useRef, useState } from 'react';
import { getDeviceId, loadSession, saveSession } from './storage';
import { createAppTransport, secureRandom } from './transport';

type Listenable = {
  addEventListener?: (type: string, cb: () => void) => void;
  removeEventListener?: (type: string, cb: () => void) => void;
};

export interface UsePlayer {
  readonly state: PlayerState;
  /** Ask to join with this name. Not needed when the browser still has a saved seat. */
  readonly join: (name: string, avatar?: string) => void;
  readonly dispatch: (action: unknown) => Promise<void>;
  readonly hasSavedSeat: boolean;
}

/** Runs a PlayerSession for the join page: resumes a saved seat, resyncs when the page wakes up. */
export function usePlayer(code: string, roomKey: string | undefined): UsePlayer {
  const [state, setState] = useState<PlayerState>({ status: 'idle' });
  const session = useRef<PlayerSession | null>(null);
  const [saved] = useState(() => loadSession(code));

  const begin = useCallback(
    (name: string, avatar?: string) => {
      if (session.current) return;
      const s = new PlayerSession({
        transport: createAppTransport(undefined, 'player'),
        code,
        ...(roomKey ? { roomKey } : {}),
        name,
        ...(avatar ? { avatar } : {}),
        deviceId: getDeviceId(),
        ...(saved ? { saved } : {}),
        random: secureRandom,
        onSave: (v) => saveSession(code, v),
      });
      session.current = s;
      s.subscribe(setState);
      s.start().catch(() => setState({ status: 'offline' }));
    },
    [code, roomKey, saved],
  );

  // A saved seat resumes by itself.
  useEffect(() => {
    if (saved) begin(saved.name);
  }, [saved, begin]);

  // A phone that slept or lost signal asks for the current view the moment it wakes (Mafia spec, Saving and reconnecting).
  useEffect(() => {
    const doc = (globalThis as { document?: Listenable & { visibilityState?: string } }).document;
    const win = globalThis as Listenable;
    const wake = () => {
      if (doc?.visibilityState !== 'hidden') void session.current?.resync();
    };
    doc?.addEventListener?.('visibilitychange', wake);
    win.addEventListener?.('online', wake);
    win.addEventListener?.('focus', wake);
    return () => {
      doc?.removeEventListener?.('visibilitychange', wake);
      win.removeEventListener?.('online', wake);
      win.removeEventListener?.('focus', wake);
    };
  }, []);

  useEffect(
    () => () => {
      void session.current?.leave();
      session.current = null;
    },
    [],
  );

  const dispatch = useCallback(async (action: unknown) => {
    await session.current?.dispatch(action);
  }, []);

  return { state, join: begin, dispatch, hasSavedSeat: Boolean(saved) };
}

/** A TV: shows the public view of a room. */
export function useTv(code: string, enabled: boolean): SyncMessage | null {
  const [sync, setSync] = useState<SyncMessage | null>(null);
  useEffect(() => {
    if (!enabled) return;
    const tv = new TvSession(createAppTransport(undefined, 'tv'), code);
    tv.subscribe(setSync);
    tv.start().catch(() => {});
    return () => void tv.leave();
  }, [code, enabled]);
  return sync;
}
