import type { PlayerId } from '../players';
import {
  cleanName,
  inboxChannel,
  lobbyChannel,
  privateChannel,
  publicChannel,
  type DenyReason,
  type JoinReply,
  type SyncMessage,
} from './protocol';
import { createToken, defaultSecureRandom, type SecureRandom } from './random';
import type { Transport, TransportChannel } from './types';

/** What a phone keeps (sessionStorage or localStorage) so a refreshed page gets its view back. */
export interface SavedSession {
  readonly code: string;
  readonly token: string;
  readonly playerId: PlayerId;
  readonly name: string;
}

export type PlayerStatus =
  | 'idle'
  | 'connecting'
  /** The host has to approve this phone (typed code, or a name already in the game). */
  | 'waiting-approval'
  | 'joined'
  /** This phone's connection dropped. It rejoins on its own. */
  | 'offline'
  /** Joined, but the host phone is not on the line. */
  | 'host-away'
  | 'denied'
  /** Another device took this player's place, or the host removed them. */
  | 'revoked';

export interface PlayerState {
  readonly status: PlayerStatus;
  readonly sync?: SyncMessage;
  readonly denyReason?: DenyReason;
  readonly waitReason?: 'approval' | 'rejoin';
  /** The last action the host refused. */
  readonly lastError?: { readonly id?: number; readonly reason: string };
}

export interface PlayerSessionOptions {
  readonly transport: Transport;
  readonly code: string;
  /** From the QR link. Without it the host must approve the join. */
  readonly roomKey?: string;
  readonly name: string;
  /** Optional avatar id picked on the join page (DECISIONS #38). */
  readonly avatar?: string;
  /** Random per device, kept on the device, used only to count browser players. */
  readonly deviceId: string;
  readonly saved?: SavedSession;
  readonly random?: SecureRandom;
  /** Calls `fn` after `ms`; returns a cancel function. Default uses setTimeout. */
  readonly schedule?: (ms: number, fn: () => void) => () => void;
  /** How long a saved token gets to prove itself before asking to rejoin by name. Default 4000. */
  readonly resumeTimeoutMs?: number;
  readonly onSave?: (saved: SavedSession | null) => void;
}

const defaultSchedule = (ms: number, fn: () => void): (() => void) => {
  const g = globalThis as unknown as {
    setTimeout?: (f: () => void, ms: number) => unknown;
    clearTimeout?: (h: unknown) => void;
  };
  if (!g.setTimeout) return () => {};
  const h = g.setTimeout(fn, ms);
  return () => g.clearTimeout?.(h);
};

/** A phone in the browser. It sees only what the host sends it on its own private channel. */
export class PlayerSession {
  private state: PlayerState = { status: 'idle' };
  private listeners = new Set<(s: PlayerState) => void>();
  private priv: TransportChannel | null = null;
  private inbox: TransportChannel | null = null;
  private lobby: TransportChannel | null = null;
  private privUnsubs: (() => void)[] = [];
  private actionId = 1;
  private cancelResume: (() => void) | null = null;
  private saved: SavedSession | null;
  private readonly random: SecureRandom;
  private readonly schedule: (ms: number, fn: () => void) => () => void;
  private everSynced = false;
  private stopped = false;

  constructor(private readonly o: PlayerSessionOptions) {
    this.random = o.random ?? defaultSecureRandom;
    this.schedule = o.schedule ?? defaultSchedule;
    this.saved = o.saved && o.saved.code === o.code ? o.saved : null;
  }

  getState(): PlayerState {
    return this.state;
  }

  subscribe(cb: (s: PlayerState) => void): () => void {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  }

  /** Resumes with a saved token if there is one, otherwise asks to join by name. */
  async start(): Promise<void> {
    this.set({ status: 'connecting' });
    if (this.saved) {
      await this.openPrivate(this.saved.token);
      this.cancelResume = this.schedule(this.o.resumeTimeoutMs ?? 4000, () => {
        // The host does not know this token (it restarted without a snapshot, or moved us to a new device).
        if (!this.everSynced && !this.stopped) void this.requestJoin();
      });
      await this.hello();
    } else {
      await this.requestJoin();
    }
  }

  /** Call when the page becomes visible again or the network returns: asks the host for the current view now. */
  async resync(): Promise<void> {
    if (this.priv) await this.hello();
  }

  /** Sends an action to the host, which validates it with engine.reduce. A refusal arrives as `lastError`. */
  async dispatch(action: unknown): Promise<number> {
    if (!this.priv) throw new Error('Not joined yet.');
    const id = this.actionId++;
    await this.priv.send({ t: 'action', id, action });
    return id;
  }

  async leave(): Promise<void> {
    this.stopped = true;
    this.cancelResume?.();
    await this.closePrivate();
    await this.closeJoinChannels();
    this.listeners.clear();
  }

  /** Forget the saved token (the player chose to leave for good). */
  forget(): void {
    this.saved = null;
    this.o.onSave?.(null);
  }

  // ---- internals -----------------------------------------------------------------------------

  private async requestJoin(): Promise<void> {
    const { transport, code, roomKey } = this.o;
    const name = cleanName(this.o.name);
    if (!name) return this.set({ status: 'denied', denyReason: 'bad-name' });
    await this.closeJoinChannels();
    const inboxId = createToken(this.random);
    // Listen for the answer before asking, so it cannot be missed.
    this.inbox = transport.channel(inboxChannel(code, inboxId));
    this.inbox.onMessage((m) => this.onReply(m));
    await this.inbox.join();
    this.lobby = transport.channel(lobbyChannel(code, roomKey));
    await this.lobby.join();
    this.set({ status: 'connecting' });
    await this.lobby.send({ t: 'join', name, ...(this.o.avatar ? { avatar: this.o.avatar } : {}), deviceId: this.o.deviceId, inbox: inboxId });
  }

  private async onReply(raw: unknown): Promise<void> {
    const m = raw as JoinReply;
    if (m.t === 'wait') {
      this.set({ status: 'waiting-approval', waitReason: m.reason });
    } else if (m.t === 'deny') {
      this.set({ status: 'denied', denyReason: m.reason });
      await this.closeJoinChannels();
    } else if (m.t === 'admit') {
      this.saved = { code: this.o.code, token: m.token, playerId: m.playerId, name: m.name };
      this.o.onSave?.(this.saved);
      this.cancelResume?.();
      await this.closeJoinChannels();
      await this.openPrivate(m.token);
      await this.hello();
    }
  }

  private async openPrivate(token: string): Promise<void> {
    await this.closePrivate();
    const ch = this.o.transport.channel(privateChannel(this.o.code, token));
    this.priv = ch;
    this.privUnsubs = [
      ch.onMessage((m) => this.onHostMessage(m)),
      ch.onStatus((s) => {
        if (s === 'disconnected') this.set({ ...this.state, status: 'offline' });
        else void this.hello();
      }),
      ch.onPresence((members) => {
        const host = members.some((x) => x.meta.role === 'host');
        if (this.state.status === 'joined' && !host) this.set({ ...this.state, status: 'host-away' });
        else if (this.state.status === 'host-away' && host) {
          this.set({ ...this.state, status: 'joined' });
          void this.hello();
        }
      }),
    ];
    await ch.join();
    await ch.track({ role: 'player' });
  }

  private onHostMessage(raw: unknown): void {
    if (this.stopped || typeof raw !== 'object' || raw === null) return;
    const m = raw as { t?: string };
    if (m.t === 'sync') {
      const s = raw as SyncMessage;
      if (this.state.sync && s.seq < this.state.sync.seq) return;
      this.everSynced = true;
      this.cancelResume?.();
      this.set({ status: 'joined', sync: s });
    } else if (m.t === 'error') {
      const e = raw as { id?: number; reason: string };
      this.set({ ...this.state, lastError: { ...(e.id !== undefined ? { id: e.id } : {}), reason: e.reason } });
    } else if (m.t === 'revoked') {
      this.saved = null;
      this.o.onSave?.(null);
      this.set({ status: 'revoked' });
      void this.closePrivate();
    }
  }

  private async hello(): Promise<void> {
    try {
      await this.priv?.send({ t: 'hello' });
    } catch {
      // Offline: the status callback sends hello again when the connection returns.
    }
  }

  private async closePrivate(): Promise<void> {
    for (const u of this.privUnsubs) u();
    this.privUnsubs = [];
    const ch = this.priv;
    this.priv = null;
    await ch?.leave();
  }

  private async closeJoinChannels(): Promise<void> {
    const { inbox, lobby } = this;
    this.inbox = this.lobby = null;
    await inbox?.leave();
    await lobby?.leave();
  }

  private set(next: PlayerState): void {
    this.state = next;
    for (const cb of [...this.listeners]) cb(next);
  }
}

/** A TV: no name, no private channel. It only ever shows the public view. */
export class TvSession {
  private state: SyncMessage | null = null;
  private listeners = new Set<(s: SyncMessage | null) => void>();
  private ch: TransportChannel | null = null;

  constructor(
    private readonly transport: Transport,
    private readonly code: string,
  ) {}

  subscribe(cb: (s: SyncMessage | null) => void): () => void {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  }

  async start(): Promise<void> {
    const ch = this.transport.channel(publicChannel(this.code));
    this.ch = ch;
    ch.onMessage((raw) => {
      const m = raw as SyncMessage;
      if (m?.t !== 'sync' || (this.state && m.seq < this.state.seq)) return;
      this.state = m;
      for (const cb of [...this.listeners]) cb(m);
    });
    ch.onStatus((s) => {
      if (s === 'connected') void ch.send({ t: 'hello' }).catch(() => {});
    });
    await ch.join();
    await ch.send({ t: 'hello' });
  }

  async leave(): Promise<void> {
    await this.ch?.leave();
    this.listeners.clear();
  }
}
