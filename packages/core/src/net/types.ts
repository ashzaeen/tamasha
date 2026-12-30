/**
 * The transport is the only thing the joining layer knows about the network.
 * A channel is a named broadcast room with presence. Two implementations:
 * in-memory (tests, offline development) and Supabase Realtime.
 */

export type Unsubscribe = () => void;

export type ChannelStatus = 'connected' | 'disconnected';

export interface PresenceMember {
  /** Unique per connection, chosen by the channel. */
  readonly key: string;
  /** What the member announced with `track`. Never put secrets here: everyone on the channel sees it. */
  readonly meta: Readonly<Record<string, unknown>>;
}

export interface TransportChannel {
  readonly name: string;
  /** Resolves once the channel is live. Rejects if it cannot be joined. */
  join(): Promise<void>;
  /** Broadcasts to every other member. Rejects when disconnected. */
  send(message: unknown): Promise<void>;
  onMessage(cb: (message: unknown) => void | Promise<void>): Unsubscribe;
  /** Fires when the connection drops and when it comes back (after a sleep, say). */
  onStatus(cb: (status: ChannelStatus) => void): Unsubscribe;
  /** Announce yourself to the other members. Re-announced automatically after a reconnect. */
  track(meta: Record<string, unknown>): Promise<void>;
  /** Everyone currently present, including you. */
  members(): PresenceMember[];
  onPresence(cb: (members: PresenceMember[]) => void): Unsubscribe;
  leave(): Promise<void>;
}

export interface Transport {
  readonly kind: 'memory' | 'supabase';
  channel(name: string): TransportChannel;
}
