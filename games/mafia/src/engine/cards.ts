import type { LocalizedText } from '@tamasha/core';
import { isBuiltRole, ROLES, WILL_MAX, type BuiltRoleId, type Team } from './roles';

/**
 * Custom cards, rules side (spec, "Custom cards"). Fields: name, description,
 * team and power. The power is one ready-made power from the role list, or
 * free text that only a human host can rule on. Art, photos, sharing by QR
 * and importing are screens' and Core's work; this file only says what a
 * card means in a game. Custom cards stay on the device (DECISIONS #2 covers
 * uploads), and the Family friendly switch does not filter them.
 */
export type CustomPower =
  /** Plays exactly like this built-in role, with the host's limits for it. */
  | { readonly kind: 'ready'; readonly role: BuiltRoleId }
  /** Written in words; labelled "Host only" and ruled on by the host each night. */
  | { readonly kind: 'free-text'; readonly text: string };

export interface CustomCard {
  /** `custom:` plus a unique suffix, so it can sit in a deck beside built-in roles. */
  readonly id: `custom:${string}`;
  readonly name: LocalizedText;
  readonly description: LocalizedText;
  readonly team: Team;
  readonly power: CustomPower;
}

export const CUSTOM_DESCRIPTION_MAX = 280;

export type CardProblem =
  | 'bad-id'
  | 'no-name'
  | 'description-too-long'
  | 'bad-team'
  | 'unknown-power-role'
  | 'free-text-empty'
  | 'free-text-too-long';

/** What the card means once dealt: kept on the player's seat. */
export interface CustomSeat {
  readonly id: string;
  readonly name: LocalizedText;
  readonly description: LocalizedText;
  readonly team: Team;
  /** Set for a free-text card: the host rules on it each night. */
  readonly freeText?: string;
}

export function isCustomId(id: string): id is `custom:${string}` {
  return id.startsWith('custom:') && id.length > 'custom:'.length;
}

/** Spec, "Custom cards": checks a card before it is saved or imported. Names may be in one language only. */
export function validateCustomCard(card: CustomCard): CardProblem[] {
  const out: CardProblem[] = [];
  if (!isCustomId(card.id)) out.push('bad-id');
  if (card.name.bn.trim() === '' && card.name.en.trim() === '') out.push('no-name');
  if (card.description.bn.length > CUSTOM_DESCRIPTION_MAX || card.description.en.length > CUSTOM_DESCRIPTION_MAX) out.push('description-too-long');
  if (!['town', 'mafia', 'third-party'].includes(card.team)) out.push('bad-team');
  if (card.power.kind === 'ready') {
    if (!isBuiltRole(card.power.role)) out.push('unknown-power-role');
  } else {
    const t = card.power.text.trim();
    if (t === '') out.push('free-text-empty');
    if (t.length > WILL_MAX) out.push('free-text-too-long');
  }
  return out;
}

/** A free-text card is labelled "Host only" (spec, "Custom cards"). */
export function isHostOnly(card: CustomCard): boolean {
  return card.power.kind === 'free-text';
}

export type NarratorMode = 'host' | 'app';

/** Spec, "Custom cards": a free-text card is blocked from app-narrator decks. Returns the offending card ids. */
export function hostOnlyCards(cards: readonly CustomCard[], deck: Readonly<Record<string, number | undefined>>, mode: NarratorMode): string[] {
  if (mode === 'host') return [];
  return cards.filter((c) => isHostOnly(c) && (deck[c.id] ?? 0) > 0).map((c) => c.id);
}

/** The built-in role a custom card plays as: its ready power, or a Vanilla Townie body for free text. */
export function baseRole(card: CustomCard): BuiltRoleId {
  return card.power.kind === 'ready' ? card.power.role : 'vanilla-townie';
}

export function seatFor(card: CustomCard): CustomSeat {
  return {
    id: card.id,
    name: card.name,
    description: card.description,
    team: card.team,
    ...(card.power.kind === 'free-text' ? { freeText: card.power.text } : {}),
  };
}

/** What a Detective reads for a custom card: its team decides (the Godfather-style exceptions need a built-in card). */
export function customReading(team: Team): 'town' | 'anti-town' {
  return team === 'town' ? 'town' : 'anti-town';
}

/** The role list's own team for a ready power, so a card can say "like the Doctor, but Mafia". */
export function powerTeam(role: BuiltRoleId): Team {
  return ROLES[role].team;
}
