import type { EngineContext, PlayerId } from '@tamasha/core';
import { countsAsMafia, findPlayer, living, requireAlive } from './helpers';
import { mafiaMayKill, recordMafiaKill, recordNightAction } from './night';
import { MODAL_ROLES, ROLES, TWO_TARGET_ROLES, type BuiltRoleId, type PowerMode } from './roles';
import type { MafiaState } from './types';

/** Spec, "Little Girl on phones": each second held adds this chance that the Mafia are warned, up to the cap. */
export const PEEK_WARN_PER_SECOND = 0.1;
export const PEEK_WARN_CAP = 0.9;

export function peekWarnChance(seconds: number): number {
  return Math.min(PEEK_WARN_CAP, Math.max(0, seconds) * PEEK_WARN_PER_SECOND);
}

/**
 * What a player's night screen shows (spec, "Player screens": Night). Every
 * player gets the same layout, so a role with nothing to do still gets a
 * task with a list of names: `kind: 'fake'`.
 */
export interface NightTask {
  readonly kind: 'act' | 'fake';
  readonly role: BuiltRoleId;
  /** Who may be picked. Decoy names for a fake task, so the screen looks the same. */
  readonly targets: readonly PlayerId[];
  /** Two-target roles pick a second player after the first. */
  readonly needsSecond: boolean;
  /** Single-use powers still unspent, for Jack and potion roles. */
  readonly modes: readonly PowerMode[];
  /** The Jailor's execution or the Arsonist's ignite is available. */
  readonly canExecute: boolean;
  /** Free text is needed: a Forger's new will or an Announcer's note. */
  readonly text: 'will' | 'note' | null;
  /** A choice has been sent already. */
  readonly submitted: boolean;
}

export interface MafiaTask {
  readonly targets: readonly PlayerId[];
  readonly myPick: PlayerId | null | undefined;
  /** Every living Mafia member has picked, and all picks are the same (spec, "Night": Mafia kill, "must agree"). */
  readonly agreed: boolean;
}

/**
 * Spec, "Night": Mafia kill: members see each other's picks live and must agree. Agreed means every
 * living member has picked and every pick is the same (nobody counts as a pick).
 */
export function mafiaAgreement(state: MafiaState): { readonly members: readonly PlayerId[]; readonly agreed: boolean } {
  if (state.phase.kind !== 'night' || !mafiaMayKill(state)) return { members: [], agreed: true };
  const members = living(state.players).filter(countsAsMafia).map((p) => p.id);
  const picks = state.choices.mafiaPicks ?? {};
  const agreed = members.every((m) => picks[m] !== undefined) && new Set(members.map((m) => picks[m])).size <= 1;
  return { members, agreed };
}

/**
 * Spec, "Night": if the night is forced before the Mafia agree, one of their picks is chosen at random.
 * Without picks from phones (one phone, the host records the kill) nothing changes.
 */
export function forcedMafiaKill(state: MafiaState, ctx: EngineContext): MafiaState {
  const picks = state.choices.mafiaPicks;
  if (!picks || Object.keys(picks).length === 0 || mafiaAgreement(state).agreed) return state;
  const made = Object.values(picks).filter((t): t is PlayerId => t !== null);
  const kill = made.length === 0 ? null : made[ctx.rng.int(made.length)]!;
  return { ...state, choices: { ...state.choices, mafiaKill: kill } };
}

function tryAction(state: MafiaState, actor: PlayerId, target: PlayerId | null, extra: { second?: PlayerId; execute?: boolean; mode?: PowerMode; text?: string }): boolean {
  try {
    recordNightAction(state, actor, target, extra.second, extra.execute, extra.mode, extra.text);
    return true;
  } catch {
    return false;
  }
}

/** The night task for one player: legal picks are found by asking the same checks the host's recording uses. */
export function nightTask(state: MafiaState, playerId: PlayerId): NightTask | null {
  if (state.phase.kind !== 'night') return null;
  const me = findPlayer(state, playerId);
  const def = ROLES[me.role];
  const decoys = living(state.players).filter((p) => p.id !== me.id).map((p) => p.id);
  const fake: NightTask = {
    kind: 'fake', role: me.role, targets: decoys, needsSecond: false, modes: [], canExecute: false, text: null, submitted: false,
  };
  if (me.alive && me.custom?.freeText !== undefined) {
    // Spec, "Custom cards": a free-text power picks any player, or nobody; the host rules on it.
    return { ...fake, kind: 'act', submitted: state.choices.byActor[me.id] !== undefined };
  }
  if (!me.alive || def.timing !== 'night') return fake;
  const modal = MODAL_ROLES[me.role];
  const modes = modal ? (Object.keys(modal) as PowerMode[]).filter((m) => !me.used?.includes(m)) : [];
  const two = TWO_TARGET_ROLES.includes(me.role);
  const text = me.role === 'forger' ? 'will' : me.role === 'announcer' ? 'note' : null;
  const probeText = text === 'will' ? 'x' : text === 'note' ? 'x' : undefined;
  const others = state.players.filter((p) => p.id !== me.id || me.role === 'doctor' || me.role === 'veteran');
  const ok = (cand: PlayerId): boolean => {
    const variants: { mode?: PowerMode }[] = modal ? modes.map((mode) => ({ mode })) : [{}];
    return variants.some((v) =>
      two
        ? state.players.some((s) => s.id !== cand && tryAction(state, me.id, cand, { second: s.id, ...v, text: probeText }))
        : tryAction(state, me.id, cand, { ...v, text: probeText }),
    );
  };
  const targets = text === 'note' ? [] : others.filter((p) => ok(p.id)).map((p) => p.id);
  const canExecute =
    me.role === 'jailor'
      ? me.charges > 0
      : me.role === 'arsonist'
        ? tryAction(state, me.id, null, { execute: true })
        : false;
  const hasPower = text === 'note' ? true : targets.length > 0 || canExecute;
  if (!hasPower) return fake;
  return {
    kind: 'act',
    role: me.role,
    targets,
    needsSecond: two,
    modes,
    canExecute,
    text,
    submitted: state.choices.byActor[me.id] !== undefined,
  };
}

/** A living Mafia member's team-kill task, or null for everyone else. */
export function mafiaTask(state: MafiaState, playerId: PlayerId): MafiaTask | null {
  if (state.phase.kind !== 'night') return null;
  const me = findPlayer(state, playerId);
  if (!me.alive || !countsAsMafia(me) || !mafiaMayKill(state)) return null;
  const targets = living(state.players).filter((p) => !countsAsMafia(p)).map((p) => p.id);
  return { targets, myPick: state.choices.mafiaPicks?.[me.id], agreed: mafiaAgreement(state).agreed };
}

/** Spec, "Everyone's phones": a role with no night power may tap anything; it is ignored. */
export function phoneNightAction(
  state: MafiaState,
  from: PlayerId,
  a: { target: PlayerId | null; second?: PlayerId; execute?: boolean; mode?: PowerMode; text?: string },
): MafiaState {
  if (state.phase.kind !== 'night') throw new Error('Not night');
  const me = findPlayer(state, from);
  if (!me.alive || ROLES[me.role].timing !== 'night') return state;
  return recordNightAction(state, from, a.target, a.second, a.execute, a.mode, a.text);
}

/**
 * The Mafia's target from their own picks: the most picks wins; a tie goes to
 * the pick made first. No picks, or only "nobody", means no kill.
 */
export function teamTarget(picks: Readonly<Record<string, PlayerId | null>>): PlayerId | null {
  const counts = new Map<PlayerId, number>();
  for (const t of Object.values(picks)) if (t !== null) counts.set(t, (counts.get(t) ?? 0) + 1);
  let best: PlayerId | null = null;
  let bestN = 0;
  for (const [t, n] of counts) {
    if (n > bestN) {
      best = t;
      bestN = n;
    }
  }
  return best;
}

export function phoneMafiaPick(state: MafiaState, from: PlayerId, target: PlayerId | null): MafiaState {
  if (state.phase.kind !== 'night') throw new Error('Not night');
  const me = requireAlive(state, from);
  if (!countsAsMafia(me)) return state;
  // Validate like the host's recording would, then store the pick.
  recordMafiaKill(state, target);
  const picks = { ...(state.choices.mafiaPicks ?? {}), [from]: target };
  const kill = teamTarget(picks);
  return { ...state, choices: { ...state.choices, mafiaPicks: picks, mafiaKill: kill } };
}

/** The Mafia's live picks without names (spec, "Role clashes": Mafia do not know their teammates). */
export function livePicks(state: MafiaState): { target: PlayerId; votes: number }[] {
  const counts = new Map<PlayerId, number>();
  for (const t of Object.values(state.choices.mafiaPicks ?? {})) if (t !== null) counts.set(t, (counts.get(t) ?? 0) + 1);
  return [...counts].map(([target, votes]) => ({ target, votes }));
}

/** Spec, "Little Girl on phones" steps 1-2: the longer she holds, the likelier the Mafia are warned. */
export function phonePeek(state: MafiaState, from: PlayerId, seconds: number, ctx: EngineContext, holding = true): MafiaState {
  if (state.phase.kind !== 'night') throw new Error('Not night');
  const me = requireAlive(state, from);
  if (me.role !== 'little-girl') return state;
  if (!Number.isFinite(seconds) || seconds < 0) throw new Error('Peek time must be a number of seconds');
  const before = state.choices.peek;
  const total = (before?.seconds ?? 0) + seconds;
  // The risk follows the total time held tonight: this hold adds the chance of a warning between the
  // time already held and the new total, so many short holds carry the same risk as one long one.
  const already = peekWarnChance(before?.seconds ?? 0);
  const step = already >= 1 ? 1 : (peekWarnChance(total) - already) / (1 - already);
  const warned = (before?.warned ?? false) || ctx.rng.next() < step;
  return { ...state, choices: { ...state.choices, peek: { ...(before ?? {}), girl: from, seconds: total, warned, holding } } };
}

/** Spec, "Little Girl on phones" step 3: a warned Mafia gets one guess; a right guess kills her tonight too. */
export function phoneMafiaGuess(state: MafiaState, from: PlayerId, guess: PlayerId): MafiaState {
  if (state.phase.kind !== 'night') throw new Error('Not night');
  const me = requireAlive(state, from);
  const peek = state.choices.peek;
  if (!countsAsMafia(me) || !peek?.warned) throw new Error('Nobody warned the Mafia');
  if (peek.guess !== undefined) throw new Error('The Mafia already guessed');
  requireAlive(state, guess);
  return { ...state, choices: { ...state.choices, peek: { ...peek, guess } } };
}

/** Players who have not sent their night choice yet: the host's waiting list (spec, "Host screens": Night). */
export function pendingActors(state: MafiaState): PlayerId[] {
  if (state.phase.kind !== 'night') return [];
  const pending: PlayerId[] = [];
  for (const p of living(state.players)) {
    const task = nightTask(state, p.id);
    const needsRole = task?.kind === 'act' && state.choices.byActor[p.id] === undefined;
    const mt = mafiaTask(state, p.id);
    const needsKill = mt !== null && mt.myPick === undefined;
    if (needsRole || needsKill) pending.push(p.id);
  }
  return pending;
}
