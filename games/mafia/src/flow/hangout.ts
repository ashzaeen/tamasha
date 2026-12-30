import { scoreFor, type MafiaState } from '../engine';

/**
 * Night scoreboard across a hangout (spec "Across a hangout": each member of
 * the winning side gets a point, dead or alive). Kept by name on this device:
 * names never leave it (AGENTS.md privacy).
 */
export interface Hangout {
  readonly games: number;
  /** By name key (case and spacing ignored): the name as last typed, and points. */
  readonly totals: Readonly<Record<string, { readonly name: string; readonly score: number }>>;
}

export const EMPTY_HANGOUT: Hangout = { games: 0, totals: {} };

const key = (name: string) => name.trim().replace(/\s+/g, ' ').toLocaleLowerCase();

/** Adds one finished game. Everyone who played is listed, even on zero. */
export function addGame(hangout: Hangout, game: MafiaState): Hangout {
  if (game.phase.kind !== 'over') return hangout;
  const points = scoreFor(game.outcome);
  const totals = { ...hangout.totals };
  for (const p of game.players) {
    const k = key(p.name);
    totals[k] = { name: p.name, score: (totals[k]?.score ?? 0) + (points[p.id] ?? 0) };
  }
  return { games: hangout.games + 1, totals };
}

/** Rows for the scoreboard, highest first, then by name. */
export function standings(hangout: Hangout): { id: string; name: string; score: number }[] {
  return Object.entries(hangout.totals)
    .map(([id, t]) => ({ id, name: t.name, score: t.score }))
    .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
}

export function parseHangout(raw: string | null | undefined): Hangout {
  try {
    const v = raw ? JSON.parse(raw) : null;
    if (v && typeof v.games === 'number' && v.totals && typeof v.totals === 'object') return v as Hangout;
  } catch {
    // fall through
  }
  return EMPTY_HANGOUT;
}
