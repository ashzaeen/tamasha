import type { GameEngine } from '../game-module';
import type { Player, PlayerId } from '../players';
import { createRng } from '../rng';
import { MemoryHub } from './memory-transport';
import { HostRoom } from './host-room';
import { PlayerSession, type SavedSession } from './player-session';
import type { SecureRandom } from './random';

/** A tiny game for tests: everyone gets a secret word; players can say things to the log. */
export interface ToyState {
  secrets: Record<string, string>;
  log: { by: string; text: string }[];
  done: boolean;
}
export type ToyAction = { type: 'say'; playerId: string; text: string } | { type: 'finish' };
export interface ToyView {
  mySecret?: string;
  allSecrets?: Record<string, string>;
  log: { by: string; text: string }[];
}

export const toyEngine: GameEngine<ToyState, ToyAction, null, ToyView> = {
  setup: (_s, players: readonly Player[]) => ({
    secrets: Object.fromEntries(players.map((p) => [p.id, `secret-of-${p.name}`])),
    log: [],
    done: false,
  }),
  reduce(state, action) {
    if (action.type === 'finish') return { ...state, done: true };
    if (!action.text) throw new Error('empty');
    return { ...state, log: [...state.log, { by: action.playerId, text: action.text }] };
  },
  view(state, viewer) {
    if (viewer.kind === 'host') return { allSecrets: state.secrets, log: state.log };
    if (viewer.kind === 'public') return { log: state.log };
    return { mySecret: state.secrets[viewer.playerId as string], log: state.log };
  },
  isOver: (s) => s.done,
};

/** Counting "randomness": deterministic and unique per call, enough for tests. */
export function testRandom(seed = 1): SecureRandom {
  const rng = createRng(seed);
  return (n) => Uint8Array.from({ length: n }, () => rng.int(256));
}

export async function openRoom(hub: MemoryHub, extra: Partial<Parameters<typeof HostRoom.open<ToyState, ToyAction, null, ToyView>>[0]> = {}) {
  return HostRoom.open<ToyState, ToyAction, null, ToyView>({
    transport: hub.transport('host'),
    engine: toyEngine,
    gameId: 'toy',
    maxPlayers: 4,
    random: testRandom(7),
    createContext: () => ({ rng: createRng(1), now: 0 }),
    ...extra,
  });
}

export function makePlayer(
  hub: MemoryHub,
  room: HostRoom<ToyState, ToyAction, null, ToyView>,
  label: string,
  opts: { name?: string; avatar?: string; viaQr?: boolean; saved?: SavedSession; seed?: number } = {},
) {
  const transport = hub.transport(label);
  const saves: (SavedSession | null)[] = [];
  const session = new PlayerSession({
    transport,
    code: room.code,
    ...(opts.viaQr === false ? {} : { roomKey: room.roomKey }),
    name: opts.name ?? label,
    ...(opts.avatar ? { avatar: opts.avatar } : {}),
    deviceId: `dev${(label.charCodeAt(0) * 7 + label.length).toString(16)}`,
    ...(opts.saved ? { saved: opts.saved } : {}),
    random: testRandom(100 + (opts.seed ?? label.length * 31)),
    schedule: () => () => {},
    onSave: (s) => saves.push(s),
  });
  return { transport, session, saves };
}

export type { PlayerId };
