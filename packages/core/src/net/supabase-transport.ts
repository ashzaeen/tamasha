import type { RealtimeChannel, SupabaseClient } from '@supabase/supabase-js';
import type { ChannelStatus, PresenceMember, Transport, TransportChannel, Unsubscribe } from './types';

export interface SupabaseTransportOptions {
  /** EXPO_PUBLIC_SUPABASE_URL */
  readonly url: string;
  /** EXPO_PUBLIC_SUPABASE_ANON_KEY. Public by design: it only opens what the database policies allow. */
  readonly anonKey: string;
  /**
   * Use Realtime Authorization (private channels). Needs the optional SQL in docs/supabase-setup.md and
   * an anonymous sign-in. Off by default: the unguessable channel names are the protection.
   */
  readonly privateChannels?: boolean;
  /** For tests: hand in a client instead of creating one. */
  readonly client?: SupabaseClient;
}

const EVENT = 'm';

/**
 * Supabase Realtime: Broadcast carries messages, Presence tracks who is connected.
 * The client library is loaded on first use, so games and tests that never go online do not pay for it.
 */
export function createSupabaseTransport(options: SupabaseTransportOptions): Transport {
  let clientPromise: Promise<SupabaseClient> | null = null;
  const getClient = (): Promise<SupabaseClient> => {
    clientPromise ??= options.client
      ? Promise.resolve(options.client)
      : import('@supabase/supabase-js').then(({ createClient }) =>
          createClient(options.url, options.anonKey, {
            // Nobody signs in: there is nothing to persist or refresh.
            auth: { persistSession: false, autoRefreshToken: false },
            realtime: { params: { eventsPerSecond: 20 } },
          }),
        );
    return clientPromise;
  };
  return {
    kind: 'supabase',
    channel: (name) => new SupabaseChannel(name, getClient, options.privateChannels === true),
  };
}

class SupabaseChannel implements TransportChannel {
  private ch: RealtimeChannel | null = null;
  private client: SupabaseClient | null = null;
  private meta: Record<string, unknown> | null = null;
  private live = false;
  private left = false;
  private messageCbs = new Set<(m: unknown) => void | Promise<void>>();
  private statusCbs = new Set<(s: ChannelStatus) => void>();
  private presenceCbs = new Set<(m: PresenceMember[]) => void>();

  constructor(
    readonly name: string,
    private readonly getClient: () => Promise<SupabaseClient>,
    private readonly isPrivate: boolean,
  ) {}

  async join(): Promise<void> {
    const client = await this.getClient();
    this.client = client;
    const ch = client.channel(this.name, {
      config: {
        // The sender never hears itself. Acknowledged sends tell us when a message did not go out.
        broadcast: { self: false, ack: true },
        presence: { enabled: true },
        private: this.isPrivate,
      },
    });
    this.ch = ch;
    ch.on('broadcast', { event: EVENT }, (payload: { payload?: { d?: unknown } }) => {
      const d = payload.payload?.d;
      for (const cb of [...this.messageCbs]) Promise.resolve(cb(d)).catch(() => {});
    });
    ch.on('presence', { event: 'sync' }, () => {
      const list = this.members();
      for (const cb of [...this.presenceCbs]) cb(list);
    });
    await new Promise<void>((resolve, reject) => {
      let first = true;
      ch.subscribe((status, err) => {
        if (status === 'SUBSCRIBED') {
          this.live = true;
          // After a drop, supabase-js rejoins by itself. Announce ourselves again and tell listeners to resync.
          if (this.meta) void ch.track(this.meta);
          this.emitStatus('connected');
          if (first) resolve();
          first = false;
        } else {
          const was = this.live;
          this.live = false;
          if (was) this.emitStatus('disconnected');
          if (first && status !== 'CLOSED') {
            first = false;
            reject(err ?? new Error(`Realtime channel ${status}`));
          }
        }
      });
    });
  }

  async send(message: unknown): Promise<void> {
    if (!this.ch || !this.live) throw new Error('disconnected');
    const res = await this.ch.send({ type: 'broadcast', event: EVENT, payload: { d: message } });
    if (res !== 'ok') throw new Error(`send ${res}`);
  }

  onMessage(cb: (m: unknown) => void | Promise<void>): Unsubscribe {
    this.messageCbs.add(cb);
    return () => this.messageCbs.delete(cb);
  }

  onStatus(cb: (s: ChannelStatus) => void): Unsubscribe {
    this.statusCbs.add(cb);
    return () => this.statusCbs.delete(cb);
  }

  async track(meta: Record<string, unknown>): Promise<void> {
    this.meta = { ...meta };
    if (this.ch && this.live) await this.ch.track(this.meta);
  }

  members(): PresenceMember[] {
    if (!this.ch) return [];
    const state = this.ch.presenceState<Record<string, unknown>>();
    const out: PresenceMember[] = [];
    for (const [key, entries] of Object.entries(state)) {
      const first = entries[0];
      if (!first) continue;
      const { presence_ref: _ref, ...meta } = first as Record<string, unknown>;
      out.push({ key, meta });
    }
    return out;
  }

  onPresence(cb: (m: PresenceMember[]) => void): Unsubscribe {
    this.presenceCbs.add(cb);
    return () => this.presenceCbs.delete(cb);
  }

  async leave(): Promise<void> {
    this.left = true;
    this.messageCbs.clear();
    this.statusCbs.clear();
    this.presenceCbs.clear();
    if (this.ch && this.client) await this.client.removeChannel(this.ch);
    this.ch = null;
    this.live = false;
  }

  private emitStatus(s: ChannelStatus): void {
    if (this.left) return;
    for (const cb of [...this.statusCbs]) cb(s);
  }
}
