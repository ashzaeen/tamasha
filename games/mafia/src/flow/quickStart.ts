import { deckSize, type RoleCounts } from '../engine';
import { presetDeck, setupProblems } from './game';
import type { LastSetup } from './lastSetup';
import { appBlockedRoles } from './narrator';
import { PIN_LENGTH } from './pin';
import { issues, playerCount } from './players';

/**
 * Spec "Done when": a 10-player group can deal and start within two minutes.
 * Two trims make that hold: the last game's setup is remembered, and a ready
 * remembered setup can skip straight from Mode to House rules and the PIN
 * ("Same table again"), so the deal starts after a handful of taps.
 */

/** The deck a remembered setup would deal: the swapped deck if it still fits, else the preset. */
export function rememberedDeck(last: LastSetup): RoleCounts | null {
  const n = playerCount(last.draft);
  if (last.customDeck && deckSize(last.customDeck) === n) return last.customDeck;
  return presetDeck(last.preset, n);
}

/** Can the remembered setup be dealt as it stands, with no Players or Roles step? */
export function canDealSameSetup(last: LastSetup): boolean {
  if (issues(last.draft).length > 0) return false;
  const deck = rememberedDeck(last);
  if (deck === null || setupProblems(deck, playerCount(last.draft)).length > 0) return false;
  // With the app narrating, a card it cannot run sends the host back to the Roles step.
  return last.mode.narrator !== 'app' || appBlockedRoles(deck).length === 0;
}

/**
 * A rough time model for setup and the deal on one phone, in seconds. Not a
 * stopwatch: it keeps the tap count honest, so a change that adds taps to the
 * deal shows up in a test.
 */
export const TIMING = {
  /** One key press, including reading the screen. */
  tap: 1.5,
  /** Typing one name. */
  typeName: 5,
  /** Handing the phone to the next player. */
  pass: 3,
  /** Holding the card long enough to read it. */
  hold: 3,
} as const;

export type SetupPath = 'same-table' | 'numbered' | 'typed-names';

/** Seconds from opening Mafia to the first night call, for `players` people on one phone. */
export function dealSeconds(players: number, path: SetupPath): number {
  const t = TIMING;
  let setup = 0;
  if (path === 'same-table') {
    setup += t.tap; // Same table again (from the Mode step)
  } else {
    setup += t.tap; // Mode: Next
    setup += path === 'typed-names' ? players * (t.typeName + t.tap) : t.tap * 2; // names, or the numbered switch and the count
    setup += t.tap; // Players: Next
    setup += t.tap; // Roles: Next (preset already sized to the table)
  }
  setup += PIN_LENGTH * t.tap + t.tap; // House rules: PIN and Deal
  const deal = players * (t.pass + t.hold + t.tap); // pass, hold to see, Done
  const handOff = t.pass + t.tap + PIN_LENGTH * t.tap; // to the host, Host takes over, PIN
  return setup + deal + handOff;
}
