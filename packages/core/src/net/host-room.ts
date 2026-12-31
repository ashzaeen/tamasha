import type { EngineContext, GameEngine } from '../game-module';
import { playerId as brandPlayerId, type Player, type PlayerId } from '../players';
import { createRng } from '../rng';
import {
  buildJoinLink,
  cleanName,
  cleanAvatar,
  inboxChannel,
  lobbyChannel,
  privateChannel,
  publicChannel,
  type DenyReason,
  type HostMessage,
  type JoinReply,
  type Phase,
  type RosterEntry,
  type SyncMessage,
} from './protocol';
import { createRoomCode, createToken, defaultSecureRandom, type SecureRandom } from './random';
import type { PresenceMember, Transport, TransportChannel } from './types';

export interface HostRoomOptions<State, Action, Settings, View> {
  readonly transport: Transport;
  readonly engine: GameEngine<State, Action, Settings, View>;
  readonly gameId?: string;
  readonly maxPlayers: number;
  readonly random?: SecureRandom;
  /** Builds the engine context for each setup and action. Default: a fresh seed and the clock. */
  readonly createContext?: () => EngineContext;
  /**
   * Joins through the QR link (which carries the room key) are admitted at once. Joins by typed code
   * always wait for the host, and so does every rejoin by name. Set false to approve everyone.
   */
  readonly autoAdmit?: boolean;
  /**
   * May this player submit this action? The default refuses an action that carries a `playerId`
   * different from the sender's, so one player cannot act as another.
   */
  readonly authorize?: (action: Action, sender: PlayerId) => boolean;
  /** Resume a room after the host app crashed or was closed. */
  readonly restore?: HostSnapshot<State>;
}

export interface PendingRequest {
  readonly id: string;
  readonly name: string;
  readonly avatar?: string;
  /** "join": a new player. "rejoin": a name already in the game, from a device that has no token. */
  readonly kind: 'join' | 'rejoin';
}

export interface RoomPlayer extends RosterEntry {
  /** The host's own player (plays on the host phone, no network). */
  readonly local: boolean;
}

export interface RoomInfo {
  readonly code: string;
  readonly phase: Phase;
  readonly players: readonly RoomPlayer[];
  readonly pending: readonly PendingRequest[];
}

/** Everything needed to resume. Holds tokens: keep it on the host phone only, never upload it. */
export interface HostSnapshot<State> {
  readonly v: 1;
  readonly code: string;
  readonly roomKey: string;
  readonly phase: Phase;
  readonly seq: number;
  readonly nextId: number;
  readonly state: State | null;
  readonly players: readonly { id: string; name: string; avatar?: string; token: string | null; deviceId: string | null; local: boolean }[];
}

interface PlayerRec {
  id: PlayerId;
  name: string;
  avatar?: string;
  local: boolean;
  token: string | null;
  deviceId: string | null;
  connected: boolean;
  channel: TransportChannel | null;
  unsubs: (() => void)[];
}

interface PendingRec extends PendingRequest {
  inbox: string;
  deviceId: string;
}

const HEX = /^[0-9a-f]{16,64}$/;
const nameKey = (name: string): string => name.trim().toLocaleLowerCase();

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null;
}

/**
 * The host phone's side of a room. It holds the full game state; other screens only ever get
 * engine.view(state, viewer), each on its own private channel. See docs/supabase-setup.md.
 */
export class HostRoom<State, Action, Settings, View> {
  readonly code: string;
  readonly roomKey: string;

  private readonly o: HostRoomOptions<State, Action, Settings, View>;
  private readonly random: SecureRandom;
  private players = new Map<PlayerId, PlayerRec>();
  private pendingReqs = new Map<string, PendingRec>();
  private inboxes = new Map<string, TransportChannel>();
  private lobbies: TransportChannel[] = [];
  private pub: TransportChannel | null = null;
  private listeners = new Set<(info: RoomInfo) => void>();
  private phase: Phase = 'lobby';
  private state: State | null = null;
  private seq = 0;
  private nextId = 1;
  private nextRequest = 1;
  private closed = false;

  private constructor(o: HostRoomOptions<State, Action, Settings, View>, code: string, roomKey: string) {
    this.o = o;
    this.random = o.random ?? defaultSecureRandom;
    this.code = code;
    this.roomKey = roomKey;
  }

  /** Claims a free room code and starts listening for players. */
  static async open<State, Action, Settings, View>(
    o: HostRoomOptions<State, Action, Settings, View>,
  ): Promise<HostRoom<State, Action, Settings, View>> {
    const random = o.random ?? defaultSecureRandom;
    if (o.restore) {
      const room = new HostRoom(o, o.restore.code, o.restore.roomKey);
      await room.listen();
      await room.applySnapshot(o.restore);
      return room;
    }
    for (let attempt = 0; attempt < 8; attempt++) {
      const room = new HostRoom(o, createRoomCode(random), createToken(random));
      if (await room.listen()) return room;
      await room.close();
    }
    throw new Error('Could not find a free room code.');
  }

  /** The link for the QR code. */
  joinLink(baseUrl: string): string {
    return buildJoinLink(baseUrl, { code: this.code, roomKey: this.roomKey });
  }

  info(): RoomInfo {
    return {
      code: this.code,
      phase: this.phase,
      players: [...this.players.values()].map((p) => ({ id: p.id, name: p.name, connected: p.connected, local: p.local, ...(p.avatar ? { avatar: p.avatar } : {}) })),
      pending: [...this.pendingReqs.values()].map(({ id, name, kind, avatar }) => ({ id, name, kind, ...(avatar ? { avatar } : {}) })),
    };
  }

  subscribe(cb: (info: RoomInfo) => void): () => void {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  }

  /** Browser players counted through the host, by anonymous device id only. No names (PRD, Usage analytics). */
  anonymousStats(): { browserPlayers: number; deviceIds: string[] } {
    const ids = new Set<string>();
    for (const p of this.players.values()) if (!p.local && p.deviceId) ids.add(p.deviceId);
    return { browserPlayers: ids.size, deviceIds: [...ids] };
  }

  // ---- host controls -------------------------------------------------------------------------

  /** The host plays on their own phone: no channel, always connected. */
  addLocalPlayer(name: string, avatar?: string): Player {
    if (this.phase !== 'lobby') throw new Error('The game has started.');
    const clean = cleanName(name);
    if (!clean || this.findByName(clean)) throw new Error('Name missing or already taken.');
    const rec = this.makeRecord(clean, true, null, cleanAvatar(avatar));
    this.changed();
    return { id: rec.id, name: rec.name, ...(rec.avatar ? { avatar: rec.avatar } : {}) };
  }

  start(settings: Settings): void {
    if (this.phase !== 'lobby') throw new Error('The game has started.');
    const roster: Player[] = [...this.players.values()].map((p) => ({ id: p.id, name: p.name, ...(p.avatar ? { avatar: p.avatar } : {}) }));
    this.state = this.o.engine.setup(settings, roster, this.context());
    this.phase = this.o.engine.isOver(this.state) ? 'over' : 'playing';
    this.pendingReqs.clear();
    void this.broadcast();
    // The host's own screen follows the phase too (it was left on the lobby before).
    this.changed();
  }

  /**
   * Same table again: deals a fresh game to everyone already in the room, so nobody scans in again.
   * Allowed once a game has started (usually after it ends); phones keep their tokens and simply get
   * the new view. Listeners are told, so the host's screen can follow.
   */
  restart(settings: Settings): void {
    if (this.phase === 'lobby') throw new Error('The game has not started.');
    const roster: Player[] = [...this.players.values()].map((p) => ({ id: p.id, name: p.name, ...(p.avatar ? { avatar: p.avatar } : {}) }));
    this.state = this.o.engine.setup(settings, roster, this.context());
    this.phase = this.o.engine.isOver(this.state) ? 'over' : 'playing';
    void this.broadcast();
    this.changed();
  }

  /** An action from a player on the host phone. Remote players use their own phones. */
  dispatch(sender: PlayerId, action: Action): void {
    const rec = this.players.get(sender);
    if (!rec?.local) throw new Error('Not a local player.');
    this.applyAction(sender, action);
  }

  /** What one viewer sees. The host's own screen calls this for itself. */
  viewFor(viewer: Parameters<GameEngine<State, Action, Settings, View>['view']>[1]): View | undefined {
    return this.state === null ? undefined : this.o.engine.view(this.state, viewer);
  }

  approve(requestId: string): void {
    const req = this.pendingReqs.get(requestId);
    if (!req) return;
    this.pendingReqs.delete(requestId);
    const existing = this.findByName(req.name);
    if (req.kind === 'rejoin' || existing) {
      if (!existing || existing.local) return void this.reply(req.inbox, { t: 'deny', reason: 'bad-name' }, true);
      void this.issue(existing, req.inbox, req.deviceId, true);
    } else {
      const refusal = this.refusal();
      if (refusal) return void this.reply(req.inbox, { t: 'deny', reason: refusal }, true);
      const rec = this.admitNew(req.name, req.deviceId, req.avatar);
      if (typeof rec === 'string') return void this.reply(req.inbox, { t: 'deny', reason: rec }, true);
      void this.issue(rec, req.inbox, req.deviceId, false).then(() => (this.phase === 'lobby' ? undefined : this.broadcast(rec.id)));
    }
    this.changed();
  }

  deny(requestId: string): void {
    const req = this.pendingReqs.get(requestId);
    if (!req) return;
    this.pendingReqs.delete(requestId);
    void this.reply(req.inbox, { t: 'deny', reason: 'declined' }, true);
    this.changed();
  }

  /** Removes a phone's access. In the lobby the player is dropped; in a game they can ask to rejoin by name. */
  async kick(id: PlayerId): Promise<void> {
    const rec = this.players.get(id);
    if (!rec || rec.local) return;
    await this.detach(rec, 'removed');
    if (this.phase === 'lobby') this.players.delete(id);
    this.changed();
  }

  snapshot(): HostSnapshot<State> {
    return {
      v: 1,
      code: this.code,
      roomKey: this.roomKey,
      phase: this.phase,
      seq: this.seq,
      nextId: this.nextId,
      state: this.state,
      players: [...this.players.values()].map((p) => ({ id: p.id, name: p.name, ...(p.avatar ? { avatar: p.avatar } : {}), token: p.token, deviceId: p.deviceId, local: p.local })),
    };
  }

  async close(): Promise<void> {
    this.closed = true;
    for (const rec of this.players.values()) await this.detach(rec, null);
    for (const ch of this.inboxes.values()) await ch.leave();
    this.inboxes.clear();
    for (const ch of this.lobbies) await ch.leave();
    this.lobbies = [];
    await this.pub?.leave();
    this.pub = null;
    this.listeners.clear();
  }

  // ---- joining -------------------------------------------------------------------------------

  /** Returns false when someone else is already hosting this code. */
  private async listen(): Promise<boolean> {
    const plain = this.o.transport.channel(lobbyChannel(this.code));
    await plain.join();
    if (plain.members().some((m) => m.meta.role === 'host')) {
      await plain.leave();
      return false;
    }
    await plain.track({ role: 'host' });
    plain.onMessage((m) => this.onLobbyMessage(m, false));
    const keyed = this.o.transport.channel(lobbyChannel(this.code, this.roomKey));
    keyed.onMessage((m) => this.onLobbyMessage(m, true));
    await keyed.join();
    this.lobbies = [plain, keyed];
    this.pub = this.o.transport.channel(publicChannel(this.code));
    this.pub.onMessage((m) => {
      if (isObject(m) && m.t === 'hello') void this.sendPublic();
    });
    this.pub.onPresence(() => void this.sendPublic());
    await this.pub.join();
    return true;
  }

  private async onLobbyMessage(raw: unknown, viaKey: boolean): Promise<void> {
    if (this.closed || !isObject(raw) || raw.t !== 'join') return;
    const { name: rawName, deviceId, inbox } = raw;
    if (typeof rawName !== 'string' || typeof deviceId !== 'string' || typeof inbox !== 'string' || !HEX.test(inbox)) return;
    if (deviceId.length > 64) return;
    const name = cleanName(rawName);
    const avatar = cleanAvatar(raw.avatar);
    if (!name) return void (await this.reply(inbox, { t: 'deny', reason: 'bad-name' }, true));

    const existing = this.findByName(name);
    if (existing) {
      if (existing.local) return void (await this.reply(inbox, { t: 'deny', reason: 'bad-name' }, true));
      // The name is taken by someone already in. Could be the same person on a new phone: the host decides.
      this.queue({ name, avatar, deviceId, inbox, kind: 'rejoin' });
      return void (await this.reply(inbox, { t: 'wait', reason: 'rejoin' }, false));
    }
    const refusal = this.refusal();
    if (refusal) return void (await this.reply(inbox, { t: 'deny', reason: refusal }, true));
    if (viaKey && this.o.autoAdmit !== false) {
      const rec = this.admitNew(name, deviceId, avatar);
      if (typeof rec === 'string') return void (await this.reply(inbox, { t: 'deny', reason: rec }, true));
      await this.issue(rec, inbox, deviceId, false);
      if (this.phase !== 'lobby') await this.broadcast(rec.id);
      return this.changed();
    }
    this.queue({ name, avatar, deviceId, inbox, kind: 'join' });
    await this.reply(inbox, { t: 'wait', reason: 'approval' }, false);
  }

  private refusal(): DenyReason | null {
    if (this.phase !== 'lobby' && !(this.phase === 'playing' && this.o.engine.join)) return 'started';
    if (this.players.size >= this.o.maxPlayers) return 'full';
    return null;
  }

  private queue(p: { name: string; avatar?: string | undefined; deviceId: string; inbox: string; kind: 'join' | 'rejoin' }): void {
    // A page refresh sends the same request again: keep one entry, answer the newest inbox.
    for (const [id, old] of this.pendingReqs) {
      if (old.deviceId === p.deviceId && nameKey(old.name) === nameKey(p.name)) {
        void this.closeInbox(old.inbox);
        this.pendingReqs.delete(id);
      }
    }
    const id = `r${this.nextRequest++}`;
    this.pendingReqs.set(id, { id, ...p });
    this.changed();
  }

  /** A new remote player. In a running game the engine's join hook adds them, or refuses (DECISIONS #30). */
  private admitNew(name: string, deviceId: string, avatar?: string): PlayerRec | DenyReason {
    if (this.phase === 'lobby') return this.makeRecord(name, false, deviceId, avatar);
    const hook = this.o.engine.join;
    if (!hook || this.state === null) return 'started';
    const id = brandPlayerId(`p${this.nextId}`);
    let next: State;
    try {
      next = hook.call(this.o.engine, this.state, { id, name, ...(avatar ? { avatar } : {}) }, this.context());
    } catch {
      return 'started';
    }
    this.state = next;
    return this.makeRecord(name, false, deviceId, avatar);
  }

  private makeRecord(name: string, local: boolean, deviceId: string | null, avatar?: string): PlayerRec {
    const rec: PlayerRec = {
      id: brandPlayerId(`p${this.nextId++}`),
      name,
      ...(avatar ? { avatar } : {}),
      local,
      token: null,
      deviceId,
      connected: local,
      channel: null,
      unsubs: [],
    };
    this.players.set(rec.id, rec);
    return rec;
  }

  /** Gives a player a fresh private channel and tells them where it is. A new token cuts off any old device. */
  private async issue(rec: PlayerRec, inbox: string, deviceId: string, rejoin: boolean): Promise<void> {
    if (rec.channel) await this.detach(rec, 'replaced');
    rec.deviceId = deviceId;
    await this.attach(rec, createToken(this.random));
    await this.reply(inbox, { t: 'admit', token: rec.token as string, playerId: rec.id, name: rec.name, rejoin }, true);
    this.changed();
  }

  private async attach(rec: PlayerRec, token: string): Promise<void> {
    const ch = this.o.transport.channel(privateChannel(this.code, token));
    rec.token = token;
    rec.channel = ch;
    rec.connected = false;
    rec.unsubs.push(
      ch.onMessage((m) => this.onPlayerMessage(rec, token, m)),
      ch.onPresence((members) => this.onPresence(rec, token, members)),
    );
    await ch.join();
    await ch.track({ role: 'host' });
    // The player may already be there (host restored after a crash).
    this.onPresence(rec, token, ch.members());
  }

  private async detach(rec: PlayerRec, notify: 'replaced' | 'removed' | null): Promise<void> {
    const ch = rec.channel;
    if (!ch) return;
    for (const u of rec.unsubs) u();
    rec.unsubs = [];
    rec.channel = null;
    rec.token = null;
    rec.connected = rec.local;
    if (notify) await this.safeSend(ch, { t: 'revoked', reason: notify });
    await ch.leave();
  }

  private onPresence(rec: PlayerRec, token: string, members: PresenceMember[]): void {
    if (rec.token !== token) return;
    const here = members.some((m) => m.meta.role === 'player');
    if (here === rec.connected) return;
    rec.connected = here;
    if (here) void this.sendSync(rec);
    this.changed();
    // Everyone's roster shows who is connected.
    if (this.phase !== 'lobby' || here) void this.broadcast(rec.id);
  }

  // ---- play ----------------------------------------------------------------------------------

  private onPlayerMessage(rec: PlayerRec, token: string, raw: unknown): void {
    if (this.closed || rec.token !== token || !isObject(raw)) return;
    if (raw.t === 'hello') return void this.sendSync(rec);
    if (raw.t !== 'action' || typeof raw.id !== 'number') return;
    try {
      this.applyAction(rec.id, raw.action as Action);
    } catch (e) {
      void this.send(rec, { t: 'error', id: raw.id, reason: e instanceof Error ? e.message : 'rejected' });
    }
  }

  private applyAction(sender: PlayerId, action: Action): void {
    if (this.phase !== 'playing' || this.state === null) throw new Error('not-playing');
    const allowed = this.o.authorize
      ? this.o.authorize(action, sender)
      : !(isObject(action) && 'playerId' in action && action.playerId !== sender);
    if (!allowed) throw new Error('not-allowed');
    this.state = this.o.engine.reduce(this.state, action, this.context());
    if (this.o.engine.isOver(this.state)) this.phase = 'over';
    void this.broadcast();
    this.changed();
  }

  private context(): EngineContext {
    if (this.o.createContext) return this.o.createContext();
    const seed = new DataView(this.random(4).buffer).getUint32(0);
    return { rng: createRng(seed), now: new Date().getTime() };
  }

  private roster(): RosterEntry[] {
    return [...this.players.values()].map((p) => ({ id: p.id, name: p.name, connected: p.connected, ...(p.avatar ? { avatar: p.avatar } : {}) }));
  }

  private syncFor(rec: PlayerRec): SyncMessage {
    return {
      t: 'sync',
      seq: this.seq,
      phase: this.phase,
      ...(this.o.gameId ? { gameId: this.o.gameId } : {}),
      you: { playerId: rec.id, name: rec.name },
      roster: this.roster(),
      ...(this.state !== null ? { view: this.o.engine.view(this.state, { kind: 'player', playerId: rec.id }) } : {}),
    };
  }

  private async sendSync(rec: PlayerRec): Promise<void> {
    await this.send(rec, this.syncFor(rec));
  }

  private async sendPublic(): Promise<void> {
    if (!this.pub) return;
    const msg: SyncMessage = {
      t: 'sync',
      seq: this.seq,
      phase: this.phase,
      ...(this.o.gameId ? { gameId: this.o.gameId } : {}),
      roster: this.roster(),
      ...(this.state !== null ? { view: this.o.engine.view(this.state, { kind: 'public' }) } : {}),
    };
    await this.safeSend(this.pub, msg);
  }

  /** Each remote player gets their own view on their own channel, then the TV gets the public one. */
  private async broadcast(except?: PlayerId): Promise<void> {
    if (except === undefined) this.seq++;
    for (const rec of [...this.players.values()]) {
      if (rec.channel && rec.id !== except) await this.sendSync(rec);
    }
    await this.sendPublic();
  }

  private send(rec: PlayerRec, msg: HostMessage): Promise<void> {
    return rec.channel ? this.safeSend(rec.channel, msg) : Promise.resolve();
  }

  private async safeSend(ch: TransportChannel, msg: unknown): Promise<void> {
    try {
      await ch.send(msg);
    } catch {
      // The phone is away. It asks for the current view when it returns.
    }
  }

  // ---- helpers -------------------------------------------------------------------------------

  private findByName(name: string): PlayerRec | undefined {
    const key = nameKey(name);
    for (const p of this.players.values()) if (nameKey(p.name) === key) return p;
    return undefined;
  }

  private async reply(inbox: string, msg: JoinReply, final: boolean): Promise<void> {
    let ch = this.inboxes.get(inbox);
    if (!ch) {
      ch = this.o.transport.channel(inboxChannel(this.code, inbox));
      this.inboxes.set(inbox, ch);
      await ch.join();
    }
    await this.safeSend(ch, msg);
    if (final) await this.closeInbox(inbox);
  }

  private async closeInbox(inbox: string): Promise<void> {
    const ch = this.inboxes.get(inbox);
    this.inboxes.delete(inbox);
    await ch?.leave();
  }

  private changed(): void {
    if (this.closed) return;
    const info = this.info();
    for (const cb of [...this.listeners]) cb(info);
  }

  private async applySnapshot(s: HostSnapshot<State>): Promise<void> {
    this.phase = s.phase;
    this.seq = s.seq;
    this.nextId = s.nextId;
    this.state = s.state;
    for (const p of s.players) {
      const rec: PlayerRec = {
        id: brandPlayerId(p.id),
        name: p.name,
        ...(p.avatar ? { avatar: p.avatar } : {}),
        local: p.local,
        token: null,
        deviceId: p.deviceId,
        connected: p.local,
        channel: null,
        unsubs: [],
      };
      this.players.set(rec.id, rec);
      if (p.token) await this.attach(rec, p.token);
    }
    await this.broadcast();
    this.changed();
  }
}
