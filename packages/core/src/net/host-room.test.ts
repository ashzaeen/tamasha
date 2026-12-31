import { describe, expect, it } from 'vitest';
import { MemoryHub } from './memory-transport';
import { buildJoinLink } from './protocol';
import { makePlayer, openRoom, toyEngine, type ToyState, type ToyView } from './test-helpers';

/** Everything a phone ever received, so a test can prove what it never saw. */
function receivedBy(hub: MemoryHub, label: string): string {
  return JSON.stringify(hub.deliveries.filter((d) => d.to === label).map((d) => d.message));
}

async function twoPlayers() {
  const hub = new MemoryHub();
  const room = await openRoom(hub);
  const ann = makePlayer(hub, room, 'Ann');
  const bob = makePlayer(hub, room, 'Bob');
  await ann.session.start();
  await hub.settle();
  await bob.session.start();
  await hub.settle();
  return { hub, room, ann, bob };
}

describe('join avatar (DECISIONS #38)', () => {
  it('carries the picked avatar into the roster for everyone', async () => {
    const hub = new MemoryHub();
    const room = await openRoom(hub);
    const ann = makePlayer(hub, room, 'Ann', { avatar: 'mango' });
    await ann.session.start();
    await hub.settle();
    expect(room.info().players[0]?.avatar).toBe('mango');
    expect(ann.session.getState().sync?.roster[0]?.avatar).toBe('mango');
  });

  it('drops an avatar that is not a short lowercase id', async () => {
    const hub = new MemoryHub();
    const room = await openRoom(hub);
    const bob = makePlayer(hub, room, 'Bob', { avatar: '<script>alert(1)</script>' });
    await bob.session.start();
    await hub.settle();
    expect(room.info().players[0]?.avatar).toBeUndefined();
  });

  it('survives a host restart snapshot', async () => {
    const hub = new MemoryHub();
    const room = await openRoom(hub);
    room.addLocalPlayer('Host', 'cha');
    expect(room.snapshot().players[0]?.avatar).toBe('cha');
  });
});

describe('joining', () => {
  it('admits a player who arrives through the QR link and shows them the lobby', async () => {
    const { hub, room, ann } = await twoPlayers();
    expect(ann.session.getState().status).toBe('joined');
    expect(ann.session.getState().sync?.phase).toBe('lobby');
    expect(ann.session.getState().sync?.roster.map((r) => r.name)).toEqual(['Ann', 'Bob']);
    expect(room.info().players.every((p) => p.connected)).toBe(true);
    expect(hub.errors).toEqual([]);
  });

  it('tells the host screen when the game starts, so it leaves the lobby', async () => {
    const room = await openRoom(new MemoryHub());
    room.addLocalPlayer('Host');
    const phases: string[] = [];
    room.subscribe((i) => phases.push(i.phase));
    room.start(null);
    expect(phases).toEqual(['playing']);
  });

  it('makes the QR link from the code and the room key', async () => {
    const room = await openRoom(new MemoryHub());
    expect(room.joinLink('https://t.test')).toBe(buildJoinLink('https://t.test', { code: room.code, roomKey: room.roomKey }));
  });

  it('needs host approval when the code was typed without the QR key', async () => {
    const hub = new MemoryHub();
    const room = await openRoom(hub);
    const cy = makePlayer(hub, room, 'Cy', { viaQr: false });
    await cy.session.start();
    await hub.settle();
    expect(cy.session.getState().status).toBe('waiting-approval');
    const [req] = room.info().pending;
    expect(req).toMatchObject({ name: 'Cy', kind: 'join' });
    room.approve(req!.id);
    await hub.settle();
    expect(cy.session.getState().status).toBe('joined');
    expect(room.info().pending).toEqual([]);
  });

  it('lets the host decline', async () => {
    const hub = new MemoryHub();
    const room = await openRoom(hub);
    const cy = makePlayer(hub, room, 'Cy', { viaQr: false });
    await cy.session.start();
    await hub.settle();
    room.deny(room.info().pending[0]!.id);
    await hub.settle();
    expect(cy.session.getState()).toMatchObject({ status: 'denied', denyReason: 'declined' });
  });

  it('refuses when full and after the game starts', async () => {
    const hub = new MemoryHub();
    const room = await openRoom(hub, { maxPlayers: 1 });
    const a = makePlayer(hub, room, 'A');
    const b = makePlayer(hub, room, 'B');
    await a.session.start();
    await hub.settle();
    await b.session.start();
    await hub.settle();
    expect(b.session.getState()).toMatchObject({ status: 'denied', denyReason: 'full' });
    room.start(null);
    const c = makePlayer(hub, room, 'C');
    await c.session.start();
    await hub.settle();
    expect(c.session.getState()).toMatchObject({ status: 'denied', denyReason: 'started' });
  });

  it('rejects empty names', async () => {
    const hub = new MemoryHub();
    const room = await openRoom(hub);
    const p = makePlayer(hub, room, 'X', { name: '   ' });
    await p.session.start();
    expect(p.session.getState()).toMatchObject({ status: 'denied', denyReason: 'bad-name' });
  });

  it('counts browser players by anonymous device id only', async () => {
    const { room } = await twoPlayers();
    room.addLocalPlayer('Host');
    const stats = room.anonymousStats();
    expect(stats.browserPlayers).toBe(2);
    expect(new Set(stats.deviceIds).size).toBe(2);
    expect(JSON.stringify(stats)).not.toMatch(/Ann|Bob|Host/);
  });
});

describe('late join (DECISIONS #30)', () => {
  const lateEngine = {
    ...toyEngine,
    join: (state: ToyState, player: { id: unknown; name: string }) => ({
      ...state,
      secrets: { ...state.secrets, [player.id as string]: `secret-of-${player.name}` },
    }),
  };

  it('adds a late joiner through the engine hook and sends them only their own view', async () => {
    const hub = new MemoryHub();
    const room = await openRoom(hub, { engine: lateEngine });
    const a = makePlayer(hub, room, 'A');
    await a.session.start();
    await hub.settle();
    room.start(null);
    const b = makePlayer(hub, room, 'B');
    await b.session.start();
    await hub.settle();
    expect(b.session.getState().status).not.toBe('denied');
    expect(room.info().players.map((p) => p.name)).toContain('B');
    expect(JSON.stringify(b.session.getState())).toContain('secret-of-B');
    expect(JSON.stringify(b.session.getState())).not.toContain('secret-of-A');
    expect(JSON.stringify(a.session.getState())).not.toContain('secret-of-B');
  });

  it('refuses when the hook throws', async () => {
    const hub = new MemoryHub();
    const room = await openRoom(hub, {
      engine: { ...toyEngine, join: () => { throw new Error('no'); } },
    });
    room.start(null);
    const c = makePlayer(hub, room, 'C');
    await c.session.start();
    await hub.settle();
    expect(c.session.getState()).toMatchObject({ status: 'denied', denyReason: 'started' });
  });
});

describe('hidden information', () => {
  it("never sends a player's secret to another player's channel, the TV or the lobby", async () => {
    const { hub, room, ann, bob } = await twoPlayers();
    const tv = makePlayer(hub, room, 'TV');
    const tvChannel = tv.transport.channel(`tmx:${room.code}:pub`);
    await tvChannel.join();
    room.addLocalPlayer('Host');
    room.start(null);
    await hub.settle();
    const annId = ann.session.getState().sync!.you!.playerId;
    await ann.session.dispatch({ type: 'say', playerId: annId, text: 'hello' });
    await hub.settle();

    const annView = ann.session.getState().sync!.view as ToyView;
    const bobView = bob.session.getState().sync!.view as ToyView;
    expect(annView.mySecret).toBe('secret-of-Ann');
    expect(bobView.mySecret).toBe('secret-of-Bob');
    expect(annView.allSecrets).toBeUndefined();

    // Nothing Ann's phone ever received mentions Bob's or the host's secret, and vice versa.
    expect(receivedBy(hub, 'Ann')).not.toContain('secret-of-Bob');
    expect(receivedBy(hub, 'Ann')).not.toContain('secret-of-Host');
    expect(receivedBy(hub, 'Bob')).not.toContain('secret-of-Ann');
    expect(receivedBy(hub, 'TV')).not.toContain('secret-of');
    // The host's own full view is local only.
    expect((room.viewFor({ kind: 'host' }) as ToyView).allSecrets).toBeDefined();
    expect(hub.errors).toEqual([]);
  });

  it("an eavesdropper on the lobby or a made-up token channel learns nothing", async () => {
    const { hub, room } = await twoPlayers();
    const spy = hub.transport('spy');
    const lobby = spy.channel(`tmx:${room.code}:lobby`);
    const guess = spy.channel(`tmx:${room.code}:p:${'0'.repeat(32)}`);
    await lobby.join();
    await guess.join();
    room.start(null);
    await hub.settle();
    expect(receivedBy(hub, 'spy')).not.toContain('secret-of');
  });

  it("a player's actions are checked: nobody can act as someone else", async () => {
    const { hub, room, ann, bob } = await twoPlayers();
    room.start(null);
    await hub.settle();
    const bobId = bob.session.getState().sync!.you!.playerId;
    await ann.session.dispatch({ type: 'say', playerId: bobId, text: 'forged' });
    await hub.settle();
    expect(ann.session.getState().lastError?.reason).toBe('not-allowed');
    expect((bob.session.getState().sync!.view as ToyView).log).toEqual([]);
  });
});

describe('playing', () => {
  it('validates actions with engine.reduce and returns the refusal to the sender only', async () => {
    const { hub, room, ann, bob } = await twoPlayers();
    room.start(null);
    await hub.settle();
    const annId = ann.session.getState().sync!.you!.playerId;
    const id = await ann.session.dispatch({ type: 'say', playerId: annId, text: '' });
    await hub.settle();
    expect(ann.session.getState().lastError).toEqual({ id, reason: 'empty' });
    expect(bob.session.getState().lastError).toBeUndefined();
    await ann.session.dispatch({ type: 'say', playerId: annId, text: 'ok' });
    await hub.settle();
    expect((bob.session.getState().sync!.view as ToyView).log).toEqual([{ by: annId, text: 'ok' }]);
  });

  it('rejects actions before the game starts and moves to over when the engine says so', async () => {
    const { hub, room, ann } = await twoPlayers();
    await ann.session.dispatch({ type: 'finish' });
    await hub.settle();
    expect(ann.session.getState().lastError?.reason).toBe('not-playing');
    room.start(null);
    await ann.session.dispatch({ type: 'finish' });
    await hub.settle();
    expect(room.info().phase).toBe('over');
    expect(ann.session.getState().sync?.phase).toBe('over');
  });

  it('lets the host play on the host phone with the same rules', async () => {
    const hub = new MemoryHub();
    const room = await openRoom(hub);
    const me = room.addLocalPlayer('Host');
    room.start(null);
    room.dispatch(me.id, { type: 'say', playerId: me.id, text: 'hi' });
    expect(() => room.dispatch(me.id, { type: 'say', playerId: 'p99', text: 'x' })).toThrow('not-allowed');
    expect((room.viewFor({ kind: 'player', playerId: me.id }) as ToyView).log).toHaveLength(1);
  });

  it('serves a TV only the public view', async () => {
    const { hub, room, ann } = await twoPlayers();
    room.start(null);
    await hub.settle();
    const annId = ann.session.getState().sync!.you!.playerId;
    await ann.session.dispatch({ type: 'say', playerId: annId, text: 'yo' });
    await hub.settle();
    const { TvSession } = await import('./player-session');
    const tv = new TvSession(hub.transport('tv'), room.code);
    const seen: unknown[] = [];
    tv.subscribe((s) => seen.push(s));
    await tv.start();
    await hub.settle();
    const last = seen.at(-1) as { view: ToyView };
    expect(last.view).toEqual({ log: [{ by: annId, text: 'yo' }] });
    expect(receivedBy(hub, 'tv')).not.toContain('secret-of');
  });
});

describe('dropped connections and rejoin', () => {
  it('marks a dropped phone disconnected, then gives it the current view when it returns', async () => {
    const { hub, room, ann, bob } = await twoPlayers();
    room.start(null);
    await hub.settle();
    ann.transport.disconnect();
    await hub.settle();
    expect(room.info().players.find((p) => p.name === 'Ann')?.connected).toBe(false);
    expect(ann.session.getState().status).toBe('offline');
    const bobId = bob.session.getState().sync!.you!.playerId;
    await bob.session.dispatch({ type: 'say', playerId: bobId, text: 'while you slept' });
    await hub.settle();
    ann.transport.reconnect();
    await hub.settle();
    expect(ann.session.getState().status).toBe('joined');
    expect((ann.session.getState().sync!.view as ToyView).log).toEqual([{ by: bobId, text: 'while you slept' }]);
    expect(room.info().players.find((p) => p.name === 'Ann')?.connected).toBe(true);
    expect(hub.errors).toEqual([]);
  });

  it('a page reload with the saved token needs no approval and keeps the same player', async () => {
    const { hub, room, ann } = await twoPlayers();
    room.start(null);
    await hub.settle();
    const saved = ann.saves.at(-1)!;
    const annId = saved.playerId;
    await ann.session.leave();
    await hub.settle();
    expect(room.info().players.find((p) => p.id === annId)?.connected).toBe(false);
    const again = makePlayer(hub, room, 'Ann2', { name: 'Ann', saved });
    await again.session.start();
    await hub.settle();
    expect(again.session.getState().status).toBe('joined');
    expect(again.session.getState().sync?.you?.playerId).toBe(annId);
    expect((again.session.getState().sync!.view as ToyView).mySecret).toBe('secret-of-Ann');
    expect(room.info().pending).toEqual([]);
  });

  it('a new device with the same name waits for host approval, then replaces the old phone', async () => {
    const { hub, room, ann } = await twoPlayers();
    room.start(null);
    await hub.settle();
    const oldToken = ann.saves.at(-1)!.token;
    const fresh = makePlayer(hub, room, 'AnnNew', { name: 'ann' });
    await fresh.session.start();
    await hub.settle();
    expect(fresh.session.getState()).toMatchObject({ status: 'waiting-approval', waitReason: 'rejoin' });
    expect(fresh.session.getState().sync).toBeUndefined();
    expect(receivedBy(hub, 'AnnNew')).not.toContain('secret-of');
    const [req] = room.info().pending;
    expect(req).toMatchObject({ kind: 'rejoin' });
    room.approve(req!.id);
    await hub.settle();
    expect(fresh.session.getState().status).toBe('joined');
    expect((fresh.session.getState().sync!.view as ToyView).mySecret).toBe('secret-of-Ann');
    // The old phone is cut off and the old token is dead.
    expect(ann.session.getState().status).toBe('revoked');
    expect(fresh.saves.at(-1)!.token).not.toBe(oldToken);
    expect(room.info().players).toHaveLength(2);
  });

  it('a declined rejoin gets nothing', async () => {
    const { hub, room } = await twoPlayers();
    room.start(null);
    const thief = makePlayer(hub, room, 'Thief', { name: 'Bob' });
    await thief.session.start();
    await hub.settle();
    room.deny(room.info().pending[0]!.id);
    await hub.settle();
    expect(thief.session.getState().status).toBe('denied');
    expect(receivedBy(hub, 'Thief')).not.toContain('secret-of');
  });

  it('a revoked token cannot read views or act', async () => {
    const { hub, room, ann } = await twoPlayers();
    room.start(null);
    await hub.settle();
    const saved = ann.saves.at(-1)!;
    const fresh = makePlayer(hub, room, 'AnnNew', { name: 'Ann' });
    await fresh.session.start();
    await hub.settle();
    room.approve(room.info().pending[0]!.id);
    await hub.settle();
    // Someone replays the old token.
    const replay = makePlayer(hub, room, 'Replay', { name: 'Ann', saved });
    await replay.session.start();
    await hub.settle();
    expect(replay.session.getState().sync).toBeUndefined();
    expect(receivedBy(hub, 'Replay')).not.toContain('secret-of');
  });

  it('a host that restarts from a snapshot reconnects everyone with the same state', async () => {
    const { hub, room, ann, bob } = await twoPlayers();
    room.start(null);
    await hub.settle();
    const annId = ann.session.getState().sync!.you!.playerId;
    await ann.session.dispatch({ type: 'say', playerId: annId, text: 'before crash' });
    await hub.settle();
    const snap = JSON.parse(JSON.stringify(room.snapshot()));
    await room.close();
    await hub.settle();
    expect(bob.session.getState().status).toBe('host-away');
    const revived = await openRoom(hub, { restore: snap });
    await hub.settle();
    expect(revived.code).toBe(room.code);
    expect(bob.session.getState().status).toBe('joined');
    expect((bob.session.getState().sync!.view as ToyView).log).toEqual([{ by: annId, text: 'before crash' }]);
    expect(revived.info().players.every((p) => p.connected)).toBe(true);
    expect(hub.errors).toEqual([]);
  });

  it('restart deals a fresh game to the same room: same code and players, no new approvals', async () => {
    const { hub, room, ann, bob } = await twoPlayers();
    expect(() => room.restart(null)).toThrow(/not started/);
    room.start(null);
    await hub.settle();
    await ann.session.dispatch({ type: 'say', playerId: ann.session.getState().sync!.you!.playerId, text: 'game one' });
    await hub.settle();
    await bob.session.dispatch({ type: 'finish' });
    await hub.settle();
    expect(room.info().phase).toBe('over');
    let told = 0;
    room.subscribe(() => told++);
    room.restart(null);
    await hub.settle();
    expect(told).toBeGreaterThan(0);
    expect(room.info().phase).toBe('playing');
    expect(room.info().pending).toEqual([]);
    for (const p of [ann, bob]) {
      const st = p.session.getState();
      expect(st.status).toBe('joined');
      expect(st.sync?.phase).toBe('playing');
      expect((st.sync!.view as ToyView).log).toEqual([]);
    }
    // Still private: each phone holds only its own secret.
    expect((ann.session.getState().sync!.view as ToyView).mySecret).toBe('secret-of-Ann');
    expect(receivedBy(hub, 'Ann')).not.toContain('secret-of-Bob');
    expect(hub.errors).toEqual([]);
  });

  it('kicking a player in the lobby frees the name and cuts the phone off', async () => {
    const { hub, room, ann } = await twoPlayers();
    await room.kick(ann.session.getState().sync!.you!.playerId);
    await hub.settle();
    expect(ann.session.getState().status).toBe('revoked');
    expect(room.info().players.map((p) => p.name)).toEqual(['Bob']);
  });
});

describe('room codes', () => {
  it('never share a code with a room that is already open', async () => {
    const hub = new MemoryHub();
    // Same seed twice would pick the same first code; the second host must notice and pick another.
    const a = await openRoom(hub);
    const b = await openRoom(hub, { transport: hub.transport('host2') });
    expect(a.code).not.toBe(b.code);
  });
});
