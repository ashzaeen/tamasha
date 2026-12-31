import { createRng, HostRoom, MemoryHub, PlayerSession, type SecureRandom } from '@tamasha/core';
import { describe, expect, it } from 'vitest';
import { makeSettings, murubbiEngine, type MurubbiAction, type MurubbiView } from '../engine';
import { authorizeFor, carryAvatars, nextGameSettings } from '../flow/own-phones';

const random = (seed: number): SecureRandom => {
  const rng = createRng(seed);
  return (n) => Uint8Array.from({ length: n }, () => rng.int(256));
};

/** A real room on the in-memory transport: the host plays on the host phone, two friends join from browsers. */
async function table(hostRole: 'plays' | 'host-only' = 'plays', clock = { now: 1_000 }, avatars: Record<string, string> = {}) {
  const hub = new MemoryHub();
  let hostId: string | null = null;
  const room = await HostRoom.open({
    transport: hub.transport('host'),
    engine: murubbiEngine,
    gameId: 'murubbi',
    maxPlayers: 10,
    random: random(7),
    createContext: () => ({ rng: createRng(3), now: clock.now }),
    authorize: authorizeFor(() => hostId as never),
  });
  hostId = room.addLocalPlayer('Host').id;
  const join = async (name: string, seed: number) => {
    const s = new PlayerSession({
      transport: hub.transport(name),
      code: room.code,
      roomKey: room.roomKey,
      name,
      ...(avatars[name] ? { avatar: avatars[name] } : {}),
      deviceId: `dev-${name}`,
      random: random(seed),
      schedule: () => () => {},
      onSave: () => {},
    });
    await s.start();
    await hub.settle();
    return s;
  };
  const ana = await join('Ana', 11);
  const bob = await join('Bob', 12);
  if (hostRole === 'host-only') await join('Dee', 14);
  room.start(makeSettings({ deckLanguage: 'en', hostId: hostId as never, hostRole }));
  await hub.settle();
  return { hub, room, ana, bob, join, hostId: hostId as unknown as string };
}

const received = (hub: MemoryHub, label: string) => JSON.stringify(hub.deliveries.filter((d) => d.to === label).map((d) => d.message));

describe("Screen flow (own phones): each phone gets only engine.view for that player", () => {
  it('DECISIONS #38: the avatar picked on the join page is on every phone once the game starts', async () => {
    const { ana, bob, hostId } = await table('plays', { now: 1_000 }, { Ana: 'cha', Bob: 'paan' });
    const bobView = bob.getState().sync?.view as MurubbiView;
    expect(bobView.players.map((p) => [p.name, p.avatar])).toEqual([['Host', undefined], ['Ana', 'cha'], ['Bob', 'paan']]);
    expect((ana.getState().sync?.view as MurubbiView).players.find((p) => p.id === hostId)?.avatar).toBeUndefined();
  });

  it('a joined phone receives its own hand and never another player\'s', async () => {
    const { hub, room, ana, bob } = await table();
    const anaView = ana.getState().sync?.view as MurubbiView;
    const bobView = bob.getState().sync?.view as MurubbiView;
    expect(anaView.you?.hand.length).toBe(7);
    const state = (room as unknown as { state: { players: { name: string; hand: { id: string; text: string }[] }[] } }).state;
    for (const p of state.players) {
      const toAna = received(hub, 'Ana');
      for (const card of p.hand) {
        if (p.name === 'Ana') continue;
        expect(toAna).not.toContain(`"${card.id}"`);
      }
    }
    expect(bobView.you?.hand.map((c) => c.id)).toEqual(state.players.find((p) => p.name === 'Bob')!.hand.map((c) => c.id));
  });

  it('a joined phone cannot act for someone else or as the game master', async () => {
    const { hub, room, ana, hostId } = await table();
    const before = room.viewFor({ kind: 'host' });
    await ana.dispatch({ type: 'adjustScore', playerId: (ana.getState().sync?.you?.playerId ?? '') as never, delta: 5 } satisfies MurubbiAction);
    await ana.dispatch({ type: 'endGame' } satisfies MurubbiAction);
    await ana.dispatch({ type: 'submit', playerId: hostId as never, plays: [] } satisfies MurubbiAction);
    await hub.settle();
    expect(room.viewFor({ kind: 'host' })).toEqual(before);
  });

  it('a joined phone can answer for itself', async () => {
    const { hub, room, ana } = await table();
    const v = ana.getState().sync?.view as MurubbiView;
    if (v.you?.isMurubbi) return;
    const me = ana.getState().sync!.you!.playerId;
    await ana.dispatch({ type: 'submit', playerId: me, plays: v.you!.hand.slice(0, v.prompt!.blanks).map((c) => ({ card: c.id })) });
    await hub.settle();
    expect((room.viewFor({ kind: 'player', playerId: me }) as MurubbiView).you?.answer).not.toBeNull();
  });

  it('DECISIONS #30: someone joins mid-game and gets only their own view, with a hand next round', async () => {
    const { hub, room, ana, join } = await table();
    const cy = await join('Cy', 13);
    expect(cy.getState().status).not.toBe('denied');
    const cyView = cy.getState().sync?.view as MurubbiView;
    expect(cyView.you?.hand).toEqual([]);
    expect(cyView.players.map((p) => p.name)).toContain('Cy');
    const anaHand = (ana.getState().sync?.view as MurubbiView).you!.hand;
    const toCy = received(hub, 'Cy');
    for (const card of anaHand) expect(toCy).not.toContain(`"${card.id}"`);
    expect((room.viewFor({ kind: 'public' }) as MurubbiView).players.map((p) => p.name)).toContain('Cy');
  });

  it('kick mid-game (Networker backlog): the kicked phone is cut off and never sees later views, others keep only their own', async () => {
    const { hub, room, ana, bob } = await table();
    const bobId = bob.getState().sync!.you!.playerId;
    const bobHand = (bob.getState().sync?.view as MurubbiView).you!.hand;
    const anaBefore = received(hub, 'Ana').length;
    await room.kick(bobId);
    await hub.settle();
    expect(bob.getState().status).not.toBe("playing");
    const toAna = received(hub, 'Ana');
    expect(toAna.length).toBeGreaterThanOrEqual(anaBefore);
    for (const card of bobHand) expect(toAna).not.toContain(`"${card.id}"`);
    const mark = hub.deliveries.length;
    await ana.dispatch({ type: 'heckle', playerId: ana.getState().sync!.you!.playerId, heckle: 0 } satisfies MurubbiAction).catch(() => {});
    await hub.settle();
    const toBobAfter = JSON.stringify(hub.deliveries.slice(mark).filter((d) => d.to === 'Bob').map((d) => d.message));
    for (const card of bobHand) expect(toBobAfter).not.toContain(`"${card.id}"`);
  });

  it('Host only (spec, "Play modes"): the host is in the room but not the game, and still runs it', async () => {
    const { hub, room, ana, hostId } = await table('host-only');
    const host = room.viewFor({ kind: 'host' }) as MurubbiView;
    expect(host.players.map((p) => p.name).sort()).toEqual(['Ana', 'Bob', 'Dee']);
    expect(host.you).toBeNull();
    expect(host.murubbiId).not.toBe(hostId);
    expect(() => room.viewFor({ kind: 'player', playerId: hostId as never })).toThrow();
    room.dispatch(hostId as never, { type: 'pause' });
    await hub.settle();
    expect((ana.getState().sync?.view as MurubbiView).paused).toBe('host');
  });

  it('Murubbi Ashche! (spec, "Twists"): after the cough each phone swaps its own answer, and no phone learns who wrote what', async () => {
    const clock = { now: 1_000 };
    const { hub, room, ana, bob, hostId } = await table('plays', clock);
    room.dispatch(hostId as never, { type: 'fireTwist', twist: 'murubbi-ashche' });
    await hub.settle();
    const host = room.viewFor({ kind: 'host' }) as MurubbiView;
    const players = [
      { id: hostId, act: (a: MurubbiAction) => Promise.resolve(room.dispatch(hostId as never, a)) },
      { id: ana.getState().sync!.you!.playerId as string, act: (a: MurubbiAction) => ana.dispatch(a) },
      { id: bob.getState().sync!.you!.playerId as string, act: (a: MurubbiAction) => bob.dispatch(a) },
    ].filter((p) => p.id !== host.murubbiId);
    const firstPlay = new Map<string, string>();
    for (const p of players) {
      const v = room.viewFor({ kind: 'player', playerId: p.id as never }) as MurubbiView;
      const cards = v.you!.hand.slice(0, v.prompt!.blanks);
      firstPlay.set(p.id, cards[0]!.id);
      await p.act({ type: 'submit', playerId: p.id as never, plays: cards.map((c) => ({ card: c.id })) });
      await hub.settle();
    }
    expect((room.viewFor({ kind: 'public' }) as MurubbiView).phase).toBe('ashche');
    const swapper = players[0]!;
    const v = room.viewFor({ kind: 'player', playerId: swapper.id as never }) as MurubbiView;
    const innocent = v.you!.hand.filter((c) => c.id !== firstPlay.get(swapper.id)).slice(0, v.prompt!.blanks);
    await swapper.act({ type: 'innocentSwap', playerId: swapper.id as never, plays: innocent.map((c) => ({ card: c.id })) });
    await hub.settle();
    const after = room.viewFor({ kind: 'player', playerId: swapper.id as never }) as MurubbiView;
    expect(after.you!.answer).toEqual(innocent.map((c) => c.text));
    clock.now += 6_000;
    room.dispatch(hostId as never, { type: 'tick' });
    await hub.settle();
    expect((room.viewFor({ kind: 'public' }) as MurubbiView).phase).toBe('reveal');
    for (const label of ['Ana', 'Bob']) {
      const toPhone = received(hub, label);
      for (const p of players) expect(toPhone).not.toContain(`"writer":"${p.id}"`);
    }
  });

  it('Play again in the same room: everyone keeps their phone and avatar, the new deck applies, and hands stay private', async () => {
    const { hub, room, ana, hostId } = await table();
    const anaId = ana.getState().sync?.you?.playerId as never;
    await ana.dispatch({ type: 'setAvatar', playerId: anaId, avatar: 'kite' } satisfies MurubbiAction);
    await hub.settle();
    room.dispatch(hostId as never, { type: 'endGame' } satisfies MurubbiAction);
    await hub.settle();
    const prev = room.snapshot().state;
    room.restart({ ...nextGameSettings(prev, makeSettings(), 'bn'), hostId: hostId as never });
    for (const a of carryAvatars(prev, room.snapshot().state)) room.dispatch(hostId as never, a);
    await hub.settle();
    const next = room.snapshot().state!;
    expect(next.settings.deckLanguage).toBe('bn');
    expect(next.players.map((p) => p.name).sort()).toEqual(['Ana', 'Bob', 'Host']);
    const anaView = ana.getState().sync?.view as MurubbiView;
    expect(anaView.phase).not.toBe('over');
    expect(anaView.players.find((p) => p.id === anaId)?.avatar).toBe('kite');
    expect(anaView.you?.hand.map((c) => c.id)).toEqual(next.players.find((p) => p.name === 'Ana')!.hand.map((c) => c.id));
    const toAna = received(hub, 'Ana');
    for (const p of next.players) if (p.name !== 'Ana') for (const card of p.hand) expect(toAna).not.toContain(`"${card.id}"`);
  });
});

