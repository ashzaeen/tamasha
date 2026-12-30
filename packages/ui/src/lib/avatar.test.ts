import { describe, expect, it } from 'vitest';
import { AVATAR_IDS, isAvatarId, nextAvatar } from './avatar';

describe('Avatar ids (Murubbi spec, Screen flow step 1: avatars are optional)', () => {
  it('are unique', () => {
    expect(new Set(AVATAR_IDS).size).toBe(AVATAR_IDS.length);
  });
  it('recognises only known ids', () => {
    expect(isAvatarId('cha')).toBe(true);
    expect(isAvatarId('nope')).toBe(false);
    expect(isAvatarId(3)).toBe(false);
  });
  it('cycles from nothing to the first, and wraps at the end', () => {
    expect(nextAvatar(null)).toBe(AVATAR_IDS[0]);
    expect(nextAvatar(AVATAR_IDS[AVATAR_IDS.length - 1])).toBe(AVATAR_IDS[0]);
  });
  it('skips avatars other players already took', () => {
    expect(nextAvatar(null, ['cha', 'mango'])).toBe('ilish');
  });
  it('still returns one when every avatar is taken', () => {
    expect(isAvatarId(nextAvatar('cha', AVATAR_IDS))).toBe(true);
  });
});
