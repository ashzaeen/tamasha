import type { PlayerId } from '../players';

/**
 * Wire protocol and channel names. Channel layout (the security design is in docs/supabase-setup.md):
 *
 *   tmx:CODE:lobby:KEY   join requests. KEY is the room key carried only by the QR link.
 *   tmx:CODE:lobby       join requests typed by code alone. Always needs host approval.
 *   tmx:CODE:in:INBOX    the host's answer to one join request.
 *   tmx:CODE:p:TOKEN     one player's private channel. TOKEN is 128 random bits issued by the host.
 *   tmx:CODE:pub         the public view for a TV. Contains nothing secret by definition.
 */

export const lobbyChannel = (code: string, roomKey?: string): string =>
  roomKey ? `tmx:${code}:lobby:${roomKey}` : `tmx:${code}:lobby`;
export const inboxChannel = (code: string, inbox: string): string => `tmx:${code}:in:${inbox}`;
export const privateChannel = (code: string, token: string): string => `tmx:${code}:p:${token}`;
export const publicChannel = (code: string): string => `tmx:${code}:pub`;

export type Phase = 'lobby' | 'playing' | 'over';

export interface RosterEntry {
  readonly id: PlayerId;
  readonly name: string;
  readonly avatar?: string;
  readonly connected: boolean;
}

/** What a player or TV is sent. `view` is engine.view(state, viewer) and nothing else. */
export interface SyncMessage {
  readonly t: 'sync';
  /** Grows with every change. A phone ignores anything older than what it already shows. */
  readonly seq: number;
  readonly phase: Phase;
  readonly gameId?: string;
  readonly you?: { readonly playerId: PlayerId; readonly name: string };
  readonly roster: readonly RosterEntry[];
  readonly view?: unknown;
}

// Player (or TV) to host, on the lobby.
export interface JoinRequest {
  readonly t: 'join';
  readonly name: string;
  /** Optional avatar id (DECISIONS #38). */
  readonly avatar?: string;
  /** Random per device, kept on the device. Only used to count browser players; it is not a credential. */
  readonly deviceId: string;
  /** Where the host should answer. Random per request. */
  readonly inbox: string;
}

// Host to player, on the inbox.
export type JoinReply =
  | { readonly t: 'wait'; readonly reason: 'approval' | 'rejoin' }
  | { readonly t: 'admit'; readonly token: string; readonly playerId: PlayerId; readonly name: string; readonly rejoin: boolean }
  | { readonly t: 'deny'; readonly reason: DenyReason };

export type DenyReason = 'full' | 'started' | 'bad-name' | 'declined';

// Player to host, on the player's private channel.
export type PlayerMessage =
  | { readonly t: 'hello' }
  | { readonly t: 'action'; readonly id: number; readonly action: unknown };

// Host to player, on the private channel.
export type HostMessage =
  | SyncMessage
  | { readonly t: 'error'; readonly id?: number; readonly reason: string }
  | { readonly t: 'revoked'; readonly reason: 'replaced' | 'removed' };

export const MAX_NAME_LENGTH = 24;

export function cleanName(raw: string): string {
  return raw.replace(/\s+/g, ' ').trim().slice(0, MAX_NAME_LENGTH);
}

/** An avatar id is a short lowercase token. Anything else is dropped, so a phone cannot send content. */
export function cleanAvatar(raw: unknown): string | undefined {
  return typeof raw === 'string' && /^[a-z0-9-]{1,32}$/.test(raw) ? raw : undefined;
}

export interface JoinTarget {
  readonly code: string;
  readonly roomKey?: string;
}

/** The link in the QR code. The key sits in the fragment, so web servers and their logs never see it. */
export function buildJoinLink(baseUrl: string, target: JoinTarget): string {
  const base = baseUrl.replace(/\/+$/, '');
  return `${base}/join/${target.code}${target.roomKey ? `#k=${target.roomKey}` : ''}`;
}

/** Reads the key from a URL fragment such as "#k=abc" (or a "?k=abc" query as a fallback). */
export function parseRoomKey(hashOrQuery: string | undefined | null): string | undefined {
  if (!hashOrQuery) return undefined;
  const m = /[#?&]k=([0-9a-f]{16,64})(?:&|$)/i.exec(hashOrQuery.startsWith('#') || hashOrQuery.startsWith('?') ? hashOrQuery : `#${hashOrQuery}`);
  return m?.[1]?.toLowerCase();
}
