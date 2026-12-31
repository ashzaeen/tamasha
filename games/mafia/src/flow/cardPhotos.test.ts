import { describe, expect, it } from 'vitest';
import { cardPhotos, NO_PHOTOS, onCardPhotos, parsePhotos, prunePhotos, setCardPhotos, setPhoto } from './cardPhotos';

describe('Custom card photos (DECISIONS #35, spec "Custom cards")', () => {
  it('reads only custom card ids with a file', () => {
    expect(parsePhotos(null)).toEqual({});
    expect(parsePhotos('nonsense')).toEqual({});
    expect(parsePhotos('[1]')).toEqual({});
    expect(parsePhotos(JSON.stringify({ 'custom:a': 'file:///a.jpg', mafia: 'x', 'custom:b': 3 }))).toEqual({ 'custom:a': 'file:///a.jpg' });
  });

  it('replacing a photo hands back the old file to delete', () => {
    const one = setPhoto(NO_PHOTOS, 'custom:a', 'file:///1.jpg');
    expect(one.unused).toBeNull();
    const two = setPhoto(one.photos, 'custom:a', 'file:///2.jpg');
    expect(two.photos['custom:a']).toBe('file:///2.jpg');
    expect(two.unused).toBe('file:///1.jpg');
    const gone = setPhoto(two.photos, 'custom:a', null);
    expect(gone.photos).toEqual({});
    expect(gone.unused).toBe('file:///2.jpg');
  });

  it('a deleted card takes its photo with it', () => {
    const r = prunePhotos({ 'custom:a': 'a', 'custom:b': 'b' }, ['custom:b']);
    expect(r.photos).toEqual({ 'custom:b': 'b' });
    expect(r.unused).toEqual(['a']);
  });

  it('screens hear about new photos', () => {
    const seen: number[] = [];
    const off = onCardPhotos((p) => seen.push(Object.keys(p).length));
    setCardPhotos({ 'custom:a': 'a' });
    off();
    setCardPhotos(NO_PHOTOS);
    expect(seen).toEqual([1]);
    expect(cardPhotos()).toEqual({});
  });
});
