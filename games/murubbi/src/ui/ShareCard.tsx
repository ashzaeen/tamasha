import type { Locale } from '@tamasha/core';
import { colors, drop, radius, space, stroke, type } from '@tamasha/ui';
import { StyleSheet, Text, View } from 'react-native';
import { copy } from '../copy';
import { blankFill } from './blanks';
import { PromptCard } from './Cards';

const c = colors('blackout');

export interface ShareCardProps {
  locale: Locale;
  promptText: string;
  text: string;
  /** Null unless the host turned names on (spec: off by default). */
  writerName: string | null;
}

/**
 * Spec, "Ending and edge cases": the shareable image of the top answer. A
 * marigold frame around the filled prompt, the name only when the host allows
 * it, and the game's name at the foot. Never a selfie.
 */
export function ShareCard({ locale, promptText, text, writerName }: ShareCardProps) {
  const fill = blankFill(promptText, text);
  return (
    <View style={styles.wrap}>
      <View style={styles.drop} />
      <View style={styles.frame}>
        <Text style={styles.head}>{copy.shareHead[locale]}</Text>
        <PromptCard text={fill.length > 0 ? promptText : `${promptText} ${text}`} fill={fill} />
        {writerName ? <Text style={styles.by}>{copy.shareBy(writerName)[locale]}</Text> : null}
        <Text style={styles.foot}>{copy.shareFooter[locale]}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: drop.paste },
  drop: {
    position: 'absolute',
    left: drop.paste,
    right: -drop.paste,
    top: drop.paste,
    bottom: -drop.paste,
    backgroundColor: c.ink,
    borderRadius: radius.card,
  },
  frame: {
    backgroundColor: c.marigold,
    borderColor: c.ink,
    borderWidth: stroke.control,
    borderRadius: radius.card,
    padding: space[4],
    gap: space[3],
  },
  head: { ...type.title, color: c.ink },
  by: { ...type.body, color: c.ink, alignSelf: 'flex-end' },
  foot: { ...type.label, color: c.ink, textAlign: 'center' },
});
