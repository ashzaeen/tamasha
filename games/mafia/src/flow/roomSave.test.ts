import { createRng, HostRoom, MemoryHub, type HostSnapshot } from '@tamasha/core';
import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, mafiaEngine, type MafiaAction, type MafiaSettings, type MafiaState, type MafiaView } from '../engine';
import { phoneSettings } from './lobby';
import { isRoomResumable, parseRoomSave, ROOM_SAVE_VERSION, roomSaveAction, serializeRoom, type SavedRoom } from './roomSave';

let n = 0;
const random = (len: number) => Uint8Array.from({ length: len }, () => (n = (n * 31 + 17) % 256));

function open(hub: MemoryHub, restore?: HostSnapshot<MafiaState>) {
  return HostRoom.open<MafiaState, MafiaAction, MafiaSettings, MafiaView>({
    transport: hub.transport('host'),
    engine: mafiaEngine,
    gameId: 'mafia',
    maxPlayers: 21,
    random,
    createContext: () => ({ rng: createRng(5), now: 0 }),
    ...(restore ? { restore } : {}),
  });
}

async function dealtRoom() {
  const hub = new MemoryHub();
  const room = await open(hub);
  const hostId = room.addLocalPlayer('Host').id;
  for (let i = 1; i <= 6; i++) room.addLocalPlayer(`P${i}`);
  room.start(phoneSettings(DEFAULT_SETTINGS, hostId));
  return { hub, room, hostId };
}

const save = (snapshot: HostSnapshot<MafiaState>, hostId: string): SavedRoom => ({ version: ROOM_SAVE_VERSION, snapshot, hostId });

describe("Saving and reconnecting on everyone's phones (spec: resume after a call, a crash or a dead battery)", () => {
  it('a saved room comes back with the same code, players and cards, and keeps playing', async () => {
    const { hub, room, hostId } = await dealtRoom();
    room.dispatch(hostId, { type: 'start' });
    const before = room.snapshot();
    await room.close();

    const back = parseRoomSave(serializeRoom(save(before, hostId)));
    expect(isRoomResumable(back)).toBe(true);
    const revived = await open(hub, back!.snapshot);
    expect(revived.code).toBe(room.code);
    expect(revived.snapshot().state).toEqual(before.state);
    expect(revived.info().players.map((p) => p.name)).toEqual(room.info().players.map((p) => p.name));
    // The host's seat is still the host's: it may act for the table.
    expect(() => revived.dispatch(back!.hostId as never, { type: 'mafia-kill', target: null })).not.toThrow();
    await revived.close();
  });

  it('only a dealt, unfinished game is offered for resume', async () => {
    const { room, hostId } = await dealtRoom();
    const dealt = room.snapshot();
    expect(isRoomResumable(save(dealt, hostId))).toBe(true);
    expect(isRoomResumable(save({ ...dealt, phase: 'lobby', state: null }, hostId))).toBe(false);
    const over = { ...dealt, state: { ...dealt.state!, phase: { kind: 'over' } } } as unknown as HostSnapshot<MafiaState>;
    expect(isRoomResumable(save(over, hostId))).toBe(false);
    expect(isRoomResumable(null)).toBe(false);
  });

  it('saves while playing, clears when the game ends, skips the lobby', async () => {
    const { room } = await dealtRoom();
    const snap = room.snapshot();
    expect(roomSaveAction(snap)).toBe('write');
    expect(roomSaveAction({ phase: 'lobby', state: null })).toBe('skip');
    expect(roomSaveAction({ phase: 'over', state: snap.state })).toBe('clear');
  });

  it('refuses broken saves, other versions, and a host seat that is not on this phone', async () => {
    const { room, hostId } = await dealtRoom();
    const snap = room.snapshot();
    expect(parseRoomSave(null)).toBeNull();
    expect(parseRoomSave('{not json')).toBeNull();
    expect(parseRoomSave(JSON.stringify({ ...save(snap, hostId), version: 99 }))).toBeNull();
    const remoteSeat = snap.players.find((p) => p.id !== hostId)!;
    const notLocal = { ...snap, players: snap.players.map((p) => (p.id === remoteSeat.id ? { ...p, local: false } : p)) };
    expect(parseRoomSave(serializeRoom(save(notLocal, remoteSeat.id)))).toBeNull();
    expect(parseRoomSave(serializeRoom(save(snap, 'nobody')))).toBeNull();
  });
});
