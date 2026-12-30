import { DEFAULT_HOUSE_RULES, type HouseRules, type PresetId, type RoleCounts } from '../engine';
import { DEFAULT_MODE, type ModeChoice } from './mode';
import { emptyDraft, type PlayersDraft } from './players';

/**
 * Spec, "Setup and dealing": the last game's choices are remembered. Names stay
 * on this device (AGENTS.md privacy). The PIN is not remembered: each game sets its own.
 */
export interface LastSetup {
  readonly draft: PlayersDraft;
  readonly preset: PresetId;
  readonly customDeck: RoleCounts | null;
  readonly rules: HouseRules;
  /** Phones and narrator (Setup step 1). Older saves without it get the default. */
  readonly mode: ModeChoice;
}

export const DEFAULT_SETUP: LastSetup = { draft: emptyDraft, preset: 'party', customDeck: null, rules: DEFAULT_HOUSE_RULES, mode: DEFAULT_MODE };

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/** Reads a remembered setup; anything missing or broken falls back to the defaults. New house rules get their default. */
export function parseLastSetup(raw: string | null | undefined): LastSetup {
  if (!raw) return DEFAULT_SETUP;
  let v: unknown;
  try {
    v = JSON.parse(raw);
  } catch {
    return DEFAULT_SETUP;
  }
  if (!isObj(v)) return DEFAULT_SETUP;
  const d = v.draft;
  const draft: PlayersDraft =
    isObj(d) &&
    Array.isArray(d.names) &&
    d.names.every((n) => typeof n === 'string') &&
    typeof d.numbered === 'boolean' &&
    typeof d.count === 'number'
      ? { names: d.names as string[], numbered: d.numbered, count: d.count }
      : emptyDraft;
  const preset: PresetId = v.preset === 'balanced' ? 'balanced' : 'party';
  const customDeck = isObj(v.customDeck) && Object.values(v.customDeck).every((n) => typeof n === 'number') ? (v.customDeck as RoleCounts) : null;
  const rules = { ...DEFAULT_HOUSE_RULES, ...(isObj(v.rules) ? (v.rules as Partial<HouseRules>) : {}) };
  const m = v.mode;
  const mode: ModeChoice =
    isObj(m) && (m.phones === 'one-phone' || m.phones === 'own-phones') && (m.narrator === 'host' || m.narrator === 'app')
      ? { phones: m.phones, narrator: m.narrator }
      : DEFAULT_MODE;
  return { draft, preset, customDeck, rules, mode };
}
