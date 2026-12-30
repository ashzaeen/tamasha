import { createRng, type EngineContext, type LocalizedText, type Player, type PlayerId } from '@tamasha/core';
import {
  deckSize,
  isCustomId,
  isRoleId,
  type CustomCard,
  type CustomSeat,
  mafiaEngine,
  presetFor,
  ROLE_CATALOG,
  TEAM_NAMES,
  validateSetup,
  type MafiaAction,
  type MafiaPlayerView,
  type MafiaSettings,
  type MafiaState,
  type PresetId,
  type RoleCounts,
  type RoleId,
  type SetupProblem,
  type Team,
} from '../engine';

/**
 * The screens' bridge to the engine. Screens never read MafiaState directly
 * for a player: a seat's card comes from engine.view for that one player.
 */

/** A context with a fresh seeded rng. The seed comes from the screen (the clock), never from inside the engine. */
export function contextFor(seed: number, now: number): EngineContext {
  return { rng: createRng(seed), now };
}

export function startGame(settings: MafiaSettings, players: readonly Player[], seed: number, now: number): MafiaState {
  return mafiaEngine.setup(settings, players, contextFor(seed, now));
}

export function act(state: MafiaState, action: MafiaAction, seed: number, now: number): MafiaState {
  return mafiaEngine.reduce(state, action, contextFor(seed, now));
}

export interface SeatCard {
  readonly roleId: RoleId;
  readonly role: LocalizedText;
  readonly team: LocalizedText;
  readonly teamId: Team;
  /** A custom card's own face (spec "Custom cards"); its power plays as `roleId`. */
  readonly custom: CustomSeat | null;
  /**
   * People this card knows from the start, by name, from the seat's own view:
   * Cupid's lovers, Mason partners, a Guardian Angel's or Executioner's player,
   * Mafia teammates when the house rule allows. Empty lists for most cards.
   */
  readonly knows: {
    readonly teammates: readonly string[];
    readonly lovers: readonly string[];
    readonly partners: readonly string[];
    readonly assigned: string | null;
  };
}

/** What seat `index` sees when they hold their card: their own view and nothing else. */
export function seatCard(state: MafiaState, index: number): SeatCard | null {
  const seat = state.players[index];
  if (!seat) return null;
  const view = mafiaEngine.view(state, { kind: 'player', playerId: seat.id }) as MafiaPlayerView;
  const card = ROLE_CATALOG[view.me.role];
  const custom = view.me.card ?? null;
  const teamId = custom?.team ?? card.team;
  return { roleId: view.me.role, role: custom?.name ?? card.name, team: TEAM_NAMES[teamId], teamId, custom, knows: knowsFrom(view) };
}

/** Who a player's card knows, by name, from their own view (used by the deal and by their own phone). */
export function knowsFrom(view: MafiaPlayerView): SeatCard['knows'] {
  const name = (id: PlayerId) => view.players.find((p) => p.id === id)?.name ?? '';
  return {
    teammates: view.me.teammates.map(name),
    lovers: view.me.lovers.map(name),
    partners: view.me.partners.map(name),
    assigned: view.me.assigned ? name(view.me.assigned) : null,
  };
}

export interface DeckLine {
  /** A built role, or a custom card's `custom:` id (bump and remove work the same way). */
  readonly role: RoleId;
  readonly name: LocalizedText;
  readonly count: number;
}

export interface DeckByTeam {
  readonly team: Team;
  readonly name: LocalizedText;
  readonly lines: readonly DeckLine[];
}

const TEAM_ORDER: readonly Team[] = ['mafia', 'third-party', 'town'];

/** A deck grouped by team for the Roles step (Mafia first, like the spec's preset tables). */
export function deckByTeam(roles: RoleCounts, cards: readonly CustomCard[] = []): DeckByTeam[] {
  const info = (id: string): { team: Team; name: LocalizedText } | null => {
    if (isCustomId(id)) {
      const card = cards.find((c) => c.id === id);
      return card ? { team: card.team, name: card.name } : null;
    }
    return isRoleId(id) ? { team: ROLE_CATALOG[id].team, name: ROLE_CATALOG[id].name } : null;
  };
  return TEAM_ORDER.map((team) => ({
    team,
    name: TEAM_NAMES[team],
    lines: Object.entries(roles)
      .filter(([id, n]) => (n ?? 0) > 0 && info(id)?.team === team)
      .map(([id, n]) => ({ role: id as RoleId, name: info(id)!.name, count: n ?? 0 })),
  })).filter((g) => g.lines.length > 0);
}

/** The preset deck for this table, or null outside 5-20. */
export function presetDeck(preset: PresetId, playerCount: number): RoleCounts | null {
  try {
    return presetFor(preset, playerCount);
  } catch {
    return null;
  }
}

export function setupProblems(roles: RoleCounts, playerCount: number, cards: readonly CustomCard[] = []): readonly SetupProblem[] {
  return validateSetup(roles, playerCount, cards).problems;
}

/** Spec, "Default setups": the app warns about a lopsided deck but lets the host keep it. */
export function isLopsided(roles: RoleCounts, cards: readonly CustomCard[] = []): boolean {
  const n = deckSize(roles);
  if (n === 0) return false;
  let mafia = 0;
  for (const [id, c] of Object.entries(roles)) {
    const team = isCustomId(id) ? cards.find((x) => x.id === id)?.team : isRoleId(id) ? ROLE_CATALOG[id].team : undefined;
    if (team === 'mafia') mafia += c ?? 0;
  }
  // Party runs about 1 Mafia in 3-5; below 1 in 7 or at half or more, one side is likely to steamroll.
  return mafia * 2 >= n || mafia * 7 < n;
}

/** A seat's card as people see it: a custom card's own name and team, else the built role's (spec "Custom cards"). */
export function cardLabel(seat: { readonly role: RoleId; readonly custom?: CustomSeat | null }): { readonly name: LocalizedText; readonly team: Team } {
  if (seat.custom) return { name: seat.custom.name, team: seat.custom.team };
  return { name: ROLE_CATALOG[seat.role].name, team: ROLE_CATALOG[seat.role].team };
}
