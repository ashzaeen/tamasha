import type { PlayerId } from '@tamasha/core';
import type { MafiaState } from '../engine';

/**
 * Host screens: Notes and Markers (spec "Host mode"). A free note per player,
 * tags the host sets by hand, and tags the app fills in from the game. All of
 * it is host only and stays on the host phone with the save.
 */
export const MARKERS = ['protected', 'checked', 'silenced', 'doused', 'lover', 'jailed', 'suspect'] as const;
export type Marker = (typeof MARKERS)[number];

export interface HostNotes {
  readonly notes: Readonly<Record<string, string>>;
  readonly tags: Readonly<Record<string, readonly Marker[]>>;
}

export const EMPTY_NOTES: HostNotes = { notes: {}, tags: {} };

/** Longest note kept; enough for a few reminders, short enough to read at a glance. */
export const NOTE_MAX = 280;

export function setNote(n: HostNotes, player: PlayerId, text: string): HostNotes {
  const notes = { ...n.notes };
  const t = text.slice(0, NOTE_MAX);
  if (t.trim()) notes[player] = t;
  else delete notes[player];
  return { ...n, notes };
}

export function toggleTag(n: HostNotes, player: PlayerId, tag: Marker): HostNotes {
  const cur = n.tags[player] ?? [];
  const next = cur.includes(tag) ? cur.filter((x) => x !== tag) : MARKERS.filter((m) => m === tag || cur.includes(m));
  const tags = { ...n.tags };
  if (next.length) tags[player] = next;
  else delete tags[player];
  return { ...n, tags };
}

/**
 * Markers the app knows from the game itself: protected or jailed last night,
 * ever checked by an investigator, silenced today, doused and still alive, or
 * one of Cupid's lovers.
 */
export function autoMarkers(state: MafiaState): Readonly<Record<string, readonly Marker[]>> {
  const out: Record<string, Set<Marker>> = {};
  const add = (id: PlayerId, m: Marker) => (out[id] ??= new Set()).add(m);
  const last = state.nights[state.nights.length - 1];
  if (last) {
    for (const id of last.protected) add(id, 'protected');
    for (const id of last.jailed) add(id, 'jailed');
  }
  for (const n of state.nights) {
    for (const r of n.results) if (r.kind === 'detective' || r.kind === 'consigliere') add(r.target, 'checked');
  }
  for (const [id, mark] of Object.entries(state.dayMarks ?? {})) if (mark === 'silenced') add(id as PlayerId, 'silenced');
  for (const id of state.doused ?? []) add(id, 'doused');
  for (const id of state.lovers ?? []) add(id, 'lover');
  const sorted: Record<string, Marker[]> = {};
  for (const [id, set] of Object.entries(out)) sorted[id] = MARKERS.filter((m) => set.has(m));
  return sorted;
}

/** Everything to show on a player's chip: auto markers first, then the host's own, without repeats. */
export function markersFor(state: MafiaState, n: HostNotes, player: PlayerId): Marker[] {
  const auto = autoMarkers(state)[player] ?? [];
  const own = n.tags[player] ?? [];
  return MARKERS.filter((m) => auto.includes(m) || own.includes(m));
}

/** Reads saved notes back, dropping anything malformed. */
export function parseNotes(v: unknown): HostNotes {
  if (typeof v !== 'object' || v === null) return EMPTY_NOTES;
  const o = v as { notes?: unknown; tags?: unknown };
  const notes: Record<string, string> = {};
  const tags: Record<string, Marker[]> = {};
  if (typeof o.notes === 'object' && o.notes) for (const [k, t] of Object.entries(o.notes)) if (typeof t === 'string') notes[k] = t.slice(0, NOTE_MAX);
  if (typeof o.tags === 'object' && o.tags)
    for (const [k, t] of Object.entries(o.tags)) if (Array.isArray(t)) tags[k] = MARKERS.filter((m) => t.includes(m));
  return { notes, tags };
}
