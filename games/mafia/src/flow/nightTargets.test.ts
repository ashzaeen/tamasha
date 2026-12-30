import { playerId } from '@tamasha/core';
import { describe, expect, it } from 'vitest';
import { BUILT_ROLE_IDS, DEFAULT_SETTINGS, MODAL_ROLES, newGame, nightTask, ROLES, type BuiltRoleId, type PowerMode } from '../engine';
import { act } from './game';
import { callShape, legalTargets, nightCalls } from './night';

/** Night 1 with this role, one Goon, and a dead Townie (p7) for the roles that pick the dead. */
function nightWith(role: BuiltRoleId) {
  const R: BuiltRoleId[] = [role === 'godfather' ? 'godfather' : 'goon', role, 'vanilla-townie', 'vanilla-townie', 'vanilla-townie', 'vanilla-townie', 'vanilla-townie'];
  const deck: Record<string, number> = {};
  for (const r of R) deck[r] = (deck[r] ?? 0) + 1;
  const s = newGame({ ...DEFAULT_SETTINGS, setup: { kind: 'custom', roles: deck as never } }, R.map((_, i) => ({ id: playerId(`p${i + 1}`), name: `P${i + 1}` })), deck as never, R);
  const night = act(act(s, { type: 'start' }, 1, 0), { type: 'host-eliminate', player: playerId('p7') }, 1, 0);
  // The Retributionist acts from night 3 (Town table, default limits).
  return role === 'retributionist' ? { ...night, nightCount: 3 } : night;
}

describe('one phone: every night role gets something to pick (spec "Night"; role tables)', () => {
  for (const role of BUILT_ROLE_IDS.filter((r) => ROLES[r].timing === 'night' && r !== 'goon')) {
    it(role, () => {
      const s = nightWith(role);
      const call = nightCalls(s).find((c) => c.kind === 'act' && c.role === role)!;
      expect(call).toBeDefined();
      if (callShape(call) === 'note') return; // the Announcer writes a note instead
      const modes = Object.keys(MODAL_ROLES[role] ?? {}) as PowerMode[];
      const options = modes.length ? modes.flatMap((mode) => legalTargets(s, call, { mode })) : legalTargets(s, call);
      expect(options.length).toBeGreaterThan(0);
    });
  }

  it('the Amnesiac and the Retributionist pick from the dead, and only the dead', () => {
    for (const role of ['amnesiac', 'retributionist'] as const) {
      const s = nightWith(role);
      const call = nightCalls(s).find((c) => c.kind === 'act' && c.role === role)!;
      expect(legalTargets(s, call)).toEqual([playerId('p7')]);
    }
  });
});

describe("everyone's phones: every night role's own phone has something to pick (spec \"Player screens\": Night)", () => {
  for (const role of BUILT_ROLE_IDS.filter((r) => ROLES[r].timing === 'night' && r !== 'goon')) {
    it(role, () => {
      const s = nightWith(role);
      const holder = s.players.find((p) => p.role === role)!;
      const task = nightTask(s, holder.id)!;
      expect(task.kind).toBe('act');
      if (task.text === 'note') return;
      expect(task.targets.length).toBeGreaterThan(0);
    });
  }
});
