/**
 * Photos on custom cards (DECISIONS #35; spec "Custom cards"). A photo is a
 * file on this phone, kept outside the card itself: a shared card file never
 * carries it, the engine never sees it, and players' phones show the plain face.
 */
export type CardPhotos = Readonly<Record<string, string>>;

export const NO_PHOTOS: CardPhotos = {};

export function parsePhotos(raw: string | null): CardPhotos {
  if (!raw) return NO_PHOTOS;
  try {
    const data: unknown = JSON.parse(raw);
    if (!data || typeof data !== 'object' || Array.isArray(data)) return NO_PHOTOS;
    const out: Record<string, string> = {};
    for (const [id, uri] of Object.entries(data)) if (id.startsWith('custom:') && typeof uri === 'string' && uri) out[id] = uri;
    return out;
  } catch {
    return NO_PHOTOS;
  }
}

/** Sets (or with null, removes) a card's photo. Returns the new map and the file that is no longer used, if any. */
export function setPhoto(photos: CardPhotos, cardId: string, uri: string | null): { photos: CardPhotos; unused: string | null } {
  const old = photos[cardId] ?? null;
  const next: Record<string, string> = { ...photos };
  if (uri) next[cardId] = uri;
  else delete next[cardId];
  return { photos: next, unused: old && old !== uri ? old : null };
}

/** Drops photos of cards that no longer exist; returns the files to delete. */
export function prunePhotos(photos: CardPhotos, cardIds: readonly string[]): { photos: CardPhotos; unused: string[] } {
  const keep = new Set(cardIds);
  const next: Record<string, string> = {};
  const unused: string[] = [];
  for (const [id, uri] of Object.entries(photos)) {
    if (keep.has(id)) next[id] = uri;
    else unused.push(uri);
  }
  return { photos: next, unused };
}

type Listener = (photos: CardPhotos) => void;
let current: CardPhotos = NO_PHOTOS;
const listeners = new Set<Listener>();

/** This phone's card photos, shared by every screen that draws a card. */
export function cardPhotos(): CardPhotos {
  return current;
}

export function setCardPhotos(photos: CardPhotos): void {
  current = photos;
  for (const l of listeners) l(photos);
}

export function onCardPhotos(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
