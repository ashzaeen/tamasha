import type { EngineContext, PlayerId } from '@tamasha/core';
import { applyDeaths, convertExecutioners, countsAsMafia, findPlayer, living, requireAlive, teamOfPlayer } from './helpers';
import { assignGoals, initialPlayer } from './deal';
import { AMNESIAC_FORBIDDEN, MODAL_ROLES, NIGHT_ORDER, NOTE_MAX, WILL_MAX, ROLES, TWO_TARGET_ROLES, type NightStep, type PowerMode, type Reading, type BuiltRoleId } from './roles';
import type { Attack, DeathCause, GameEvent, MafiaState, NightChoices, NightRecord, NightResult, PlayerState, Redirect, MarkEntry } from './types';
import { settleWin } from './win';
import { chatLog } from './chats';
import { customReading } from './cards';

function requireNight(state: MafiaState): number {
  if (state.phase.kind !== 'night') throw new Error('Not night');
  return state.phase.night;
}

/** May the Mafia kill tonight? (spec, "House rules": Mafia can kill on night 1; "Table rulings": Night 1). */
export function mafiaMayKill(state: MafiaState): boolean {
  return state.nightCount !== 1 || state.settings.houseRules.nightOneKill;
}

/**
 * Host records one role's choice (spec, "Night", one phone with a host).
 * Checks the role's limits so the host cannot record an impossible move.
 */
export function recordNightAction(state: MafiaState, actorId: PlayerId, targetId: PlayerId | null, secondId?: PlayerId, execute = false, mode?: PowerMode, text?: string): MafiaState {
  requireNight(state);
  const actor = requireAlive(state, actorId);
  const def = ROLES[actor.role];
  if (actor.custom?.freeText !== undefined) {
    // Spec, "Custom cards": a free-text power is ruled on by the host. The choice (any living player, or nobody) is recorded for that.
    if (targetId !== null) requireAlive(state, targetId);
    return { ...state, choices: { ...state.choices, byActor: { ...state.choices.byActor, [actorId]: targetId } } };
  }
  if (def.timing !== 'night') throw new Error(`${def.name.en} has no night action`);
  if (actor.role === 'amnesiac') {
    // Spec, Third Party table, Amnesiac: takes a dead player's role, once; not Godfather, Mayor or Jailor.
    if (targetId === null) return { ...state, choices: { ...state.choices, byActor: { ...state.choices.byActor, [actorId]: null } } };
    const dead = findPlayer(state, targetId);
    if (dead.alive) throw new Error('The Amnesiac can only take the role of a dead player');
    if (AMNESIAC_FORBIDDEN.includes(dead.role)) throw new Error(`The Amnesiac cannot become the ${ROLES[dead.role].name.en}`);
    return { ...state, choices: { ...state.choices, byActor: { ...state.choices.byActor, [actorId]: targetId } } };
  }
  if (actor.role === 'retributionist') {
    // Spec, Town table, Retributionist: revives a dead Town player, once, from night 3.
    if (targetId === null) return { ...state, choices: { ...state.choices, byActor: { ...state.choices.byActor, [actorId]: null } } };
    const corpse = findPlayer(state, targetId);
    if (corpse.alive) throw new Error('The Retributionist can only revive a dead player');
    if (ROLES[corpse.role].team !== 'town') throw new Error('The Retributionist can only revive a Town player');
    if (actor.charges <= 0) throw new Error('Retributionist has no revival left');
    if (state.nightCount < state.settings.limits.retributionist.fromNight) throw new Error('The Retributionist cannot act before night 3');
    return { ...state, choices: { ...state.choices, byActor: { ...state.choices.byActor, [actorId]: targetId } } };
  }
  if (actor.role === 'announcer') {
    // Spec, Town table, Announcer: one note a night, announced with no name, and it cannot claim a role.
    if (targetId !== null) throw new Error('The Announcer has no target');
    const textBy = { ...(state.choices.textByActor ?? {}) };
    const note = (text ?? '').trim();
    if (note === '') delete textBy[actorId];
    else {
      if (note.length > NOTE_MAX) throw new Error(`A note is at most ${NOTE_MAX} characters`);
      if (/announcer|মাইকম্যান/i.test(note)) throw new Error('The Announcer cannot claim');
      textBy[actorId] = note;
    }
    return { ...state, choices: { ...state.choices, byActor: { ...state.choices.byActor, [actorId]: null }, textByActor: textBy } };
  }
  if (actor.role === 'guardian-angel' && targetId !== null) {
    // Spec, Third Party table, Guardian Angel: keeps the assigned player alive; 2 protections.
    if (targetId !== actor.assigned) throw new Error('The Guardian Angel can only protect their assigned player');
    if (actor.charges <= 0) throw new Error('Guardian Angel has no protections left');
  }
  // Spec, Jack of All Trades / Jack of All Scums / Witch potions: pick one unused power, one a night.
  const modes = MODAL_ROLES[actor.role];
  if (modes && targetId !== null) {
    if (mode === undefined || !(mode in modes)) throw new Error(`${def.name.en} must pick a power`);
    if (actor.used?.includes(mode)) throw new Error(`${def.name.en} already used ${mode}`);
  } else if (mode !== undefined) {
    throw new Error(`${def.name.en} has no power to pick`);
  }
  if (targetId !== null && (actor.role === 'janitor' || actor.role === 'forger') && actor.charges <= 0) {
    throw new Error(`${def.name.en} has no use left`);
  }
  if (targetId !== null && actor.role === 'forger') {
    // Spec, Mafia table, Forger: rewrites a will before it is shown, 1 time. Needs wills on.
    if (!state.settings.houseRules.wills) throw new Error('Wills are off, so the Forger has nothing to rewrite');
    if (text === undefined || text.length === 0 || text.length > WILL_MAX) throw new Error(`The new will must be 1 to ${WILL_MAX} characters`);
  }
  if (targetId !== null && actor.role === 'cult-leader' && state.cult?.includes(targetId)) throw new Error('That player is already in the cult');
  // Spec, Third Party table, Arsonist: "one of the two each night": douse a player, or ignite (no target).
  if (execute && actor.role === 'arsonist' && targetId !== null) throw new Error('Igniting has no target');
  const twoTargets = TWO_TARGET_ROLES.includes(actor.role);
  if (targetId !== null && twoTargets) {
    // Spec, Town/Mafia/Third Party tables: Transporter and Mafia Driver swap two targets; the Witch moves one player's action onto another.
    if (secondId === undefined) throw new Error(`${def.name.en} needs two targets`);
    requireAlive(state, targetId);
    requireAlive(state, secondId);
    if (targetId === secondId) throw new Error('The two targets must be different players');
    if (targetId === actorId || secondId === actorId) throw new Error(`${def.name.en} cannot target themselves`);
  } else if (secondId !== undefined) {
    throw new Error(`${def.name.en} has a single target`);
  }
  if (targetId !== null && !twoTargets) {
    requireAlive(state, targetId);
    const self = targetId === actorId;
    if (self && !def.canTargetSelf) throw new Error(`${def.name.en} cannot target themselves`);
    if (actor.role === 'doctor') {
      // Spec, Town table, Doctor: self-save once; not the same player twice in a row.
      if (self && actor.charges <= 0) throw new Error('Doctor has no self-saves left');
      if (state.settings.limits.doctor.noSameTargetTwice && actor.lastTarget === targetId) {
        throw new Error('Doctor cannot save the same player twice in a row');
      }
    }
    // Spec, Town table, Old Hag and Town Silencer: not the same player twice in a row.
    const noRepeat =
      (actor.role === 'old-hag' && state.settings.limits.oldHag.noSameTargetTwice) ||
      (actor.role === 'town-silencer' && state.settings.limits.townSilencer.noSameTargetTwice);
    if (noRepeat && actor.lastTarget === targetId) throw new Error(`${def.name.en} cannot pick the same player twice in a row`);
    // Spec, Town table, Jailor: 1 execution.
    if (execute) {
      if (actor.role !== 'jailor') throw new Error('Only the Jailor can execute');
      if (actor.charges <= 0) throw new Error('Jailor has no executions left');
    }
    // Spec, Town table, Vigilante: 2 shots.
    if (actor.role === 'vigilante' && actor.charges <= 0) throw new Error('Vigilante has no shots left');
    // Spec, Town table, Veteran: going on alert targets the Veteran themselves; 3 alerts.
    if (actor.role === 'veteran') {
      if (!self) throw new Error('The Veteran can only go on alert');
      if (actor.charges <= 0) throw new Error('Veteran has no alerts left');
    }
    // Spec, Mafia table, Strongman: 1 time.
    if (actor.role === 'strongman' && actor.charges <= 0) throw new Error('Strongman has no kill left');
  }
  if (execute && actor.role === 'jailor' && targetId === null) throw new Error('Only the Jailor can execute a prisoner');
  if (execute && actor.role !== 'jailor' && actor.role !== 'arsonist') throw new Error('Only the Jailor can execute a prisoner');
  const exec = { ...(state.choices.executeByActor ?? {}) };
  if (execute) exec[actorId] = true;
  else delete exec[actorId];
  const textMap = { ...(state.choices.textByActor ?? {}) };
  if (text !== undefined && targetId !== null && actor.role === 'forger') textMap[actorId] = text;
  else delete textMap[actorId];
  const modeBy = { ...(state.choices.modeByActor ?? {}) };
  if (mode !== undefined && targetId !== null) modeBy[actorId] = mode;
  else delete modeBy[actorId];
  const second = { ...(state.choices.secondByActor ?? {}) };
  if (secondId !== undefined && targetId !== null) second[actorId] = secondId;
  else delete second[actorId];
  const choices: NightChoices = {
    ...state.choices,
    byActor: { ...state.choices.byActor, [actorId]: targetId },
    secondByActor: second,
    executeByActor: exec,
    modeByActor: modeBy,
    textByActor: textMap,
  };
  return { ...state, choices };
}

/** Host records the Mafia's agreed target (spec, "Night": Mafia kill). */
export function recordMafiaKill(state: MafiaState, targetId: PlayerId | null): MafiaState {
  requireNight(state);
  if (targetId !== null) {
    if (!mafiaMayKill(state)) throw new Error('The Mafia cannot kill on night 1 under these house rules');
    const target = requireAlive(state, targetId);
    if (countsAsMafia(target)) throw new Error('The Mafia cannot kill a Mafia member');
  }
  return { ...state, choices: { ...state.choices, mafiaKill: targetId } };
}

/**
 * Who carries out the Mafia kill (spec, "Night": Who visits): the Godfather,
 * or a random Mafia member (ctx.rng) if there is none alive.
 */
export function chooseKiller(players: readonly PlayerState[], ctx: EngineContext): PlayerState | null {
  const mafia = living(players).filter(countsAsMafia);
  if (mafia.length === 0) return null;
  const godfather = mafia.find((p) => p.role === 'godfather');
  if (godfather) return godfather;
  return mafia[ctx.rng.int(mafia.length)] ?? null;
}

interface Act {
  readonly actor: PlayerState;
  readonly target: PlayerState;
}

export interface NightResolution {
  readonly record: NightRecord;
  readonly players: readonly PlayerState[];
  /** Players still doused after tonight. */
  readonly doused: readonly PlayerId[];
  readonly doomed: readonly PlayerId[];
  readonly cult: readonly PlayerId[];
  readonly wills: Readonly<Record<string, string>>;
  readonly cleaned: readonly PlayerId[];
}

/**
 * Resolves the recorded night in the spec's fixed order (spec, "Night
 * resolution order"): redirect, block, disguise, protect, kill, aftermath,
 * inform. Pure: returns the night record and the players' new lives and uses;
 * deaths are applied by the caller.
 */
export function resolveNight(state: MafiaState, ctx: EngineContext): NightResolution {
  const night = requireNight(state);
  const { limits } = state.settings;
  const byId = new Map(state.players.map((p) => [p.id as string, p]));
  const get = (id: PlayerId): PlayerState => byId.get(id) as PlayerState;

  let acts: Act[] = [];
  const amnesiacActs: Act[] = [];
  const reviveActs: Act[] = [];
  const redirectActs: { actor: PlayerState; a: PlayerState; b: PlayerState }[] = [];
  for (const p of state.players) {
    const t = state.choices.byActor[p.id];
    if (!p.alive || t === undefined || t === null || p.custom?.freeText !== undefined) continue;
    const target = byId.get(t);
    if (p.role === 'amnesiac') {
      if (target && !target.alive) amnesiacActs.push({ actor: p, target });
      continue;
    }
    if (p.role === 'retributionist') {
      if (target && !target.alive) reviveActs.push({ actor: p, target });
      continue;
    }
    if (!target || !target.alive) continue;
    if (TWO_TARGET_ROLES.includes(p.role)) {
      const second = byId.get(state.choices.secondByActor?.[p.id] ?? '');
      if (second && second.alive) redirectActs.push({ actor: p, a: target, b: second });
      continue;
    }
    acts.push({ actor: p, target });
  }
  // A modal role (Jack, potions) acts as the role its chosen power names (spec: each mode resolves like that role).
  const roleOf = (a: Act): BuiltRoleId => {
    const mode = state.choices.modeByActor?.[a.actor.id];
    return (mode && MODAL_ROLES[a.actor.role]?.[mode]) || a.actor.role;
  };
  const actsBy = (role: BuiltRoleId) => acts.filter((a) => roleOf(a) === role);

  // The Mafia kill, and who carries it out (rng is drawn once, before any redirect).
  let killTarget = state.choices.mafiaKill ?? null;
  const killer = killTarget !== null && mafiaMayKill(state) ? chooseKiller(state.players, ctx) : null;

  // 1. Redirect (spec, resolution step 1), before blocks: Witch, then Transporter, then Mafia Driver.
  // Redirects ignore blocks, so an Escort or Jailor on one of them has no effect ("Role clashes").
  // The Veteran's alert stays on the Veteran. Each landed redirect is recorded for the host log.
  const redirects: Redirect[] = [];
  const redirectOrder: BuiltRoleId[] = ['witch', 'transporter', 'mafia-driver'];
  for (const role of redirectOrder) {
    for (const r of redirectActs.filter((x) => x.actor.role === role)) {
      if (role === 'witch') {
        // Spec, Third Party table, Witch: the victim's action now targets the second player.
        if (killer && killer.id === r.a.id && killTarget !== null) killTarget = r.b.id;
        acts = acts.flatMap((x) => {
          if (x.actor.id !== r.a.id || x.actor.role === 'veteran') return [x];
          return x.actor.id === r.b.id ? [] : [{ actor: x.actor, target: r.b }];
        });
        redirects.push({ by: r.actor.id, kind: 'control', a: r.a.id, b: r.b.id });
      } else {
        // Transporter and Mafia Driver: everything aimed at one lands on the other.
        const swap = (t: PlayerState): PlayerState => (t.id === r.a.id ? r.b : t.id === r.b.id ? r.a : t);
        if (killTarget === r.a.id) killTarget = r.b.id;
        else if (killTarget === r.b.id) killTarget = r.a.id;
        acts = acts.flatMap((x) => {
          if (x.actor.role === 'veteran') return [x];
          const t = swap(x.target);
          return t.id === x.actor.id ? [] : [{ actor: x.actor, target: t }];
        });
        redirects.push({ by: r.actor.id, kind: 'swap', a: r.a.id, b: r.b.id });
      }
    }
  }
  if (killTarget !== null && !get(killTarget).alive) killTarget = null;

  // 2. Block, in wake order (seat order among blockers). A blocker who was
  // blocked earlier in the order does not block (DECISIONS #9).
  // Escort acts before Chatterbox (spec, resolution order step 2).
  const blocked = new Set<PlayerId>();
  // Load-shedding: the one power that failed tonight is blocked, so it is not spent and does not visit.
  const blackout = state.choices.blackout;
  if (blackout && blackout !== 'mafia') for (const p of state.players) if (p.alive && p.role === blackout) blocked.add(p.id);
  const blocksLanded = new Set<PlayerId>();
  for (const a of [...actsBy('jailor'), ...actsBy('escort'), ...actsBy('chatterbox')]) {
    if (blocked.has(a.actor.id)) continue;
    blocked.add(a.target.id);
    blocksLanded.add(a.actor.id);
  }
  // A blocked player's action is cancelled and they do not visit (DECISIONS #10).
  // The Strongman's kill ignores blocks (spec, Mafia table).
  const carriedOut = (a: Act) =>
    roleOf(a) === 'chatterbox' || roleOf(a) === 'escort' || roleOf(a) === 'jailor'
      ? blocksLanded.has(a.actor.id)
      : (roleOf(a) === 'strongman' && blackout !== 'strongman') || (roleOf(a) !== 'strongman' && !blocked.has(a.actor.id));

  let nextDoused: readonly PlayerId[] = state.doused ?? [];
  // DECISIONS #32: by default a Strongman kill tonight takes the place of the team kill (one death).
  const strongmanReplaces =
    (state.settings.houseRules.strongmanKill ?? 'replaces') === 'replaces' && actsBy('strongman').some(carriedOut);
  const killLands =
    !strongmanReplaces && blackout !== 'mafia' && killer !== null && killTarget !== null && !blocked.has(killer.id) && get(killTarget).alive;

  // 3. Disguise.
  const framed = new Set<PlayerId>(actsBy('framer').filter(carriedOut).map((a) => a.target.id));

  // 4. Protect. A blocked limited-use power is not spent ("Role clashes": Blocked player with a limited-use power).
  const protectedIds = new Set<PlayerId>();
  for (const d of state.players.filter((p) => p.role === 'doctor')) {
    const act = actsBy('doctor').find((a) => a.actor.id === d.id);
    if (act && carriedOut(act)) {
      protectedIds.add(act.target.id);
      const spent = act.target.id === d.id ? 1 : 0;
      byId.set(d.id, { ...d, charges: d.charges - spent, lastTarget: act.target.id });
    } else if (d.lastTarget !== null) {
      byId.set(d.id, { ...d, lastTarget: null });
    }
  }

  // Modal heals (Jack of All Trades, Witch potion save) shield like a Doctor, without the Doctor's limits.
  for (const a of actsBy('doctor').filter((x) => x.actor.role !== 'doctor' && carriedOut(x))) protectedIds.add(a.target.id);

  // Guardian Angel: shields the assigned player; a blocked one does not spend a protection.
  for (const a of actsBy('guardian-angel').filter(carriedOut)) {
    protectedIds.add(a.target.id);
    const g = get(a.actor.id);
    byId.set(g.id, { ...g, charges: Math.max(0, g.charges - 1) });
  }

  // The Jailor's prisoner is shielded from every attack but the Jailor's own execution (spec, Town table, Jailor).
  const jailed: PlayerId[] = [];
  for (const a of actsBy('jailor').filter(carriedOut)) {
    protectedIds.add(a.target.id);
    jailed.push(a.target.id);
  }

  // Bodyguards take the attack meant for their target (spec, Town table; "Role clashes").
  const guards = actsBy('bodyguard').filter(carriedOut);

  // 5. Kill. Each attack takes one life (DECISIONS #12); a death is announced once
  // ("Two roles kill the same player": one death).
  const attackMap = new Map<PlayerId, { attackers: PlayerId[]; causes: DeathCause[]; piercing: number }>();
  const addAttack = (target: PlayerId, attacker: PlayerId, cause: DeathCause, piercing = false) => {
    const entry = attackMap.get(target) ?? { attackers: [], causes: [], piercing: 0 };
    entry.attackers.push(attacker);
    if (!entry.causes.includes(cause)) entry.causes.push(cause);
    if (piercing) entry.piercing += 1;
    attackMap.set(target, entry);
  };
  if (killLands && killer && killTarget) addAttack(killTarget, killer.id, 'mafia');
  // Spec, "Little Girl on phones" step 3: a right guess kills her tonight, in addition to the Mafia's target.
  let caught: PlayerId | null = null;
  const peek = state.choices.peek;
  if (peek && peek.guess === peek.girl && get(peek.girl).alive) {
    const by = living(state.players).find(countsAsMafia);
    if (by) {
      caught = peek.girl;
      addAttack(peek.girl, by.id, 'mafia', true);
    }
  }
  for (const a of actsBy('vigilante').filter(carriedOut)) {
    addAttack(a.target.id, a.actor.id, a.actor.role === 'jack-of-all-trades' ? 'jack' : a.actor.role === 'witch-potions' ? 'poison' : 'vigilante');
    const v = get(a.actor.id);
    byId.set(v.id, { ...v, charges: Math.max(0, v.charges - 1) });
  }

  // Jailor execution: pierces the shield it gave, spends the one use (spec, resolution step 5).
  for (const a of actsBy('jailor').filter(carriedOut)) {
    if (!state.choices.executeByActor?.[a.actor.id]) continue;
    const j = get(a.actor.id);
    if (j.charges <= 0) continue;
    addAttack(a.target.id, a.actor.id, 'jailor', true);
    byId.set(j.id, { ...j, charges: j.charges - 1 });
  }
  for (const a of actsBy('serial-killer').filter(carriedOut)) addAttack(a.target.id, a.actor.id, 'serial-killer');
  // Strongman: ignores protection and blocks; spends its one use (spec, Mafia table).
  for (const a of actsBy('strongman').filter(carriedOut)) {
    addAttack(a.target.id, a.actor.id, 'strongman', true);
    const sm = get(a.actor.id);
    byId.set(sm.id, { ...sm, charges: Math.max(0, sm.charges - 1) });
  }
  // Veteran on alert kills every visitor, even one who came to help ("Role clashes").
  for (const a of actsBy('veteran').filter(carriedOut)) {
    const vet = a.actor;
    byId.set(vet.id, { ...get(vet.id), charges: Math.max(0, get(vet.id).charges - 1) });
    const visitors = new Set<PlayerId>(
      acts.filter((x) => x.target.id === vet.id && x.actor.id !== vet.id && carriedOut(x)).map((x) => x.actor.id),
    );
    if (killLands && killer && killTarget === vet.id) visitors.add(killer.id);
    for (const v of visitors) addAttack(v, vet.id, 'veteran');
  }
  // Bodyguard: the attack meant for the guarded player lands on the Bodyguard instead.
  const intercepted: { guard: PlayerId; attackers: PlayerId[] }[] = [];
  for (const g of guards) {
    const hit = attackMap.get(g.target.id);
    if (!hit || !get(g.actor.id).alive) continue;
    attackMap.delete(g.target.id);
    for (let i = 0; i < hit.attackers.length; i += 1) {
      addAttack(g.actor.id, hit.attackers[i] as PlayerId, hit.causes[Math.min(i, hit.causes.length - 1)] as DeathCause, i < hit.piercing);
    }
    intercepted.push({ guard: g.actor.id, attackers: hit.attackers });
  }
  // House rule (off by default): the Bodyguard also kills the attacker.
  if (limits.bodyguard.killsAttacker) {
    for (const i of intercepted) for (const at of i.attackers) addAttack(at, i.guard, 'bodyguard');
  }

  // Arsonist (spec, Third Party table): douse a player, or ignite everyone doused. Fire ignores protection
  // and the Bodyguard, and is not a visit; a blocked Arsonist does neither.
  const newlyDoused: PlayerId[] = [];
  let doused = (state.doused ?? []).filter((id) => get(id).alive);
  const ignited: PlayerId[] = [];
  for (const a of actsBy('arsonist').filter(carriedOut)) {
    if (!doused.includes(a.target.id) && !newlyDoused.includes(a.target.id)) newlyDoused.push(a.target.id);
  }
  for (const p of state.players) {
    if (p.role !== 'arsonist' || !p.alive || !state.choices.executeByActor?.[p.id] || blocked.has(p.id)) continue;
    for (const id of doused) {
      if (ignited.includes(id) || id === p.id) continue;
      ignited.push(id);
      addAttack(id, p.id, 'arsonist', true);
    }
  }

  const attacks: Attack[] = [];
  const deaths: PlayerId[] = [];
  const wounded: PlayerId[] = [];
  for (const p of state.players) {
    const entry = attackMap.get(p.id);
    if (!entry) continue;
    const target = get(p.id);
    let outcome: Attack['outcome'];
    // A Doctor's shield stops every attack except the Strongman's ("Role clashes": Protected player is attacked).
    const effective = protectedIds.has(p.id) ? entry.piercing : entry.attackers.length;
    if (effective === 0) {
      outcome = 'protected';
    } else if (target.role === 'tough-guy' && !(state.doomed ?? []).includes(p.id) && target.extraLives === 0) {
      // Spec, "Table rulings": the Tough Guy dies a day after being attacked.
      outcome = 'wounded';
      wounded.push(p.id);
    } else if (target.extraLives >= effective) {
      // "Godfather or Bulletproof is attacked": loses a life; dies when none are left.
      outcome = 'life-lost';
      byId.set(p.id, { ...target, extraLives: target.extraLives - effective });
    } else {
      if (target.extraLives > 0) byId.set(p.id, { ...target, extraLives: 0 });
      outcome = 'died';
      deaths.push(p.id);
    }
    attacks.push({ target: p.id, attackers: entry.attackers, causes: entry.causes, outcome });
  }

  // Vigilante loses the rest of the shots after killing a non-Mafia player (Town table, Vigilante).
  const vigilantesDisarmed: PlayerId[] = [];
  if (limits.vigilante.loseShotsAfterNonMafiaKill) {
    for (const a of actsBy('vigilante').filter((x) => x.actor.role === 'vigilante' && carriedOut(x))) {
      if (deaths.includes(a.target.id) && teamOfPlayer(a.target) !== 'mafia') {
        const v = get(a.actor.id);
        byId.set(v.id, { ...v, charges: 0 });
        vigilantesDisarmed.push(v.id);
      }
    }
  }

  // 6. Aftermath: deaths are applied by the caller (applyDeaths) so the reveal rule is shared with the day.

  doused = [...doused.filter((id) => !deaths.includes(id) && !ignited.includes(id)), ...newlyDoused.filter((id) => !deaths.includes(id))];
  nextDoused = doused;

  // Spent single-use powers: only carried-out picks count (a blocked use is not spent).
  for (const a of acts) {
    const mode = state.choices.modeByActor?.[a.actor.id];
    if (!mode || !MODAL_ROLES[a.actor.role] || !carriedOut(a)) continue;
    const cur = get(a.actor.id);
    byId.set(cur.id, { ...cur, used: [...(cur.used ?? []), mode] });
  }

  // Step 6, aftermath: the Amnesiac takes a dead player's role and side, once (spec, Third Party table).
  const remembered: { player: PlayerId; from: PlayerId; as: BuiltRoleId }[] = [];
  for (const a of amnesiacActs) {
    if (blocked.has(a.actor.id)) continue;
    const as = a.target.role;
    const fresh = initialPlayer({ id: a.actor.id, name: a.actor.name }, as, limits, state.startingPlayers);
    byId.set(a.actor.id, { ...fresh, alive: true });
    remembered.push({ player: a.actor.id, from: a.target.id, as });
  }

  // Step 6, aftermath: the Retributionist revives a dead Town player, once (spec, Town table).
  const revived: PlayerId[] = [];
  for (const a of reviveActs) {
    if (blocked.has(a.actor.id) || revived.includes(a.target.id) || get(a.actor.id).charges <= 0) continue;
    const corpse = get(a.target.id);
    byId.set(corpse.id, { ...corpse, alive: true });
    const ret = get(a.actor.id);
    byId.set(ret.id, { ...ret, charges: ret.charges - 1 });
    revived.push(corpse.id);
  }

  // Step 6, aftermath: the Cult Leader recruits one player a night. A leader who died tonight recruits nobody
  // ("Role clashes": Cult Leader dies: no new recruits).
  const recruited: PlayerId[] = [];
  let nextCult: readonly PlayerId[] = state.cult ?? [];
  for (const a of actsBy('cult-leader').filter(carriedOut)) {
    if (deaths.includes(a.actor.id) || deaths.includes(a.target.id) || nextCult.includes(a.target.id)) continue;
    nextCult = [...nextCult, a.target.id];
    recruited.push(a.target.id);
  }

  // Step 6, aftermath: Janitor hides a body, Forger rewrites a will (1 time each; a blocked use is not spent).
  const cleaned: PlayerId[] = [];
  const forged: PlayerId[] = [];
  let nextWills: Readonly<Record<string, string>> = state.forgedWills ?? {};
  for (const a of actsBy('janitor').filter(carriedOut)) {
    cleaned.push(a.target.id);
    const j = get(a.actor.id);
    byId.set(j.id, { ...j, charges: Math.max(0, j.charges - 1) });
  }
  for (const a of actsBy('forger').filter(carriedOut)) {
    const text = state.choices.textByActor?.[a.actor.id];
    if (text === undefined) continue;
    forged.push(a.target.id);
    nextWills = { ...nextWills, [a.target.id]: text };
    const f = get(a.actor.id);
    byId.set(f.id, { ...f, charges: Math.max(0, f.charges - 1) });
  }

  // Step 6, aftermath: the Announcer's note, with no name on it.
  const announced = state.players
    .filter((p) => p.alive && p.role === 'announcer' && !blocked.has(p.id))
    .map((p) => state.choices.textByActor?.[p.id])
    .filter((t): t is string => t !== undefined);

  // Step 6, aftermath: Silencers and the Old Hag mark tomorrow's talk and vote.
  // A blocked one marks nobody; the dead need no mark. Sent away outranks silenced.
  const marks: MarkEntry[] = [];
  const rank = { 'sent-away': 3, silenced: 2, 'vote-banned': 1 } as const;
  for (const role of ['town-silencer', 'silencer', 'old-hag'] as const) {
    for (const a of actsBy(role)) {
      const actor = get(a.actor.id);
      const landed = carriedOut(a) && !deaths.includes(a.target.id);
      if (role === 'old-hag' || role === 'town-silencer') byId.set(actor.id, { ...actor, lastTarget: carriedOut(a) ? a.target.id : null });
      if (!landed) continue;
      const speaks = role === 'town-silencer' ? limits.townSilencer.speakButNotVote : role === 'silencer' ? limits.silencer.speakButNotVote : false;
      const mark = role === 'old-hag' ? 'sent-away' : speaks ? 'vote-banned' : 'silenced';
      const existing = marks.find((m) => m.player === a.target.id);
      if (!existing) marks.push({ player: a.target.id, mark });
      else if (rank[mark] > rank[existing.mark]) marks.splice(marks.indexOf(existing), 1, { player: a.target.id, mark });
    }
  }
  // An Old Hag or Town Silencer who sat out tonight forgets last night's pick.
  for (const role of ['old-hag', 'town-silencer'] as const) {
    for (const h of state.players.filter((x) => x.role === role && x.alive && !actsBy(role).some((a) => a.actor.id === x.id))) {
      byId.set(h.id, { ...get(h.id), lastTarget: null });
    }
  }

  // 7. Inform.
  const results: NightResult[] = [
    ...jailed.map((player) => ({ kind: 'jailed' as const, player })),
    ...recruited.map((player) => ({ kind: 'recruited' as const, player })),
  ];
  for (const a of acts) {
    if (!carriedOut(a)) continue;
    if (roleOf(a) === 'detective') {
      results.push({ kind: 'detective', player: a.actor.id, target: a.target.id, reads: detectiveReading(a.target, framed.has(a.target.id)) });
    }
    if (a.actor.role === 'lookout') {
      const visitors = state.players
        .filter((p) => p.id !== a.actor.id && p.id !== a.target.id)
        .filter((p) => {
          const act = acts.find((x) => x.actor.id === p.id);
          const visitedByAction = act !== undefined && act.target.id === a.target.id && carriedOut(act);
          const visitedByKill = killLands && killer?.id === p.id && killTarget === a.target.id;
          return visitedByAction || visitedByKill;
        })
        .map((p) => p.id);
      results.push({ kind: 'lookout', player: a.actor.id, target: a.target.id, visitors });
    }
    if (roleOf(a) === 'consigliere') {
      results.push({ kind: 'consigliere', player: a.actor.id, target: a.target.id, role: a.target.role });
    }
    if (a.actor.role === 'tracker') {
      // The target's visit: their carried-out action, or the Mafia kill if they carry it out. Self-visits do not count.
      const visited: PlayerId[] = [];
      const own = acts.find((x) => x.actor.id === a.target.id);
      if (own && carriedOut(own) && own.target.id !== a.target.id) visited.push(own.target.id);
      if (killLands && killer?.id === a.target.id && killTarget && !visited.includes(killTarget)) visited.push(killTarget);
      results.push({ kind: 'tracker', player: a.actor.id, target: a.target.id, visited });
    }
  }

  const record: NightRecord = {
    night,
    choices: state.choices,
    killer: killLands && killer ? killer.id : null,
    redirects,
    jailed,
    doused: newlyDoused,
    ignited,
    marks,
    caught,
    blackout: state.choices.blackout ?? null,
    wounded,
    chats: chatLog(state),
    recruited,
    cleaned,
    forged,
    revived,
    announced,
    remembered,
    blocked: state.players.filter((p) => blocked.has(p.id)).map((p) => p.id),
    framed: [...framed],
    protected: [...protectedIds],
    attacks,
    deaths,
    vigilantesDisarmed,
    results,
  };
  // An Amnesiac who became a Guardian Angel or Executioner gets an assigned player.
  const players = assignGoals(state.players.map((p) => get(p.id)), undefined, remembered.map((r) => r.player));
  return { record, players, doomed: [...(state.doomed ?? []), ...wounded], doused: nextDoused, cult: nextCult, wills: nextWills, cleaned: [...(state.cleaned ?? []), ...cleaned] };
}

/**
 * Spec, Town table, Detective: learns Town or Anti-Town; Third Party reads
 * Anti-Town; the Godfather reads Town. A framed player looks guilty if not
 * Mafia, and innocent if Mafia (Mafia table, Framer).
 */
export function detectiveReading(target: PlayerState, framed: boolean): Reading {
  if (framed) return teamOfPlayer(target) === 'mafia' ? 'town' : 'anti-town';
  if (target.custom) return customReading(target.custom.team);
  return ROLES[target.role].detectiveReads;
}

/** Resolves the night, applies deaths, checks for a win and moves to the morning. */
/**
 * Spec, "Host screens": free-text powers appear as a task for the host to rule
 * on before the morning bulletin. These are the ones still waiting.
 */
export function freeTextTasks(state: MafiaState): { player: PlayerId; power: string; target: PlayerId | null }[] {
  if (state.phase.kind !== 'night') return [];
  return state.players
    .filter((p) => p.alive && p.custom?.freeText !== undefined && state.choices.byActor[p.id] !== undefined && state.choices.rulings?.[p.id] === undefined)
    .map((p) => ({ player: p.id, power: p.custom?.freeText ?? '', target: state.choices.byActor[p.id] ?? null }));
}

/** The host's ruling on one free-text power. */
export function ruleFreeText(state: MafiaState, player: PlayerId, ruling: string): MafiaState {
  requireNight(state);
  const p = requireAlive(state, player);
  if (p.custom?.freeText === undefined) throw new Error('That card has no free-text power');
  if (state.choices.byActor[player] === undefined) throw new Error('That player has not used their power');
  if (ruling.trim() === '') throw new Error('Write what happens');
  return { ...state, choices: { ...state.choices, rulings: { ...(state.choices.rulings ?? {}), [player]: ruling.trim() } } };
}

export function finishNight(state: MafiaState, ctx: EngineContext): MafiaState {
  if (freeTextTasks(state).length > 0) throw new Error('Rule on the free-text powers first');
  const { record, players, doused, doomed, cult, wills, cleaned } = resolveNight(state, ctx);
  const withLives: MafiaState = { ...state, players, doused, doomed, ...(state.cult ? { cult } : {}), forgedWills: wills, cleaned };
  const dead = applyDeaths(withLives, record.deaths, 'night');
  const rulings: GameEvent[] = Object.entries(state.choices.rulings ?? {}).map(([player, ruling]) => ({
    kind: 'free-text-ruling',
    visibility: 'host',
    night: record.night,
    player: player as PlayerId,
    target: state.choices.byActor[player] ?? null,
    ruling,
  }));
  const caughtEvent: GameEvent[] = record.caught ? [{ kind: 'little-girl-caught', visibility: 'host', player: record.caught }] : [];
  const hostEvents: GameEvent[] = record.attacks
    .filter((a) => a.outcome === 'died')
    .map((a) => ({ kind: 'cause-of-death', visibility: 'host', player: a.target, causes: a.causes }));
  const news: GameEvent[] = record.deaths.length === 0 ? [{ kind: 'nobody-died', visibility: 'public', night: record.night }] : [];
  const day = state.dayCount + 1;
  const revivedEvents: GameEvent[] = record.revived.map((player) => ({ kind: 'revived', visibility: 'public', player }));
  const notes: GameEvent[] = record.announced.map((text) => ({ kind: 'announcement', visibility: 'public', night: record.night, text }));
  const remembered: GameEvent[] = record.remembered.map((r) => ({ kind: 'amnesiac-remembered', visibility: 'public', player: r.player, as: r.as, from: r.from }));
  const next0: MafiaState = {
    ...withLives,
    ...dead,
    events: [...dead.events, ...hostEvents, ...rulings, ...caughtEvent, ...revivedEvents, ...remembered, ...notes, ...news, { kind: 'phase', visibility: 'public', phase: 'day', number: day }],
    nights: [...state.nights, record],
    dayMarks: Object.fromEntries(record.marks.filter((m) => !record.deaths.includes(m.player)).map((m) => [m.player, m.mark])),
    choices: { byActor: {} },
    chats: {},
    dayCount: day,
    phase: { kind: 'day', day, step: { kind: 'discussion' } },
  };
  const newlyDead = state.players.filter((p) => p.alive && next0.players.find((x) => x.id === p.id)?.alive === false).map((p) => p.id);
  const next = convertExecutioners(next0, newlyDead);
  return settleWin(next);
}

export interface ScriptStep {
  readonly step: NightStep;
  /** A role, or 'mafia' for the team kill. */
  readonly role: BuiltRoleId | 'mafia';
  readonly players: readonly PlayerId[];
  /**
   * False when nobody holding it is alive, or the Mafia may not kill tonight.
   * The script still calls it, with a fake pause ("Table rulings": Dead roles).
   */
  readonly active: boolean;
}

const SCRIPT_ROLES: Readonly<Record<NightStep, readonly (BuiltRoleId | 'mafia')[]>> = {
  redirect: ['witch', 'transporter', 'mafia-driver'],
  block: ['jailor', 'escort', 'chatterbox'],
  disguise: ['framer'],
  protect: ['doctor', 'guardian-angel', 'bodyguard'],
  kill: ['veteran', 'mafia', 'strongman', 'serial-killer', 'vigilante', 'arsonist', 'jack-of-all-trades', 'jack-of-all-scums', 'witch-potions'],
  aftermath: ['town-silencer', 'silencer', 'old-hag', 'janitor', 'forger', 'cult-leader', 'retributionist', 'announcer', 'amnesiac'],
  inform: ['detective', 'consigliere', 'tracker', 'lookout'],
};

/** The host's wake order for tonight, from the dealt deck (spec, "Host screens": Night). */
export function nightScript(state: MafiaState): ScriptStep[] {
  const out: ScriptStep[] = [];
  for (const step of NIGHT_ORDER) {
    for (const role of SCRIPT_ROLES[step]) {
      const holders =
        role === 'mafia'
          ? state.players.filter((p) => countsAsMafia(p) || p.role === 'lone-wolf')
          : state.players.filter((p) => p.role === role);
      if (holders.length === 0) continue;
      const anyAlive = holders.some((p) => p.alive);
      const active = role === 'mafia' ? holders.some((p) => p.alive && countsAsMafia(p)) && mafiaMayKill(state) : anyAlive;
      out.push({ step, role, players: holders.map((p) => p.id), active });
    }
  }
  return out;
}
