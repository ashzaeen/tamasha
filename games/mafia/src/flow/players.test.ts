import { describe, expect, it } from 'vitest';
import { addName, emptyDraft, isDuplicate, issues, playerCount, removeName, renameAt, setCount, setNumbered, toPlayers } from './players';

const withNames = (...names: string[]) => names.reduce(addName, emptyDraft);

describe('Players step (spec: Setup and dealing, step 2)', () => {
  it('adds trimmed names and ignores blanks', () => {
    const d = withNames('  Rony  ', '', '   ', 'Bappi   Das');
    expect(d.names).toEqual(['Rony', 'Bappi Das']);
  });

  it('needs at least 5 players and allows up to 20 (spec: Modes, 5 to 20 players)', () => {
    expect(issues(withNames('A', 'B', 'C', 'D'))).toContain('too-few');
    expect(issues(withNames('A', 'B', 'C', 'D', 'E'))).toEqual([]);
    const twenty = withNames(...Array.from({ length: 25 }, (_, i) => `P${i}`));
    expect(twenty.names).toHaveLength(20);
    expect(issues(twenty)).toEqual([]);
  });

  it('names must be unique, ignoring case and spaces (step 2)', () => {
    const d = withNames('Rony', 'Bappi', 'Mitu', 'Shanto', 'rony');
    expect(issues(d)).toContain('duplicate');
    expect(isDuplicate(withNames('Rony'), '  RONY ')).toBe(true);
    expect(isDuplicate(withNames('Rony'), 'Roni')).toBe(false);
  });

  it('renames and removes by position', () => {
    let d = withNames('A', 'B', 'C');
    d = renameAt(d, 1, '  Bee ');
    d = removeName(d, 0);
    expect(d.names).toEqual(['Bee', 'C']);
    expect(issues(renameAt(d, 0, ' '))).toContain('empty-name');
  });

  it('no-names option labels everyone Player 1, Player 2 and so on (Screen flows 1)', () => {
    let d = setNumbered(emptyDraft, true);
    d = setCount(d, 7);
    expect(playerCount(d)).toBe(7);
    expect(issues(d)).toEqual([]);
    const players = toPlayers(d, (i) => `Player ${i + 1}`);
    expect(players.map((p) => p.name)).toEqual(['Player 1', 'Player 2', 'Player 3', 'Player 4', 'Player 5', 'Player 6', 'Player 7']);
    expect(new Set(players.map((p) => p.id)).size).toBe(7);
  });

  it('keeps numbered counts within 5 to 20', () => {
    expect(setCount(emptyDraft, 2).count).toBe(5);
    expect(setCount(emptyDraft, 40).count).toBe(20);
  });

  it('switching to numbered keeps the head count of the typed list', () => {
    const d = setNumbered(withNames('A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'), true);
    expect(d.count).toBe(8);
  });
});
