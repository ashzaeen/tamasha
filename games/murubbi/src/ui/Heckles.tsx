import type { Locale, PlayerId } from '@tamasha/core';
import { Chip, ChipRow, colors, space, SpeechBubble, type } from '@tamasha/ui';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { copy } from '../copy';
import type { MurubbiView } from '../engine';
import { nameIn } from '../flow/game';

const c = colors('blackout');

/** How long a heckle bubble stays up on this screen. */
const SHOW_MS = 3500;

/** The heckle keys for a waiting player (spec, "Screen flow (own phones)", Waiting). */
export function HeckleKeys({ locale, onHeckle }: { locale: Locale; onHeckle: (id: number) => void }) {
  return (
    <View style={styles.keys}>
      <Text accessibilityRole="header" style={styles.head}>
        {copy.reactHead[locale]}
      </Text>
      <ChipRow>
        {copy.reactions.map((r, i) => (
          <Chip key={i} label={r[locale]} selected={false} onPress={() => onHeckle(i)} />
        ))}
      </ChipRow>
    </View>
  );
}

/**
 * The newest heckle pops up as a bubble for a few seconds. Timed on this
 * screen's own clock, so phones with a different clock still show it.
 */
export function HeckleFeed({ locale, view, me }: { locale: Locale; view: MurubbiView; me?: PlayerId }) {
  const last = view.heckles[view.heckles.length - 1];
  const stamp = last ? `${view.roundNumber}:${last.by}:${last.at}` : null;
  const [shown, setShown] = useState<string | null>(null);
  useEffect(() => {
    if (!stamp) return;
    setShown(stamp);
    const id = setTimeout(() => setShown((s) => (s === stamp ? null : s)), SHOW_MS);
    return () => clearTimeout(id);
  }, [stamp]);
  if (!last || shown !== stamp) return null;
  const line = copy.reactions[last.heckle]?.[locale];
  if (!line) return null;
  const who = last.by === me ? null : nameIn(view, last.by);
  return (
    <View style={styles.feed} pointerEvents="none">
      <SpeechBubble key={stamp} text={who ? copy.reactSaid(who, line)[locale] : line} tail="bottom-left" live />
    </View>
  );
}

const styles = StyleSheet.create({
  keys: { gap: space[2], marginTop: space[4] },
  head: { ...type.body, color: c.textMuted },
  feed: { position: 'absolute', left: space[4], right: space[6], bottom: space[6] * 2 },
});
