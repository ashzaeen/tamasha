import { playerId as brandPlayerId, type GameRooms, type HostRoom, type HostSnapshot, type PlayerId, type RoomInfo } from '@tamasha/core';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { MafiaAction, MafiaSettings, MafiaState, MafiaView } from '../engine';
import { authorizeFor } from '../flow/rooms';

/** A room to reopen after the host app was closed (spec "Saving and reconnecting"). */
export interface RoomRestore {
  readonly snapshot: HostSnapshot<MafiaState>;
  readonly hostId: string;
}

export type MafiaRoom = HostRoom<MafiaState, MafiaAction, MafiaSettings, MafiaView>;

export interface HostRoomHandle {
  readonly room: MafiaRoom | null;
  readonly info: RoomInfo | null;
  readonly hostId: PlayerId | null;
  readonly failed: boolean;
  /** The full game, mirrored from the room after every action. Only this phone holds it. */
  readonly game: MafiaState | null;
  readonly retry: () => void;
  /** Host actions go to the room as the host's seat; the room sends each phone its own view. */
  readonly dispatch: (action: MafiaAction) => void;
  /** Deals to everyone in the room; false if the room refused (already started, say). */
  readonly start: (settings: MafiaSettings) => boolean;
  /** Same table again: a fresh deal to everyone in the room, nobody scans in again. */
  readonly restart: (settings: MafiaSettings) => boolean;
}

/**
 * Everyone's phones (DECISIONS #1): the host phone opens a room while `open` is true and closes it
 * when that turns false or the screen goes away. The host sits in the room as a seat named `hostName`.
 */
export function useHostRoom(
  rooms: GameRooms | undefined,
  open: boolean,
  hostName: string,
  restore: RoomRestore | null = null,
  onSnapshot?: (snapshot: HostSnapshot<MafiaState>, hostId: PlayerId) => void,
): HostRoomHandle {
  const [room, setRoom] = useState<MafiaRoom | null>(null);
  const [info, setInfo] = useState<RoomInfo | null>(null);
  const [game, setGame] = useState<MafiaState | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const hostId = useRef<PlayerId | null>(null);
  // Read when the room opens; a language switch must not reopen the room.
  const name = useRef(hostName);
  name.current = hostName;
  const save = useRef(onSnapshot);
  save.current = onSnapshot;
  const restoreRef = useRef(restore);
  restoreRef.current = restore;

  useEffect(() => {
    if (!open || !rooms) return;
    let live = true;
    let opened: MafiaRoom | null = null;
    let unsub: (() => void) | null = null;
    setFailed(false);
    const back = restoreRef.current;
    if (back) hostId.current = brandPlayerId(back.hostId);
    rooms
      .open({ authorize: authorizeFor(() => hostId.current), ...(back ? { restore: back.snapshot } : {}) })
      .then((r) => {
        opened = r as MafiaRoom;
        if (!live) return void opened.close();
        if (!back) hostId.current = opened.addLocalPlayer(name.current).id;
        const room = opened;
        // Save after every change so the room survives the app closing.
        const changed = () => {
          const snap = room.snapshot();
          setGame(snap.state);
          if (hostId.current) save.current?.(snap, hostId.current);
        };
        unsub = room.subscribe((i) => {
          setInfo(i);
          changed();
        });
        setInfo(room.info());
        setGame(back ? room.snapshot().state : null);
        setRoom(room);
      })
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
      unsub?.();
      void opened?.close();
      hostId.current = null;
      setRoom(null);
      setInfo(null);
      setGame(null);
    };
  }, [rooms, open, attempt]);

  const dispatch = useCallback(
    (action: MafiaAction) => {
      if (!room || !hostId.current) return;
      try {
        room.dispatch(hostId.current, action);
      } catch {
        // The screens only offer legal actions; a stale tap is ignored.
      }
    },
    [room],
  );

  return {
    room,
    info,
    hostId: hostId.current,
    failed,
    game,
    retry: () => setAttempt((n) => n + 1),
    dispatch,
    restart: (settings) => {
      if (!room) return false;
      try {
        room.restart(settings);
      } catch {
        return false;
      }
      return true;
    },
    start: (settings) => {
      if (!room) return false;
      try {
        room.start(settings);
      } catch {
        return false;
      }
      // room.start does not notify listeners, so read the dealt game here.
      const snap = room.snapshot();
      setGame(snap.state);
      setInfo(room.info());
      if (hostId.current) onSnapshot?.(snap, hostId.current);
      return true;
    },
  };
}
