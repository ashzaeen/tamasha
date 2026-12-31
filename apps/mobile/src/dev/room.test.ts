import { createRng, type AnyGameModule, type GameEngine, type PlayerState, type SecureRandom } from '@tamasha/core';
import { describe, expect, it } from 'vitest';
import { createDevRoom, DEV_JOIN_BASE, devInviteLink } from './room';

// A tiny game: each player gets a secret; the host sees all of them, a phone only its own.
type State = { secrets: Record<string, string> };
type View = { mySecret?: string; all?: Record<string, string> };
const engine: GameEngine<State, never, null, View> = {
  setup: (_s, players) => ({ secrets: Object.fromEntries(players.map((p) => [p.id, `secret-of-${p.name}`])) }),
  reduce: (s) => s,
  view: (s, v) => (v.kind === 'host' ? { all: s.secrets } : v.kind === 'player' ? { mySecret: s.secrets[v.playerId] } : {}),
  isOver: () => false,
};
const game = {
  meta: { id: 'murubbi', name: { bn: 'x', en: 'x' }, tagline: { bn: 'x', en: 'x' }, players: { min: 2, max: 6 }, modes: ['own-phones'] },
  engine,
  defaultSettings: null,
  Screen: () => null,
} as unknown as AnyGameModule;

const random = (seed: number): SecureRandom => {
  const rng = createRng(seed);
  return (n) => Uint8Array.from({ length: n }, () => rng.int(256));
};
const QrCode = () => null;
const settle = async (hub: { settle(): Promise<void> }) => {
  for (let i = 0; i < 5; i++) await hub.settle();
};

describe('dev room page (DECISIONS #39)', () => {
  it('gives the host Screen a room that reports itself online and links to the placeholder address', async () => {
    const dev = createDevRoom(game, QrCode, random(1));
    const seen: unknown[] = [];
    dev.onRoom((r) => seen.push(r?.code));
    expect(dev.rooms.online).toBe(true);
    const room = await dev.rooms.open();
    expect(dev.current()).toBe(room);
    expect(seen).toEqual([room.code]);
    expect(dev.rooms.joinLink(room)).toBe(`${DEV_JOIN_BASE}/join/${room.code}#k=${room.roomKey}`);
    expect(devInviteLink(room.code)).not.toContain(room.roomKey);
    await dev.close();
    expect(dev.current()).toBeNull();
  });

  it('phones on the page join with the room key and each sees only its own secret', async () => {
    const dev = createDevRoom(game, QrCode, random(2));
    const room = await dev.rooms.open();
    const phones = ['Rumi', 'Tuli'].map((name, i) => {
      const { session } = dev.player(i + 1, name);
      const states: PlayerState[] = [];
      session.subscribe((s) => states.push(s));
      return { name, session, last: () => states[states.length - 1] };
    });
    await Promise.all(phones.map((p) => p.session.start()));
    await settle(dev.hub);
    expect(phones.map((p) => p.last()?.status)).toEqual(['joined', 'joined']);

    room.start(null);
    await settle(dev.hub);
    for (const p of phones) {
      expect(p.last()?.sync?.view).toEqual({ mySecret: `secret-of-${p.name}` });
    }
    // No phone or TV was ever sent another player's secret.
    for (const d of dev.hub.deliveries) {
      if (d.to === 'host') continue;
      const wire = JSON.stringify(d.message);
      for (const p of phones) if (d.to !== `phone-${phones.indexOf(p) + 1}`) expect(wire).not.toContain(`secret-of-${p.name}`);
    }
    await dev.close();
  });

  it('a TV gets the public view, and phones cannot be made before a room exists', async () => {
    const dev = createDevRoom(game, QrCode, random(3));
    expect(() => dev.player(1, 'Rumi')).toThrow();
    const room = await dev.rooms.open();
    const { session } = dev.tv();
    let last: unknown = null;
    session.subscribe((s) => (last = s?.view));
    await session.start();
    room.start(null);
    await settle(dev.hub);
    expect(last).toEqual({});
    await dev.close();
  });
});
