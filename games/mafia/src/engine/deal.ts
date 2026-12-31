import { baseRole, hostOnlyCards, seatFor, isCustomId } from './cards';
import { hasUniqueNames, type EngineContext, type Player, type PlayerId } from '@tamasha/core';
import { isBuiltRole, ROLES, type BuiltRoleId, type RoleLimits } from './roles';
import { assertValidHouseRules, type MafiaSettings } from './settings';
import { expandDeck, presetFor, validateSetup, type RoleCounts } from './setups';
import type { CustomCard } from './cards';
import type { MafiaState, PlayerState } from './types';

/** The deck the settings ask for at this player count. */
export function resolveDeck(settings: MafiaSettings, playerCount: number): RoleCounts {
  return settings.setup.kind === 'preset' ? presetFor(settings.setup.preset, playerCount) : settings.setup.roles;
}

/** Starting lives and uses for one card (spec, role tables, "Default limits"). */
export function initialPlayer(player: Player, role: BuiltRoleId, limits: RoleLimits, playerCount: number): PlayerState {
  let extraLives = 0;
  let charges = 0;
  if (role === 'bulletproof') extraLives = limits.bulletproof.lives;
  if (role === 'godfather' && playerCount >= limits.godfather.minPlayersForExtraLives) extraLives = limits.godfather.extraLives;
  if (role === 'doctor') charges = limits.doctor.selfSaves;
  if (role === 'vigilante') charges = limits.vigilante.shots;
  if (role === 'proxy') charges = limits.proxy.uses;
  if (role === 'veteran') charges = limits.veteran.alerts;
  if (role === 'strongman') charges = limits.strongman.uses;
  if (role === 'jailor') charges = limits.jailor.executions;
  if (role === 'janitor') charges = limits.janitor.uses;
  if (role === 'forger') charges = limits.forger.uses;
  if (role === 'retributionist') charges = limits.retributionist.uses;
  if (role === 'prince') charges = limits.prince.uses;
  if (role === 'guardian-angel') charges = limits.guardianAngel.protections;
  return { id: player.id, name: player.name, ...(player.avatar ? { avatar: player.avatar } : {}), role, alive: true, extraLives, charges, lastTarget: null };
}

/**
 * Gives each Guardian Angel and Executioner an assigned player (spec, Third
 * Party table). A Guardian Angel guards any other player; an Executioner hates a
 * Town player. With an rng the pick is random, otherwise the next valid seat.
 */
export function assignGoals(players: readonly PlayerState[], ctx?: EngineContext, only?: readonly PlayerId[]): PlayerState[] {
  return players.map((p) => {
    if (only && !only.includes(p.id)) return p;
    if (p.role !== 'guardian-angel' && p.role !== 'executioner') return p;
    const options = players.filter((x) => x.id !== p.id && (p.role === 'guardian-angel' || ROLES[x.role].team === 'town'));
    if (options.length === 0) return p;
    const at = players.findIndex((x) => x.id === p.id);
    const next = options.find((x) => players.findIndex((y) => y.id === x.id) > at) ?? options[0];
    const pick = ctx ? options[ctx.rng.int(options.length)] : next;
    return { ...p, assigned: (pick as PlayerState).id };
  });
}

/**
 * Spec, Town table, Cupid: the app picks two Town lovers at random, not
 * counting Cupid. Spec, Cult Leader: the cult starts with its leaders.
 */
export function startingExtras(players: readonly PlayerState[], ctx?: EngineContext): Pick<MafiaState, 'lovers' | 'cult'> {
  const extras: { lovers?: readonly [PlayerId, PlayerId]; cult?: readonly PlayerId[] } = {};
  if (players.some((p) => p.role === 'cupid')) {
    const pool = players.filter((p) => ROLES[p.role].team === 'town' && p.role !== 'cupid');
    if (pool.length >= 2) {
      const order = ctx ? ctx.rng.shuffle([...pool]) : pool;
      extras.lovers = [(order[0] as PlayerState).id, (order[1] as PlayerState).id];
    }
  }
  const leaders = players.filter((p) => p.role === 'cult-leader').map((p) => p.id);
  if (leaders.length > 0) extras.cult = leaders;
  return extras;
}

function withCard(p: PlayerState, card: CustomCard | undefined): PlayerState {
  return card ? { ...p, custom: seatFor(card) } : p;
}

/** Shuffles the deck with ctx.rng and gives one card to each player in seat order. */
export function dealRoles(deck: RoleCounts, count: number, ctx: EngineContext, customCards: readonly CustomCard[] = []): BuiltRoleId[] {
  return dealCards(deck, count, ctx, customCards).map((c) => c.role);
}

/** One dealt card: the built-in role it plays as, and the custom card id when it is one (spec, "Custom cards"). */
export interface DealtCard {
  readonly role: BuiltRoleId;
  readonly card?: CustomCard;
}

export function dealCards(deck: RoleCounts, count: number, ctx: EngineContext, customCards: readonly CustomCard[] = []): DealtCard[] {
  const cards = ctx.rng.shuffle(expandDeck(deck) as string[]);
  if (cards.length !== count) throw new Error(`Deck has ${cards.length} cards for ${count} players`);
  return cards.map((c) => {
    if (isCustomId(c)) {
      const card = customCards.find((x) => x.id === c);
      if (!card) throw new Error(`Unknown custom card ${c}`);
      return { role: baseRole(card), card };
    }
    if (!isBuiltRole(c)) throw new Error(`Role ${c} is not built yet`);
    return { role: c };
  });
}

/** A fresh game in the deal phase with the given cards (seat order). */
export function newGame(settings: MafiaSettings, players: readonly Player[], deck: RoleCounts, roles: readonly BuiltRoleId[], ctx?: EngineContext, cards: readonly (CustomCard | undefined)[] = []): MafiaState {
  const dealt = assignGoals(
    players.map((p, i) => withCard(initialPlayer(p, roles[i] as BuiltRoleId, settings.limits, players.length), cards[i])),
    ctx,
  );
  return {
    ...startingExtras(dealt, ctx),
    settings,
    deck,
    startingPlayers: players.length,
    players: dealt,
    phase: { kind: 'deal' },
    nightCount: 0,
    dayCount: 0,
    choices: { byActor: {} },
    nights: [],
    days: [],
    revealed: {},
    jesterWins: [],
    outcome: null,
    events: [],
    history: [],
  };
}

/**
 * Spec, "Setup and dealing": names must be unique, the setup must fit the
 * player count and include Mafia and Town. Throws with every failed rule.
 */
export function setupGame(settings: MafiaSettings, players: readonly Player[], ctx: EngineContext): MafiaState {
  if (!hasUniqueNames(players)) throw new Error('Player names must be unique');
  if (new Set(players.map((p) => p.id)).size !== players.length) throw new Error('Player ids must be unique');
  assertValidHouseRules(settings.houseRules);
  const check = validateSetup(
    settings.setup.kind === 'custom' ? settings.setup.roles : safePreset(settings, players.length),
    players.length,
    settings.customCards,
  );
  if (!check.ok) throw new Error(`Invalid setup: ${check.problems.map((p) => p.code).join(', ')}`);
  const deck = resolveDeck(settings, players.length);
  // Spec, "Custom cards": a free-text card is blocked from app-narrator decks.
  const blocked = hostOnlyCards(settings.customCards ?? [], deck as Record<string, number | undefined>, settings.narrator ?? 'host');
  if (blocked.length > 0) throw new Error(`Invalid setup: free-text-needs-host (${blocked.join(', ')})`);
  const dealt = dealCards(deck, players.length, ctx, settings.customCards);
  return newGame(settings, players, deck, dealt.map((c) => c.role), ctx, dealt.map((c) => c.card));
}

function safePreset(settings: MafiaSettings, count: number): RoleCounts {
  try {
    return resolveDeck(settings, count);
  } catch {
    return {};
  }
}

/** Spec, "Dealing on one phone" step 4: reshuffle everything. */
export function redeal(state: MafiaState, ctx: EngineContext): MafiaState {
  if (state.phase.kind !== 'deal') throw new Error('Redeal is only possible while dealing');
  const dealt = dealCards(state.deck, state.players.length, ctx, state.settings.customCards);
  const players = assignGoals(
    state.players.map((p, i) => {
      const { custom: _custom, ...bare } = p;
      return withCard(initialPlayer(bare, (dealt[i] as DealtCard).role, state.settings.limits, state.startingPlayers), (dealt[i] as DealtCard).card);
    }),
    ctx,
  );
  // New cards: everyone looks again, so nobody is ready any more.
  const { lovers: _l, cult: _c, ready: _r, ...rest } = state;
  return { ...rest, ...startingExtras(players, ctx), players };
}

/** A phone tapped Ready after seeing its card (spec, "Dealing on everyone's phones" 4). Tapping twice changes nothing. */
export function phoneReady(state: MafiaState, from: PlayerId): MafiaState {
  if (state.phase.kind !== 'deal') throw new Error('Ready is only possible while dealing');
  if (!state.players.some((p) => p.id === from)) throw new Error('Not a player in this game');
  const ready = state.ready ?? [];
  if (ready.includes(from)) return state;
  return { ...state, ready: [...ready, from] };
}
