import {
  BUILT_ROLE_IDS,
  CUSTOM_DESCRIPTION_MAX,
  ROLES,
  validateCustomCard,
  WILL_MAX,
  type BuiltRoleId,
  type CardProblem,
  type CustomCard,
  type Team,
} from '../engine';

/**
 * Custom cards (spec "Custom cards"): the host's own cards, kept on this phone. Fields: name,
 * description, team and power; the power is a ready-made one from the role list (with its limits)
 * or free text, which is "Host only" and blocked from app-narrator decks.
 *
 * Players write a card in their own words, in whichever language they like, so the editor takes one
 * text per field and the card carries it for both languages.
 */
export const CARD_NAME_MAX = 30;
export const FREE_TEXT_MAX = WILL_MAX;
export { CUSTOM_DESCRIPTION_MAX };

export interface CardDraft {
  readonly name: string;
  readonly description: string;
  readonly team: Team;
  readonly power: { readonly kind: 'ready'; readonly role: BuiltRoleId } | { readonly kind: 'free-text'; readonly text: string };
}

export const EMPTY_DRAFT: CardDraft = { name: '', description: '', team: 'town', power: { kind: 'ready', role: 'vanilla-townie' } };

/** My cards: the host's saved cards, newest last. */
export interface CardBox {
  readonly cards: readonly CustomCard[];
}

export const EMPTY_BOX: CardBox = { cards: [] };

const one = (text: string) => ({ bn: text, en: text });

export function toCard(draft: CardDraft, id: string): CustomCard {
  const name = draft.name.trim().slice(0, CARD_NAME_MAX);
  const description = draft.description.trim().slice(0, CUSTOM_DESCRIPTION_MAX);
  const power = draft.power.kind === 'ready' ? draft.power : { kind: 'free-text' as const, text: draft.power.text.trim() };
  return { id: `custom:${id}`, name: one(name), description: one(description), team: draft.team, power };
}

export function toDraft(card: CustomCard): CardDraft {
  const pick = (t: { bn: string; en: string }) => t.en || t.bn;
  return { name: pick(card.name), description: pick(card.description), team: card.team, power: card.power };
}

/** What stops this card from saving (the engine's checks). */
export function draftProblems(draft: CardDraft): CardProblem[] {
  return validateCustomCard(toCard(draft, 'draft'));
}

/** Powers a card may borrow: every role the engine can deal, grouped by that role's own team. */
export function readyPowers(): Record<Team, BuiltRoleId[]> {
  const out: Record<Team, BuiltRoleId[]> = { town: [], mafia: [], 'third-party': [] };
  for (const id of BUILT_ROLE_IDS) out[ROLES[id].team].push(id);
  return out;
}

/** Adds a card, or replaces the one with the same id. */
export function saveCard(box: CardBox, card: CustomCard): CardBox {
  const i = box.cards.findIndex((c) => c.id === card.id);
  if (i < 0) return { cards: [...box.cards, card] };
  return { cards: box.cards.map((c, j) => (j === i ? card : c)) };
}

export function deleteCard(box: CardBox, id: string): CardBox {
  return { cards: box.cards.filter((c) => c.id !== id) };
}

/** Reads the saved box; drops any card the engine would refuse, so a broken save never breaks a deal. */
export function parseBox(raw: string | null | undefined): CardBox {
  if (!raw) return EMPTY_BOX;
  try {
    const v: unknown = JSON.parse(raw);
    if (typeof v !== 'object' || v === null || !Array.isArray((v as { cards?: unknown }).cards)) return EMPTY_BOX;
    const cards = ((v as { cards: unknown[] }).cards as CustomCard[]).filter(
      (c) => typeof c === 'object' && c !== null && typeof c.id === 'string' && typeof c.name === 'object' && typeof c.description === 'object' && typeof c.power === 'object' && c.power !== null && validateCustomCard(c).length === 0,
    );
    return { cards };
  } catch {
    return EMPTY_BOX;
  }
}

/** My cards not in the deck yet, for "add a card" on the Roles step. */
export function addableCards(deck: Readonly<Record<string, number | undefined>>, box: CardBox): readonly CustomCard[] {
  return box.cards.filter((c) => !deck[c.id]);
}

/** The cards a deck uses, for MafiaSettings.customCards (only those, so nothing else leaves the setup). */
export function cardsInDeck(deck: Readonly<Record<string, number | undefined>>, cards: readonly CustomCard[]): readonly CustomCard[] {
  return cards.filter((c) => (deck[c.id] ?? 0) > 0);
}

/**
 * The deck as the balance meter can score it: a custom card counts as its ready power when that
 * role is on the card's own team, else as a plain member of its team (Vanilla Townie or Goon).
 */
export function meterDeck(deck: Readonly<Record<string, number | undefined>>, cards: readonly CustomCard[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [id, n] of Object.entries(deck)) {
    if (!n) continue;
    const card = cards.find((c) => c.id === id);
    let as: string = id;
    if (card) {
      const base = card.power.kind === 'ready' ? card.power.role : null;
      if (base && ROLES[base].team === card.team) as = base;
      else if (card.team === 'town') as = 'vanilla-townie';
      else if (card.team === 'mafia') as = 'goon';
      else continue;
    }
    out[as] = (out[as] ?? 0) + n;
  }
  return out;
}

const CARD_FILE_KIND = 'tamasha-mafia-card';
const CARD_FILE_VERSION = 1;

/** Spec "Custom cards": sharing is by file. The file holds the card only, never who made it. */
export function cardToFile(card: CustomCard): string {
  const { id: _id, ...body } = card;
  return JSON.stringify({ kind: CARD_FILE_KIND, version: CARD_FILE_VERSION, card: body }, null, 2);
}

export type CardImport =
  | { readonly ok: true; readonly card: CustomCard }
  | { readonly ok: false; readonly reason: 'not-json' | 'not-a-card' | 'newer-version' | 'bad-card' };

/**
 * Reads a shared card for the import preview (spec "Custom cards": an imported card is previewed
 * before it is saved). It gets a fresh id on this phone, so it never replaces one of my cards.
 */
export function cardFromFile(text: string, newId: string): CardImport {
  let v: unknown;
  try {
    v = JSON.parse(text);
  } catch {
    return { ok: false, reason: 'not-json' };
  }
  if (typeof v !== 'object' || v === null || (v as { kind?: unknown }).kind !== CARD_FILE_KIND) return { ok: false, reason: 'not-a-card' };
  const f = v as { version?: unknown; card?: unknown };
  if (typeof f.version !== 'number' || f.version > CARD_FILE_VERSION) return { ok: false, reason: 'newer-version' };
  const c = f.card as Partial<CustomCard> | undefined;
  const text2 = (t: unknown) => (typeof t === 'object' && t !== null && typeof (t as { bn?: unknown }).bn === 'string' && typeof (t as { en?: unknown }).en === 'string' ? (t as { bn: string; en: string }) : null);
  if (!c || typeof c !== 'object' || !text2(c.name) || !text2(c.description) || typeof c.power !== 'object' || c.power === null) return { ok: false, reason: 'bad-card' };
  const card = { id: `custom:${newId}`, name: text2(c.name)!, description: text2(c.description)!, team: c.team, power: c.power } as CustomCard;
  return validateCustomCard(card).length === 0 ? { ok: true, card } : { ok: false, reason: 'bad-card' };
}
