import { createRng, HostRoom, MemoryHub, PlayerSession, playerId, type PlayerId } from '@tamasha/core';
import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, mafiaEngine, type MafiaAction, type MafiaPlayerView, type MafiaSettings, type MafiaState, type MafiaView } from '../engine';
import { endNightAction, hostStage, lobbyCheck, phoneSettings, readyGate, roomAlerts, seatsIn } from './lobby';
import { authorizeFor } from './rooms';

const bytes = (seed: number) => {
  const rng = createRng(seed);
  return (n: number) => Uint8Array.from({ length: n }, () => rng.int(256));
};

async function table(n: number) {
  const hub = new MemoryHub();
  let hostId: PlayerId | null = null;
  const room = await HostRoom.open<MafiaState, MafiaAction, MafiaSettings, MafiaView>({
    transport: hub.transport('host'),
    engine: mafiaEngine,
    gameId: 'mafia',
    maxPlayers: 21,
    random: bytes(7),
    createContext: () => ({ rng: createRng(3), now: 0 }),
    authorize: authorizeFor(() => hostId),
  });
  hostId = room.addLocalPlayer('Host').id;
  const phones: PlayerSession[] = [];
  for (let i = 0; i < n; i++) {
    const session = new PlayerSession({
      transport: hub.transport(`p${i}`),
      code: room.code,
      roomKey: room.roomKey,
      name: `Player ${i + 1}`,
      deviceId: `dev${i}`,
      random: bytes(100 + i),
      schedule: () => () => {},
    });
    await session.start();
    await hub.settle();
    phones.push(session);
  }
  return { hub, room, hostId: hostId!, phones };
}

describe('everyone\'s phones lobby (spec "Dealing on everyone\'s phones")', () => {
  it('needs 5 to 20 players, the host not counted (meta: 5-20)', () => {
    expect(lobbyCheck(3)).toEqual({ count: 3, missing: 2, issue: 'too-few' });
    expect(lobbyCheck(5)).toEqual({ count: 5, missing: 0, issue: null });
    expect(lobbyCheck(21).issue).toBe('too-many');
  });

  it('the host seat is in the room but not among the players who get a card', async () => {
    const { room, hostId } = await table(5);
    const seats = seatsIn(room.info(), hostId);
    expect(seats).toHaveLength(5);
    expect(seats.some((p) => p.id === hostId)).toBe(false);
  });

  it('start deals only the joined phones; each phone receives only its own card (Done when: no hidden information)', async () => {
    const { hub, room, hostId, phones } = await table(6);
    room.start(phoneSettings(DEFAULT_SETTINGS, hostId));
    await hub.settle();
    const state = room.snapshot().state!;
    expect(state.players).toHaveLength(6);
    expect(state.players.some((p) => p.id === hostId)).toBe(false);
    for (const phone of phones) {
      const view = phone.getState().sync?.view as MafiaPlayerView;
      expect(view.kind).toBe('player');
      const me = state.players.find((p) => p.id === view.me.id)!;
      expect(view.me.role).toBe(me.role);
      // The phone holds exactly that player's engine.view, never the host's state (view tests cover its contents).
      expect(view).toEqual(JSON.parse(JSON.stringify(mafiaEngine.view(state, { kind: 'player', playerId: me.id }))));
      const got = JSON.stringify(hub.deliveries.filter((d) => d.to === `p${phones.indexOf(phone)}`));
      expect(got).not.toContain('"kind":"host"');
    }
  });

  it('the host drives the game: start, then a night that waits for phones and can be forced (Everyone\'s phones: Slow night)', async () => {
    const { hub, room, hostId } = await table(6);
    room.start(phoneSettings(DEFAULT_SETTINGS, hostId));
    await hub.settle();
    expect(hostStage(room.snapshot().state!).kind).toBe('deal');
    room.dispatch(hostId, { type: 'start' });
    let state = room.snapshot().state!;
    const stage = hostStage(state);
    if (stage.kind === 'night') {
      expect(stage.waiting.length).toBeGreaterThan(0);
      expect(endNightAction(stage.waiting)).toEqual({ type: 'force-end-night' });
      room.dispatch(hostId, endNightAction(stage.waiting));
      state = room.snapshot().state!;
      expect(state.phase.kind).not.toBe('night');
    } else {
      // House rules can start with day.
      expect(stage.kind).toBe('day');
    }
  });

  it('a joined phone cannot send host actions (Host mode: only the host overrides)', async () => {
    const { hub, room, hostId, phones } = await table(5);
    room.start(phoneSettings(DEFAULT_SETTINGS, hostId));
    await hub.settle();
    await phones[0]!.dispatch({ type: 'start' });
    await hub.settle();
    expect(room.snapshot().state!.phase.kind).toBe('deal');
    expect(phones[0]!.getState().lastError).toBeDefined();
  });

  it('the first phase waits for every Ready, sent from each phone as itself (Dealing on everyone\'s phones 4)', async () => {
    const { hub, room, hostId, phones } = await table(5);
    room.start(phoneSettings(DEFAULT_SETTINGS, hostId));
    await hub.settle();
    expect(readyGate(room.snapshot().state!)).toMatchObject({ all: false });
    for (const phone of phones) await phone.dispatch({ type: 'phone-ready', from: phone.getState().sync!.you!.playerId });
    await hub.settle();
    expect(readyGate(room.snapshot().state!)).toMatchObject({ all: true, waiting: [] });
    // One phone cannot tap Ready for another.
    const first = phones[0]!.getState().sync!.you!.playerId;
    await phones[1]!.dispatch({ type: 'phone-ready', from: first });
    await hub.settle();
    expect(phones[1]!.getState().lastError).toBeDefined();
  });

  it('in play the host is told who dropped off and who asks back in (Saving and reconnecting)', async () => {
    const { hub, room, hostId, phones } = await table(5);
    room.start(phoneSettings(DEFAULT_SETTINGS, hostId));
    await hub.settle();
    expect(roomAlerts(room.info(), hostId).away).toEqual([]);
    await phones[0]!.leave();
    await hub.settle();
    expect(roomAlerts(room.info(), hostId).away).toEqual(['Player 1']);
    expect(roomAlerts({ players: [], pending: [{ id: 'r1', name: 'Player 1', kind: 'rejoin' }] }, hostId).requests).toHaveLength(1);
  });

  it('every choice in resolves the night at once', () => {
    expect(endNightAction([])).toEqual({ type: 'resolve-night' });
    expect(endNightAction([playerId('p1')])).toEqual({ type: 'force-end-night' });
  });
});

describe('host night on phones: the Mafia must agree (spec "Night": Mafia kill)', () => {
  it('members who disagree stay on the waiting list until they agree', async () => {
    const { act, startGame } = await import('./game');
    const { mafiaAgreement, pendingActors } = await import('../engine');
    const { skipActions } = await import('./disconnects');
    const seats = Array.from({ length: 8 }, (_, i) => ({ id: playerId(`p${i + 1}`), name: `P${i + 1}` }));
    let state = act(startGame({ ...DEFAULT_SETTINGS, houseRules: { ...DEFAULT_SETTINGS.houseRules, startsWith: 'night' } }, seats, 4, 0), { type: 'start' }, 1, 0);
    const { members } = mafiaAgreement(state);
    expect(members.length).toBeGreaterThan(1);
    // Everyone else is done for the night.
    for (const id of pendingActors(state)) if (!members.includes(id)) state = skipActions(state, id).reduce((s, a) => act(s, a, 1, 0), state);
    const towns = seats.map((p) => p.id).filter((id) => !members.includes(id));
    // Members also clear their own powers, if any, then pick different players.
    for (const id of members) {
      for (const a of skipActions(state, id)) if (a.type !== 'phone-mafia-pick') state = act(state, a, 1, 0);
    }
    members.forEach((id, i) => (state = act(state, { type: 'phone-mafia-pick', from: id, target: towns[i % towns.length]! }, 1, 0)));
    let stage = hostStage(state);
    expect(stage).toMatchObject({ kind: 'night', mafiaAgreed: false });
    expect(stage.kind === 'night' && members.every((m) => stage.kind === 'night' && stage.waiting.includes(m))).toBe(true);
    for (const id of members) state = act(state, { type: 'phone-mafia-pick', from: id, target: towns[0]! }, 1, 0);
    stage = hostStage(state);
    expect(stage).toMatchObject({ kind: 'night', mafiaAgreed: true, waiting: [] });
  });
});

describe('same players, deal again on everyone\'s phones (spec "Winning": Same players, deal again)', () => {
  it('the room deals afresh with the same settings; the host seat still gets no card; phones need no new scan', async () => {
    const { hub, room, hostId, phones } = await table(6);
    room.start(phoneSettings(DEFAULT_SETTINGS, hostId));
    await hub.settle();
    const first = room.snapshot().state!;
    room.restart(first.settings);
    await hub.settle();
    const again = room.snapshot().state!;
    expect(again.phase.kind).toBe('deal');
    expect(again.players.map((p) => p.id)).toEqual(first.players.map((p) => p.id));
    expect(again.players.some((p) => p.id === hostId)).toBe(false);
    for (const phone of phones) {
      const view = phone.getState().sync?.view as MafiaPlayerView;
      expect(phone.getState().status).toBe('joined');
      expect(view.me.role).toBe(again.players.find((p) => p.id === view.me.id)!.role);
    }
  });
});

describe("app narrator on everyone's phones: the creator plays (spec \"Modes\")", () => {
  it('the creator seat is dealt a card and counts in the lobby; nobody is left out', async () => {
    const { seatLeftOut } = await import('./lobby');
    const { hub, room, hostId, phones } = await table(5);
    expect(seatsIn(room.info(), seatLeftOut(hostId, true))).toHaveLength(6);
    room.start(phoneSettings(DEFAULT_SETTINGS, hostId, true));
    await hub.settle();
    const state = room.snapshot().state!;
    expect(state.settings.narrator).toBe('app');
    expect(state.settings.hostId).toBeUndefined();
    expect(state.players.map((p) => p.id)).toContain(hostId);
    // The creator's own view is a player's view: their card only.
    const mine = room.viewFor({ kind: 'player', playerId: hostId }) as MafiaPlayerView;
    expect(mine.kind).toBe('player');
    expect(JSON.stringify(mine)).not.toContain('"kind":"host"');
    expect(phones).toHaveLength(5);
  });
});
