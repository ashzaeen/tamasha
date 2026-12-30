import { describe, expect, it } from 'vitest';
import { MemoryHub } from './memory-transport';

describe('memory transport', () => {
  it('delivers to others but not to the sender', async () => {
    const hub = new MemoryHub();
    const a = hub.transport('a').channel('c');
    const b = hub.transport('b').channel('c');
    const got: unknown[] = [];
    const echo: unknown[] = [];
    a.onMessage((m) => void echo.push(m));
    b.onMessage((m) => void got.push(m));
    await a.join();
    await b.join();
    await a.send({ hi: 1 });
    await hub.settle();
    expect(got).toEqual([{ hi: 1 }]);
    expect(echo).toEqual([]);
  });

  it('keeps channels apart', async () => {
    const hub = new MemoryHub();
    const a = hub.transport('a').channel('one');
    const b = hub.transport('b').channel('two');
    const got: unknown[] = [];
    b.onMessage((m) => void got.push(m));
    await a.join();
    await b.join();
    await a.send('x');
    await hub.settle();
    expect(got).toEqual([]);
  });

  it('tracks presence and drops it when a connection is lost, then restores it', async () => {
    const hub = new MemoryHub();
    const ta = hub.transport('a');
    const a = ta.channel('c');
    const b = hub.transport('b').channel('c');
    await a.join();
    await b.join();
    await a.track({ role: 'player' });
    const seen: number[] = [];
    b.onPresence((m) => seen.push(m.length));
    await hub.settle();
    expect(b.members().map((m) => m.meta.role)).toEqual(['player']);
    ta.disconnect();
    await hub.settle();
    expect(b.members()).toEqual([]);
    await expect(a.send('x')).rejects.toThrow('disconnected');
    ta.reconnect();
    await hub.settle();
    expect(b.members().map((m) => m.meta.role)).toEqual(['player']);
  });

  it('reports status changes', async () => {
    const hub = new MemoryHub();
    const t = hub.transport('a');
    const ch = t.channel('c');
    const seen: string[] = [];
    ch.onStatus((s) => seen.push(s));
    await ch.join();
    t.disconnect();
    t.reconnect();
    await hub.settle();
    expect(seen).toEqual(['connected', 'disconnected', 'connected']);
  });
});
