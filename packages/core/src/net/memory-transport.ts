import type { ChannelStatus, PresenceMember, Transport, TransportChannel, Unsubscribe } from './types';

type MessageCb = (message: unknown) => void | Promise<void>;

/**
 * A pretend network inside one JavaScript process. Every transport made from the same
 * hub can talk to the others. Used by tests and by the app when Supabase is not configured.
 * Messages arrive asynchronously, like on a real network, and `settle()` waits for all of them.
 */
export class MemoryHub {
  private joined = new Map<string, Set<MemoryChannel>>();
  private pending = 0;
  private nextKey = 1;
  /** Handler errors land here so a test can assert there were none. */
  readonly errors: unknown[] = [];
  /** Every message ever delivered, as "who got it, on which channel". Lets tests prove a phone never saw a secret. */
  readonly deliveries: { readonly to: string; readonly channel: string; readonly message: unknown }[] = [];

  transport(label = `t${this.nextKey}`): MemoryTransport {
    return new MemoryTransport(this, label);
  }

  /** Resolves when no message is in flight, including ones sent by handlers of other messages. */
  async settle(): Promise<void> {
    for (let i = 0; i < 10_000 && this.pending > 0; i++) await Promise.resolve();
  }

  /** @internal */ newKey(): string {
    return `m${this.nextKey++}`;
  }
  /** @internal */ members(name: string): Set<MemoryChannel> {
    let set = this.joined.get(name);
    if (!set) this.joined.set(name, (set = new Set()));
    return set;
  }
  /** @internal */ schedule(run: () => void | Promise<void>): void {
    this.pending++;
    void Promise.resolve()
      .then(run)
      .catch((e) => this.errors.push(e))
      .finally(() => {
        this.pending--;
      });
  }
  /** @internal */ presenceChanged(name: string): void {
    const list = this.presenceOf(name);
    for (const ch of this.members(name)) ch.notifyPresence(list);
  }
  /** @internal */ presenceOf(name: string): PresenceMember[] {
    const out: PresenceMember[] = [];
    for (const ch of this.members(name)) if (ch.meta) out.push({ key: ch.key, meta: ch.meta });
    return out;
  }
}

export class MemoryTransport implements Transport {
  readonly kind = 'memory' as const;
  private channels = new Set<MemoryChannel>();
  private online = true;

  constructor(
    private readonly hub: MemoryHub,
    readonly label: string,
  ) {}

  channel(name: string): TransportChannel {
    const ch = new MemoryChannel(this.hub, this, name);
    this.channels.add(ch);
    return ch;
  }

  get isOnline(): boolean {
    return this.online;
  }

  /** Test helper: this device loses its connection (phone locked, tunnel, bad signal). */
  disconnect(): void {
    if (!this.online) return;
    this.online = false;
    for (const ch of this.channels) ch.goOffline();
  }

  /** Test helper: the connection returns. Channels rejoin and re-announce themselves, like supabase-js does. */
  reconnect(): void {
    if (this.online) return;
    this.online = true;
    for (const ch of this.channels) ch.goOnline();
  }

  /** @internal */ forget(ch: MemoryChannel): void {
    this.channels.delete(ch);
  }
}

class MemoryChannel implements TransportChannel {
  readonly key: string;
  meta: Record<string, unknown> | null = null;
  private wantsJoin = false;
  private live = false;
  private messageCbs = new Set<MessageCb>();
  private statusCbs = new Set<(s: ChannelStatus) => void>();
  private presenceCbs = new Set<(m: PresenceMember[]) => void>();

  constructor(
    private readonly hub: MemoryHub,
    private readonly transport: MemoryTransport,
    readonly name: string,
  ) {
    this.key = hub.newKey();
  }

  async join(): Promise<void> {
    if (!this.transport.isOnline) throw new Error('disconnected');
    this.wantsJoin = true;
    this.attach();
  }

  private attach(): void {
    if (this.live) return;
    this.live = true;
    this.hub.members(this.name).add(this);
    this.emitStatus('connected');
    if (this.meta) this.hub.presenceChanged(this.name);
    else this.notifyPresence(this.hub.presenceOf(this.name));
  }

  async send(message: unknown): Promise<void> {
    if (!this.live) throw new Error('disconnected');
    // Copy through JSON, as the network would, so no live object is shared between "devices".
    const wire = JSON.parse(JSON.stringify(message)) as unknown;
    for (const peer of this.hub.members(this.name)) {
      if (peer === this) continue;
      this.hub.schedule(() => peer.receive(wire));
    }
  }

  /** @internal */ async receive(message: unknown): Promise<void> {
    if (!this.live) return;
    this.hub.deliveries.push({ to: this.transport.label, channel: this.name, message });
    for (const cb of [...this.messageCbs]) await cb(message);
  }

  onMessage(cb: MessageCb): Unsubscribe {
    this.messageCbs.add(cb);
    return () => this.messageCbs.delete(cb);
  }

  onStatus(cb: (s: ChannelStatus) => void): Unsubscribe {
    this.statusCbs.add(cb);
    return () => this.statusCbs.delete(cb);
  }

  async track(meta: Record<string, unknown>): Promise<void> {
    this.meta = { ...meta };
    if (this.live) this.hub.presenceChanged(this.name);
  }

  members(): PresenceMember[] {
    return this.hub.presenceOf(this.name);
  }

  onPresence(cb: (m: PresenceMember[]) => void): Unsubscribe {
    this.presenceCbs.add(cb);
    return () => this.presenceCbs.delete(cb);
  }

  async leave(): Promise<void> {
    this.wantsJoin = false;
    this.detach();
    this.transport.forget(this);
    this.messageCbs.clear();
    this.statusCbs.clear();
    this.presenceCbs.clear();
  }

  /** @internal */ notifyPresence(list: PresenceMember[]): void {
    for (const cb of [...this.presenceCbs]) this.hub.schedule(() => cb(list));
  }

  /** @internal */ goOffline(): void {
    if (!this.live) return;
    this.detach();
    this.emitStatus('disconnected');
  }

  /** @internal */ goOnline(): void {
    if (this.wantsJoin) this.attach();
  }

  private detach(): void {
    if (!this.live) return;
    this.live = false;
    this.hub.members(this.name).delete(this);
    if (this.meta) this.hub.presenceChanged(this.name);
  }

  private emitStatus(s: ChannelStatus): void {
    for (const cb of [...this.statusCbs]) this.hub.schedule(() => cb(s));
  }
}
