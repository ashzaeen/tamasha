import { describe, expect, it } from 'vitest';
import { EMPTY_DRAFT, type SetupDraft } from './setup';
import { pruneSelfies, selfieKey, selfiesByPlayer } from './selfies';

const draft = (names: string[]): SetupDraft => ({ ...EMPTY_DRAFT, deckLanguage: 'en', names });

describe('selfies on one phone (spec, "Selfies"; DECISIONS #35)', () => {
  it('follow the name, ignoring case and spaces', () => {
    expect(selfieKey('  Anika ')).toBe(selfieKey('anika'));
  });

  it('go to the player with that name, by the id the game gives them', () => {
    const d = draft(['Anika', '', 'Bashir', 'Chitra']);
    expect(selfiesByPlayer(d, { bashir: 'file:///photos/b.jpg' })).toEqual({ p2: 'file:///photos/b.jpg' });
  });

  it('marks a selfie for deletion once its name leaves the table', () => {
    const d = draft(['Anika', 'Bashir', 'Chitra']);
    const { keep, drop } = pruneSelfies(d, { anika: 'a.jpg', dipu: 'd.jpg' });
    expect(keep).toEqual({ anika: 'a.jpg' });
    expect(drop).toEqual(['d.jpg']);
  });

  it('never rides in the setup draft, so saved setups and groups cannot keep one', () => {
    expect(Object.keys(EMPTY_DRAFT)).not.toContain('selfies');
  });
});
