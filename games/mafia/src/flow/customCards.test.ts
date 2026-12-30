import { describe, expect, it } from 'vitest';
import { BUILT_ROLE_IDS, hostOnlyCards, isHostOnly, validateCustomCard } from '../engine';
import { deleteCard, draftProblems, EMPTY_BOX, EMPTY_DRAFT, parseBox, readyPowers, saveCard, toCard, toDraft, type CardDraft } from './customCards';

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
