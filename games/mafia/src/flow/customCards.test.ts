import { describe, expect, it } from 'vitest';
import { BUILT_ROLE_IDS, hostOnlyCards, isHostOnly, validateCustomCard } from '../engine';
import { addableCards, cardFromFile, cardsInDeck, cardToFile, deleteCard, draftProblems, meterDeck, EMPTY_BOX, EMPTY_DRAFT, parseBox, readyPowers, saveCard, toCard, toDraft, type CardDraft } from './customCards';

const doctorish: CardDraft = { name: '  Para Kobiraj ', description: 'Saves one player a night.', team: 'town', power: { kind: 'ready', role: 'doctor' } };
const freeText: CardDraft = { name: 'Rickshawala', description: 'Knows every lane.', team: 'town', power: { kind: 'free-text', text: 'Pick a player; the host tells you if they went out tonight.' } };

describe('Custom cards (spec "Custom cards": name, description, team and power)', () => {
  it('a draft becomes a card the engine accepts, in the writer\'s own words for both languages', () => {
    const card = toCard(doctorish, 'a1');
    expect(card).toEqual({ id: 'custom:a1', name: { bn: 'Para Kobiraj', en: 'Para Kobiraj' }, description: { bn: 'Saves one player a night.', en: 'Saves one player a night.' }, team: 'town', power: { kind: 'ready', role: 'doctor' } });
    expect(validateCustomCard(card)).toEqual([]);
    expect(toDraft(card)).toEqual({ ...doctorish, name: 'Para Kobiraj' });
  });

  it('needs a name and a free-text power that says something', () => {
    expect(draftProblems(EMPTY_DRAFT)).toContain('no-name');
    expect(draftProblems({ ...freeText, power: { kind: 'free-text', text: '  ' } })).toContain('free-text-empty');
    expect(draftProblems(doctorish)).toEqual([]);
  });

  it('a free-text card is "Host only" and blocked from app-narrator decks', () => {
    const card = toCard(freeText, 'b2');
    expect(isHostOnly(card)).toBe(true);
    expect(hostOnlyCards([card], { [card.id]: 1 }, 'app')).toEqual([card.id]);
    expect(hostOnlyCards([card], { [card.id]: 1 }, 'host')).toEqual([]);
  });

  it('any role the engine can deal can lend its power, grouped by team', () => {
    const all = Object.values(readyPowers()).flat();
    expect(all.sort()).toEqual([...BUILT_ROLE_IDS].sort());
    expect(readyPowers().town).toContain('doctor');
    expect(readyPowers().mafia).toContain('goon');
  });

  it('my cards: save, edit in place, delete, and survive a broken save', () => {
    let box = saveCard(EMPTY_BOX, toCard(doctorish, 'a1'));
    box = saveCard(box, toCard(freeText, 'b2'));
    box = saveCard(box, toCard({ ...doctorish, name: 'Kobiraj' }, 'a1'));
    expect(box.cards.map((c) => c.name.en)).toEqual(['Kobiraj', 'Rickshawala']);
    expect(parseBox(JSON.stringify(box))).toEqual(box);
    expect(deleteCard(box, 'custom:a1').cards).toHaveLength(1);
    expect(parseBox('nope')).toEqual(EMPTY_BOX);
    const broken = JSON.stringify({ cards: [toCard(doctorish, 'ok'), { id: 'custom:x', name: { bn: '', en: '' }, description: { bn: '', en: '' }, team: 'town', power: { kind: 'ready', role: 'doctor' } }, 7] });
    expect(parseBox(broken).cards.map((c) => c.id)).toEqual(['custom:ok']);
  });
});

describe('custom cards in a deck (spec "Custom cards"; "Default setups": the host can swap any role)', () => {
  const kobiraj = toCard(doctorish, 'k');
  const rickshaw = toCard(freeText, 'r');
  const box = { cards: [kobiraj, rickshaw] };
  const deck = { goon: 1, detective: 1, 'vanilla-townie': 2, [kobiraj.id]: 1 } as Record<string, number>;

  it('lists the card by its own name under its own team, and counts it for the checks', async () => {
    const { deckByTeam, setupProblems } = await import('./game');
    const town = deckByTeam(deck as never, box.cards).find((g) => g.team === 'town')!;
    expect(town.lines.map((l) => l.name.en)).toContain('Para Kobiraj');
    expect(setupProblems(deck as never, 5, box.cards)).toEqual([]);
    // Without the card, the engine cannot deal it.
    expect(setupProblems(deck as never, 5, []).length).toBeGreaterThan(0);
  });

  it('only my cards not in the deck can be added; only cards in the deck travel with the settings', () => {
    expect(addableCards(deck, box).map((c) => c.id)).toEqual([rickshaw.id]);
    expect(cardsInDeck(deck, box.cards)).toEqual([kobiraj]);
  });

  it('the balance meter reads a card as its power when the teams match, else as a plain member', () => {
    expect(meterDeck(deck, box.cards)).toEqual({ goon: 1, detective: 1, 'vanilla-townie': 2, doctor: 1 });
    const mafiaDoc = toCard({ ...doctorish, team: 'mafia' }, 'm');
    expect(meterDeck({ [mafiaDoc.id]: 1 }, [mafiaDoc])).toEqual({ goon: 1 });
  });

  it('the dealt seat sees the card\'s own face, playing as its ready power (hidden information: only their own)', async () => {
    const { seatCard, startGame } = await import('./game');
    const { DEFAULT_SETTINGS } = await import('../engine');
    const { playerId } = await import('@tamasha/core');
    const players = Array.from({ length: 5 }, (_, i) => ({ id: playerId(`p${i + 1}`), name: `P${i + 1}` }));
    const state = startGame({ ...DEFAULT_SETTINGS, setup: { kind: 'custom', roles: deck as never }, customCards: cardsInDeck(deck, box.cards) }, players, 3, 0);
    const faces = players.map((_, i) => seatCard(state, i)!);
    const mine = faces.filter((f) => f.custom);
    expect(mine).toHaveLength(1);
    expect(mine[0]).toMatchObject({ roleId: 'doctor', role: { en: 'Para Kobiraj' }, teamId: 'town', custom: { id: kobiraj.id } });
    expect(faces.filter((f) => !f.custom).every((f) => f.role.en !== 'Para Kobiraj')).toBe(true);
  });
});

describe('sharing a card (spec "Custom cards": by file; an imported card is previewed before it is saved)', () => {
  it('round-trips a card through a file, with a fresh id on the other phone', () => {
    const card = toCard(doctorish, 'mine');
    const file = cardToFile(card);
    expect(file).not.toContain('custom:mine');
    expect(cardFromFile(file, 'theirs')).toEqual({ ok: true, card: { ...card, id: 'custom:theirs' } });
  });

  it('refuses text that is not a card, a newer file, or a broken card', () => {
    expect(cardFromFile('hello', 'x')).toEqual({ ok: false, reason: 'not-json' });
    expect(cardFromFile('{"kind":"tamasha-mafia-setup"}', 'x')).toEqual({ ok: false, reason: 'not-a-card' });
    const file = JSON.parse(cardToFile(toCard(doctorish, 'a')));
    expect(cardFromFile(JSON.stringify({ ...file, version: 99 }), 'x')).toEqual({ ok: false, reason: 'newer-version' });
    expect(cardFromFile(JSON.stringify({ ...file, card: { ...file.card, team: 'aliens' } }), 'x')).toEqual({ ok: false, reason: 'bad-card' });
    expect(cardFromFile(JSON.stringify({ ...file, card: { ...file.card, power: { kind: 'ready', role: 'wizard' } } }), 'x')).toEqual({ ok: false, reason: 'bad-card' });
  });
});
