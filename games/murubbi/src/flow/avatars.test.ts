import { describe, expect, it } from 'vitest';
import { cycleAvatar, EMPTY_MEMORY, parseMemory, recallAvatars, rememberAvatars } from './memory';
import { draftAvatars, draftPlayers, EMPTY_DRAFT, removeRow, setRowAvatar, type SetupDraft } from './setup';

// Spec, "Screen flow (one phone)" step 1: "Avatars and selfies are optional."
describe('avatars at setup', () => {
  it('cycle from none through the free avatars and back to none', () => {
    expect(cycleAvatar(null, [])).toBe('cha');
    expect(cycleAvatar('cha', ['mango'])).toBe('ilish');
    expect(cycleAvatar('tara', [])).toBeNull();
  });

  it('never gives two players the same avatar', () => {
    expect(cycleAvatar(null, ['cha', 'mango', null])).toBe('ilish');
  });

  it('follow the players the game is started with, skipping empty rows', () => {
    let d: SetupDraft = { ...EMPTY_DRAFT, names: ['Rafi', '', 'Nabila', 'Tumpa'] };
    d = setRowAvatar(d, 0, 'cha');
    d = setRowAvatar(d, 2, 'paan');
    expect(draftPlayers(d).map((p) => p.id)).toEqual(['p1', 'p2', 'p3']);
    expect(draftAvatars(d)).toEqual({ p1: 'cha', p2: 'paan' });
  });

  it('leave with their row', () => {
    let d: SetupDraft = { ...EMPTY_DRAFT, names: ['A', 'B', 'C', 'D'] };
    d = setRowAvatar(d, 1, 'mango');
    d = setRowAvatar(d, 3, 'tara');
    d = removeRow(d, 1);
    expect(d.names).toEqual(['A', 'C', 'D']);
    expect(d.avatars).toEqual([null, null, 'tara']);
  });
});

describe('avatars remembered on this phone', () => {
  it('come back with a saved group, by name and ignoring case', () => {
    const m = rememberAvatars(EMPTY_MEMORY, ['Rafi', 'Nabila'], ['cha', null]);
    expect(recallAvatars(m, ['rafi', 'Nabila', 'New'])).toEqual(['cha', null, null]);
  });

  it('are forgotten when a player clears theirs', () => {
    let m = rememberAvatars(EMPTY_MEMORY, ['Rafi'], ['cha']);
    m = rememberAvatars(m, ['Rafi'], [null]);
    expect(m.avatars).toEqual({});
  });

  it('survive a save round trip and drop anything unknown', () => {
    const m = rememberAvatars(EMPTY_MEMORY, ['Rafi'], ['ghuri']);
    expect(parseMemory(JSON.stringify(m)).avatars).toEqual({ rafi: 'ghuri' });
    expect(parseMemory(JSON.stringify({ avatars: { a: 'dragon', b: 'chand' } })).avatars).toEqual({ b: 'chand' });
  });
});
