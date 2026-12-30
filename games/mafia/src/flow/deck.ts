import { BUILT_ROLE_IDS, ROLE_CATALOG, type BuiltRoleId, type RoleCounts, type RoleId, type Team } from '../engine';

/**
 * Editing a deck on the Roles step (spec "Default setups": the host can swap any
 * role in either preset; the app warns about a lopsided deck but lets the host
 * keep it). Pure; the engine's validateSetup still decides what can be dealt.
 */
export function setRoleCount(roles: RoleCounts, role: RoleId, count: number): RoleCounts {
  const out: Partial<Record<RoleId, number>> = { ...roles };
  const n = Math.max(0, Math.floor(count));
  if (n === 0) delete out[role];
  else out[role] = n;
  return out;
}

export function bump(roles: RoleCounts, role: RoleId, by: number): RoleCounts {
  // Masons come as a pair (spec, Town table: one pair; the pair counts as two players).
  const step = role === 'mason' ? 2 * by : by;
  return setRoleCount(roles, role, (roles[role] ?? 0) + step);
}

/** Roles the engine can deal today that are not in the deck yet, by team, for "add a role". */
export function addableRoles(roles: RoleCounts): Record<Team, BuiltRoleId[]> {
  const out: Record<Team, BuiltRoleId[]> = { town: [], mafia: [], 'third-party': [] };
  for (const id of BUILT_ROLE_IDS) if (!roles[id]) out[ROLE_CATALOG[id].team].push(id);
  return out;
}
