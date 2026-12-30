// DECISIONS #30 and spec, "Leavers and latecomers", over the real room: a phone that joins a game in
// progress becomes a ghost and is sent only its own view, never anyone's role.
import { createRng, HostRoom, MemoryHub, PlayerSession } from '@tamasha/core';
import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, mafiaEngine, type MafiaAction, type MafiaSettings, type MafiaState, type MafiaView } from '../engine';
import { phoneSettings } from './lobby';

let n = 0;
const random = (len: number) => Uint8Array.from({ length: len }, () => (n = (n * 31 + 17) % 256));

describe('Late join on everyone\'s phones (DECISIONS #30)', () => {
  it('admits a newcomer as a ghost and sends their phone nothing about anyone\'s role', async () => {
    const hub = new MemoryHub();
    const room = await HostRoom.open<MafiaState, MafiaAction, MafiaSettings, MafiaView>({
      transport: hub.transport('host'),
      engine: mafiaEngine,
      gameId: 'mafia',
      maxPlayers: 21,
      random,
      createContext: () => ({ rng: createRng(5), now: 0 }),
    });
    const hostId = room.addLocalPlayer('Host').id;
    for (let i = 1; i <= 6; i++) room.addLocalPlayer(`P${i}`);
    room.start(phoneSettings(DEFAULT_SETTINGS, hostId));
    room.dispatch(hostId, { type: 'start' });

    const session = new PlayerSession({
      transport: hub.transport('Late'),
      code: room.code,
      roomKey: room.roomKey,
      name: 'Latecomer',
      deviceId: 'dev-late',
      random,
      schedule: () => () => {},
      onSave: () => {},
    });
    await session.start();
    await hub.settle();

    expect(session.getState().status).not.toBe('denied');
    const state = room.snapshot().state!;
    const ghost = state.players.find((p) => p.name === 'Latecomer')!;
    expect(ghost.alive).toBe(false);

    const roles = new Set(state.players.filter((p) => p.name !== 'Latecomer').map((p) => p.role));
    const received = JSON.stringify(hub.deliveries.filter((d) => d.to === 'Late').map((d) => d.message));
    for (const role of roles) expect(received).not.toContain(`"${role}"`);
    await room.close();
  });
});
