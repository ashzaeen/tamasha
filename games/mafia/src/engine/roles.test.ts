import { describe, expect, it } from 'vitest';
import {
  DEFAULT_LIMITS,
  LATER_ROLE_IDS,
  STAGE2_BUILT_ROLE_IDS,
  isBuiltRole,
  NIGHT_ORDER,
  ROLE_CATALOG,
  ROLES,
  STAGE1_ROLE_IDS,
  TEAM_NAMES,
  isRoleId,
  isStage1Role,
} from './roles';

describe('Roles (spec, "Roles")', () => {
  it('Build order: stage 1 has exactly the 13 core roles', () => {
    expect([...STAGE1_ROLE_IDS].sort()).toEqual(
      [
        'vanilla-townie', 'doctor', 'detective', 'vigilante', 'godfather', 'goon', 'jester',
        'chatterbox', 'framer', 'lookout', 'proxy', 'bulletproof', 'mayor',
      ].sort(),
    );
    for (const id of STAGE1_ROLE_IDS) expect(ROLES[id].stage).toBe(1);
  });

  it('Names: every role in the three spec tables is in the catalog (24 Town plus Prince and Tough Guy, 13 Mafia, 10 Third Party)', () => {
    const all = Object.values(ROLE_CATALOG);
    expect(all).toHaveLength(STAGE1_ROLE_IDS.length + STAGE2_BUILT_ROLE_IDS.length + LATER_ROLE_IDS.length);
    expect(all.filter((r) => r.team === 'town')).toHaveLength(26);
    expect(all.filter((r) => r.team === 'mafia')).toHaveLength(13);
    expect(all.filter((r) => r.team === 'third-party')).toHaveLength(10);
    for (const r of all) {
      expect(r.name.bn.length).toBeGreaterThan(0);
      expect(r.name.en.length).toBeGreaterThan(0);
    }
  });

  it('Names: stage 1 roles carry the Bangla and English names from the spec', () => {
    const expected: Record<string, [string, string]> = {
      'vanilla-townie': ['Vanilla Townie', 'পাবলিক'],
      doctor: ['Doctor', 'ডাক্তার'],
      vigilante: ['Vigilante', 'হিরো'],
      detective: ['Detective', 'গোয়েন্দা'],
      lookout: ['Lookout', 'নাইট গার্ড'],
      bulletproof: ['Bulletproof', 'কৈ মাছ'],
      mayor: ['Mayor', 'চেয়ারম্যান'],
      proxy: ['Proxy', 'বলির পাঁঠা'],
      godfather: ['Godfather', 'বড় ভাই'],
      goon: ['Goon', 'চ্যালা'],
      chatterbox: ['Chatterbox', 'গল্পবাজ'],
      framer: ['Framer', 'এডিটর'],
      jester: ['Jester', 'নাটকবাজ'],
    };
    for (const [roleId, [en, bn]] of Object.entries(expected)) {
      expect(isStage1Role(roleId)).toBe(true);
      if (isStage1Role(roleId)) expect(ROLES[roleId].name).toEqual({ en, bn });
    }
  });

  it('Names: team names in both languages', () => {
    expect(TEAM_NAMES.town).toEqual({ en: 'Town', bn: 'পাড়া' });
    expect(TEAM_NAMES.mafia).toEqual({ en: 'Mafia', bn: 'মাফিয়া' });
    expect(TEAM_NAMES['third-party']).toEqual({ en: 'Third Party', bn: 'বহিরাগত' });
  });

  it('Town, Mafia and Third Party tables: stage 1 teams', () => {
    const teams = Object.fromEntries(STAGE1_ROLE_IDS.map((r) => [r, ROLES[r].team]));
    expect(teams).toEqual({
      'vanilla-townie': 'town', doctor: 'town', detective: 'town', vigilante: 'town', lookout: 'town',
      proxy: 'town', bulletproof: 'town', mayor: 'town',
      godfather: 'mafia', goon: 'mafia', chatterbox: 'mafia', framer: 'mafia',
      jester: 'third-party',
    });
  });

  it('Detective: Town reads Town, Mafia reads Anti-Town, Third Party reads Anti-Town, Godfather reads Town', () => {
    for (const r of STAGE1_ROLE_IDS) {
      const def = ROLES[r];
      const expected = def.team === 'town' || r === 'godfather' ? 'town' : 'anti-town';
      expect(def.detectiveReads, r).toBe(expected);
    }
  });

  it('Night resolution order: each night role resolves in its spec step', () => {
    expect(NIGHT_ORDER).toEqual(['redirect', 'block', 'disguise', 'protect', 'kill', 'aftermath', 'inform']);
    expect(ROLES.chatterbox.nightStep).toBe('block');
    expect(ROLES.framer.nightStep).toBe('disguise');
    expect(ROLES.doctor.nightStep).toBe('protect');
    expect(ROLES.vigilante.nightStep).toBe('kill');
    expect(ROLES.detective.nightStep).toBe('inform');
    expect(ROLES.lookout.nightStep).toBe('inform');
    const nightRoles = STAGE1_ROLE_IDS.filter((r) => ROLES[r].timing === 'night');
    expect(nightRoles.sort()).toEqual(['chatterbox', 'detective', 'doctor', 'framer', 'lookout', 'vigilante']);
  });

  it('Default limits from the role tables', () => {
    expect(DEFAULT_LIMITS).toEqual({
      doctor: { selfSaves: 1, noSameTargetTwice: true },
      vigilante: { shots: 2, loseShotsAfterNonMafiaKill: true },
      bulletproof: { lives: 1 },
      godfather: { extraLives: 1, minPlayersForExtraLives: 10 },
      proxy: { uses: 1 },
      mayor: { votes: 2 },
      bodyguard: { killsAttacker: false },
      veteran: { alerts: 3 },
      strongman: { uses: 1 },
      jailor: { executions: 1 },
      townSilencer: { noSameTargetTwice: true, speakButNotVote: false },
      silencer: { speakButNotVote: false },
      oldHag: { noSameTargetTwice: true },
      guardianAngel: { protections: 2 },
      hammerer: { votes: 2 },
      janitor: { uses: 1 },
      forger: { uses: 1 },
      retributionist: { uses: 1, fromNight: 3 },
      prince: { uses: 1 },
    });
  });

  it('isRoleId knows every catalog role and nothing else', () => {
    expect(isRoleId('serial-killer')).toBe(true);
    expect(isRoleId('toString')).toBe(false);
    expect(isRoleId('wizard')).toBe(false);
    expect(isStage1Role('escort')).toBe(false);
    expect(isBuiltRole('escort')).toBe(true);
    expect(isBuiltRole('cupid')).toBe(true);
    expect(isBuiltRole('wizard')).toBe(false);
  });
});
