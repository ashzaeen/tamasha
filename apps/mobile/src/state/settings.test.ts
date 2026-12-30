import { describe, expect, it, vi } from 'vitest';

vi.mock('@react-native-async-storage/async-storage', () => ({ default: { getItem: vi.fn(), setItem: vi.fn() } }));

const { DEFAULT_SETTINGS, parseSettings } = await import('./settings');

// PRD v1 "Core app flow" and DECISIONS.md #3: Family friendly is on by default; Bangla leads.
describe('settings', () => {
  it('starts in Bangla with Family friendly on', () => {
    expect(DEFAULT_SETTINGS).toEqual({ locale: 'bn', familyFriendly: true, introSeen: false });
    expect(parseSettings(null)).toEqual(DEFAULT_SETTINGS);
  });

  it('remembers English and Family friendly off', () => {
    expect(parseSettings(JSON.stringify({ locale: 'en', familyFriendly: false }))).toEqual({
      locale: 'en',
      familyFriendly: false,
      introSeen: false,
    });
  });

  it('remembers that the crow has introduced itself (first run happens once)', () => {
    expect(parseSettings(null).introSeen).toBe(false);
    expect(parseSettings(JSON.stringify({ introSeen: true })).introSeen).toBe(true);
    expect(parseSettings(JSON.stringify({ introSeen: 'yes' })).introSeen).toBe(false);
  });

  it('falls back to defaults on broken or unknown values', () => {
    expect(parseSettings('{oops')).toEqual(DEFAULT_SETTINGS);
    expect(parseSettings(JSON.stringify({ locale: 'fr', familyFriendly: 'maybe' }))).toEqual(DEFAULT_SETTINGS);
  });
});
