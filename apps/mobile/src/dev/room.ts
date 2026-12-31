import {
  buildJoinLink,
  HostRoom,
  MemoryHub,
  PlayerSession,
  TvSession,
  type AnyGameModule,
  type GameRooms,
  type MemoryTransport,
  type SecureRandom,
} from '@tamasha/core';

/** Placeholder address for the QR codes on the dev room page. Nothing is served there: phones join inside the page. */
export const DEV_JOIN_BASE = 'https://dev.room.invalid';

type AnyRoom = HostRoom<any, any, any, any>;

export interface DevRoom {
  /** The pretend network every pane on the page shares. */
  readonly hub: MemoryHub;
  /** Handed to the host pane's game Screen as GameScreenProps.rooms. */
  readonly rooms: GameRooms;
  /** The room the host opened last, if any. */
  current(): AnyRoom | null;
  /** Called whenever the host opens a room (or reopens one from a snapshot). */
  onRoom(cb: (room: AnyRoom | null) => void): () => void;
  /** A browser phone on its own transport, joining with the QR's room key (no host approval needed). */
  player(index: number, name: string): { readonly session: PlayerSession; readonly transport: MemoryTransport };
  /** A TV showing the public view. */
  tv(): { readonly session: TvSession; readonly transport: MemoryTransport };
  /** Closes the room. */
  close(): Promise<void>;
}

/**
 * Everyone's-phones over Core's in-memory hub, for the dev-only room page (DECISIONS #39).
 * Same HostRoom and PlayerSession as the real app, so each phone gets only engine.view for itself.
 */
export function createDevRoom(game: AnyGameModule, QrCode: GameRooms['QrCode'], random?: SecureRandom): DevRoom {
  const hub = new MemoryHub();
  let room: AnyRoom | null = null;
  const listeners = new Set<(room: AnyRoom | null) => void>();
  const set = (r: AnyRoom | null) => {
    room = r;
    for (const cb of [...listeners]) cb(r);
  };

  const rooms: GameRooms = {
    // Phones on this page can always join, so games show their everyone's-phones screens.
    online: true,
    async open(options) {
      if (room) await room.close();
      const opened = await HostRoom.open({
        transport: hub.transport('host'),
        engine: game.engine,
        gameId: game.meta.id,
        maxPlayers: game.meta.players.max,
        ...(random ? { random } : {}),
        ...(options?.authorize ? { authorize: options.authorize } : {}),
        ...(options?.restore ? { restore: options.restore } : {}),
      });
      set(opened);
      return opened;
    },
    joinLink: (r) => r.joinLink(DEV_JOIN_BASE),
    QrCode,
  };

  return {
    hub,
    rooms,
    current: () => room,
    onRoom(cb) {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    player(index, name) {
      if (!room) throw new Error('No room is open yet.');
      const transport = hub.transport(`phone-${index}`);
      const session = new PlayerSession({
        transport,
        code: room.code,
        roomKey: room.roomKey,
        name,
        deviceId: `dev-phone-${index}`,
        ...(random ? { random } : {}),
      });
      return { session, transport };
    },
    tv() {
      if (!room) throw new Error('No room is open yet.');
      const transport = hub.transport('tv');
      return { session: new TvSession(transport, room.code), transport };
    },
    async close() {
      const r = room;
      set(null);
      await r?.close();
    },
  };
}

/** The TV's invite link for late joiners (no room key, so the host lets each one in; DECISIONS #30). */
export function devInviteLink(code: string): string {
  return buildJoinLink(DEV_JOIN_BASE, { code });
}
