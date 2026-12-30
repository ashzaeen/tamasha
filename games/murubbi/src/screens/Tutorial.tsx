import type { Locale } from '@tamasha/core';
import { colors, Key, radius, space, type } from '@tamasha/ui';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { copy } from '../copy';
import { TEST_DECKS } from '../engine';
import { Arrive, PromptCard } from '../ui/Cards';
import { Stage } from '../ui/Stage';

const c = colors('blackout');

export interface TutorialProps {
  locale: Locale;
  onDone: () => void;
}

/** Spec, "Tutorial": three skippable cards cover the base rules the first time. */
export function Tutorial({ locale, onDone }: TutorialProps) {
  const L = (t: { bn: string; en: string }) => t[locale];
  const [i, setI] = useState(0);
  const cards = copy.tutorial;
  const card = cards[i] as (typeof cards)[number];
  const last = i === cards.length - 1;
  return (
    <Stage
      eyebrow={`${L(copy.howToPlay)} · ${L(copy.tutorialStep(i + 1, cards.length))}`}
      corner={!last ? <Key label={L(copy.skip)} variant="quiet" onPress={onDone} /> : undefined}
      footer={<Key label={L(last ? copy.letsGo : copy.next)} variant={last ? 'start' : 'primary'} size="wide" onPress={() => (last ? onDone() : setI(i + 1))} />}
    >
      <Arrive key={i}>
        <View style={styles.card}>
          <Text accessibilityRole="header" style={styles.title}>
            {L(card.title)}
          </Text>
          {i === 0 ? <PromptCard text={TEST_DECKS[locale].prompts[0]?.text ?? '___'} /> : null}
          <Text style={styles.body}>{L(card.body)}</Text>
        </View>
      </Arrive>
      <View style={styles.dots} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {cards.map((_, j) => (
          <View key={j} style={[styles.dot, j === i && styles.dotOn]} />
        ))}
      </View>
    </Stage>
  );
}

const styles = StyleSheet.create({
  card: { gap: space[4], paddingTop: space[4] },
  title: { ...type.headline, color: c.paper },
  body: { ...type.title, color: c.paper },
  dots: { flexDirection: 'row', gap: space[2], justifyContent: 'center' },
  dot: { width: space[2], height: space[2], borderRadius: radius.round, backgroundColor: c.tin },
  dotOn: { backgroundColor: c.marigold },
});
