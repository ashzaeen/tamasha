import type { LocalizedText } from '@tamasha/core';
import type { MafiaSettings } from './settings';
import { ROLE_CATALOG, isRoleId } from './roles';
import type { RoleCounts } from './setups';

/**
 * Balance meter (spec, "Beginners"): whether a setup favours Town or Mafia.
 * A rough guide, tuned in playtests: a Mafia member is worth three Town
 * members, and a killer on their own (Serial Killer, Arsonist) hurts both
 * sides a little. Tilt runs from -1 (Town) to +1 (Mafia).
 */
export interface Balance {
  readonly tilt: number;
  readonly leans: 'town' | 'even' | 'mafia';
}

export const MAFIA_WEIGHT = 3;
const EVEN_BAND = 0.25;

export function balanceMeter(deck: RoleCounts): Balance {
  let town = 0;
  let mafia = 0;
  for (const [id, n] of Object.entries(deck)) {
    if (!n || !isRoleId(id)) continue;
    const team = ROLE_CATALOG[id].team;
    if (team === 'town') town += n;
    if (team === 'mafia') mafia += n * MAFIA_WEIGHT;
  }
  const total = town + mafia;
  const tilt = total === 0 ? 0 : (mafia - town) / total;
  return { tilt, leans: tilt > EVEN_BAND ? 'mafia' : tilt < -EVEN_BAND ? 'town' : 'even' };
}

export interface SetupWarning {
  readonly code: 'janitor-hidden-cards' | 'forger-without-wills';
  readonly text: LocalizedText;
}

/**
 * Warnings for the host before dealing (spec, "Table rulings": Janitor warns
 * the host if dead cards are hidden; the Forger needs wills).
 */
export function setupWarnings(settings: MafiaSettings, deck: RoleCounts): SetupWarning[] {
  const out: SetupWarning[] = [];
  if ((deck.janitor ?? 0) > 0 && !settings.houseRules.revealDeadCard) {
    out.push({
      code: 'janitor-hidden-cards',
      text: { bn: 'মরা কার্ড দেখানো বন্ধ, তাই ক্লিনারের পাওয়ার কিছুই করবে না।', en: 'Dead cards are already hidden, so the Janitor would do nothing.' },
    });
  }
  if ((deck.forger ?? 0) > 0 && !settings.houseRules.wills) {
    out.push({
      code: 'forger-without-wills',
      text: { bn: 'উইল বন্ধ, তাই নকলবাজের পাওয়ার কিছুই করবে না।', en: 'Wills are off, so the Forger would do nothing.' },
    });
  }
  return out;
}
