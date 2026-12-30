import type { PlayerId, RoomInfo } from '@tamasha/core';
import { mafiaAgreement, mafiaEngine, type MafiaAction, type MafiaSettings, type MafiaState } from '../engine';
import { meta } from '../meta';

/**
 * Everyone's phones with a human host (spec "Dealing on everyone's phones"; DECISIONS #1).
 * The host phone opens a room, players scan in, the host starts once everyone is in.
 * The host sits in the room as a seat the engine leaves out of the deal (MafiaSettings.hostId).
 */

/** Joined players who will get a card: everyone in the room except the host's own seat. */
export function seatsIn(info: Pick<RoomInfo, 'players'>, hostId: PlayerId | null): RoomInfo['players'] {
  return info.players.filter((p) => p.id !== hostId);
}

export type LobbyIssue = 'too-few' | 'too-many';

export interface LobbyCheck {
  readonly count: number;
  /** How many more players are needed before the host may start. */
  readonly missing: number;
  readonly issue: LobbyIssue | null;
}

/**
 * Spec "Saving and reconnecting"; "Everyone's phones": Disconnects. During play the host sees who has
 * dropped off and who asks to come back by name; a rejoin always waits for the host (Networker's rule).
 */
export function roomAlerts(info: Pick<RoomInfo, 'players' | 'pending'>, hostId: PlayerId | null): { away: readonly string[]; requests: RoomInfo['pending'] } {
  return { away: seatsIn(info, hostId).filter((p) => !p.connected).map((p) => p.name), requests: info.pending };
}

/** Same table size as one phone: 5-20 players (meta). */
export function lobbyCheck(count: number): LobbyCheck {
  const missing = Math.max(0, meta.players.min - count);
  const issue: LobbyIssue | null = missing > 0 ? 'too-few' : count > meta.players.max ? 'too-many' : null;
  return { count, missing, issue };
}

/** Settings for room.start: the chosen setup plus the host's seat, so the host gets no card. */
export function phoneSettings(base: MafiaSettings, hostId: PlayerId, appNarrates = false): MafiaSettings {
  // With the app narrating, the creator plays like everyone else: their seat is dealt a card (spec "Modes").
  if (appNarrates) {
    const { hostId: _none, ...rest } = base;
    return { ...rest, narrator: 'app' };
  }
  return { ...base, hostId, narrator: 'host' };
}

/** The seat the deal leaves out: the human host's own seat, or nobody when the app narrates and the creator plays. */
export function seatLeftOut(hostId: PlayerId | null, appNarrates: boolean): PlayerId | null {
  return appNarrates ? null : hostId;
}

/**
 * What the host phone shows once the game runs (spec "Host screens": Night, "watch them arrive live";
 * "Everyone's phones": results resolve automatically, the host can force a slow night on).
 */
export type HostStage =
  | { readonly kind: 'deal' }
  | { readonly kind: 'night'; readonly night: number; readonly waiting: readonly PlayerId[]; readonly mafiaAgreed: boolean }
  | { readonly kind: 'day' }
  | { readonly kind: 'over' };

export function hostStage(state: MafiaState): HostStage {
  switch (state.phase.kind) {
    case 'deal':
      return { kind: 'deal' };
    case 'night': {
      const view = mafiaEngine.view(state, { kind: 'host' });
      const pending = view.kind === 'host' ? view.pending : [];
      // Spec "Night": the Mafia must agree, so members still disagreeing are still choosing.
      const team = mafiaAgreement(state);
      const waiting = team.agreed ? pending : state.players.map((p) => p.id).filter((id) => pending.includes(id) || team.members.includes(id));
      return { kind: 'night', night: state.phase.night, waiting, mafiaAgreed: team.agreed };
    }
    case 'day':
      return { kind: 'day' };
    case 'over':
      return { kind: 'over' };
  }
}

export interface ReadyGate {
  readonly ready: readonly PlayerId[];
  readonly waiting: readonly PlayerId[];
  /** Everyone has seen their card: the first phase starts on its own. */
  readonly all: boolean;
}

/** Spec "Dealing on everyone's phones" 4: the first phase starts when every player has tapped Ready, or the host skips the wait. */
export function readyGate(state: MafiaState): ReadyGate {
  const ready = state.phase.kind === 'deal' ? (state.ready ?? []) : [];
  const waiting = state.players.filter((p) => !ready.includes(p.id)).map((p) => p.id);
  return { ready, waiting, all: state.phase.kind === 'deal' && waiting.length === 0 };
}

/** Ends the night: resolves at once when every choice is in, otherwise forces it (one Mafia pick at random). */
export function endNightAction(waiting: readonly PlayerId[]): MafiaAction {
  return waiting.length === 0 ? { type: 'resolve-night' } : { type: 'force-end-night' };
}
