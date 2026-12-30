import type { PlayerId } from '@tamasha/core';
import { mafiaAgreement, type BuiltRoleId, type MafiaState, type PowerMode } from '../engine';

/**
 * Everyone's phones, the host's night (spec "Host screens": Night, "watch them arrive live"): what each
 * player chose tonight, for the host's eyes only (the host phone holds the full game; DECISIONS #1).
 * One line per power used, in seat order, then the Mafia's team pick.
 */
export type NightLogLine =
  | {
      readonly kind: 'power';
      readonly actor: PlayerId;
      readonly role: BuiltRoleId;
      readonly target: PlayerId | null;
      readonly second?: PlayerId;
      readonly mode?: PowerMode;
      readonly execute?: boolean;
    }
  | { readonly kind: 'mafia'; readonly target: PlayerId | null | undefined; readonly agreed: boolean };

export function tonightLog(state: MafiaState): readonly NightLogLine[] {
  if (state.phase.kind !== 'night') return [];
  const ch = state.choices;
  const lines: NightLogLine[] = [];
  for (const p of state.players) {
    if (!(p.id in ch.byActor)) continue;
    const second = ch.secondByActor?.[p.id];
    const mode = ch.modeByActor?.[p.id];
    lines.push({
      kind: 'power',
      actor: p.id,
      role: p.role,
      target: ch.byActor[p.id] ?? null,
      ...(second ? { second } : {}),
      ...(mode ? { mode } : {}),
      ...(ch.executeByActor?.[p.id] ? { execute: true } : {}),
    });
  }
  const team = mafiaAgreement(state);
  if (team.members.length > 0) lines.push({ kind: 'mafia', target: ch.mafiaKill, agreed: team.agreed });
  return lines;
}
