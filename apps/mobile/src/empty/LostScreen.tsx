import { colors, Key, space, SpeechBubble, StreetCat, type, Wall } from '@tamasha/ui';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
// Gesture-handler scroll view: a drag that starts on a key scrolls instead of being swallowed.
import { ScrollView } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSettings } from '../state/settings';
import { lostText as l } from './strings';

const c = colors('blackout');
const CAT_WIDTH = 180;

export interface LostScreenProps {
  /** A game id was asked for that is not registered. */
  unknownGame?: boolean;
}

/**
 * Empty state for a page or game that is not here (backlog Phase 5: empty
 * states use the shop or the sleeping cat with one line). Wall background,
 * one primary key home; the cat answers a tap without waking up.
 */
export function LostScreen({ unknownGame = false }: LostScreenProps) {
  const { locale } = useSettings();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [taps, setTaps] = useState(0);
  const line = taps === 0 ? (unknownGame ? l.unknownGame : l.line) : l.tapped[(taps - 1) % l.tapped.length]!;

  return (
    <View style={styles.screen}>
      <View style={StyleSheet.absoluteFill} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Wall width={width} height={height} />
      </View>
      <ScrollView
        contentContainerStyle={[styles.body, { paddingTop: insets.top + space[6], paddingBottom: insets.bottom + space[6] }]}
      >
        <Text accessibilityRole="header" style={styles.title}>
          {l.title[locale]}
        </Text>
        <SpeechBubble key={taps} text={line[locale]} tail="bottom-left" live={taps > 0} style={styles.bubble} />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={l.cat[locale]}
          onPress={() => setTaps((n) => n + 1)}
          style={styles.cat}
        >
          <StreetCat width={CAT_WIDTH} />
        </Pressable>
        <Key label={l.home[locale]} onPress={() => router.replace('/')} style={styles.key} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: c.wall },
  body: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: space[4], gap: space[4] },
  title: { ...type.headline, color: c.paper },
  bubble: { maxWidth: 260 },
  cat: { alignSelf: 'flex-start', minHeight: 44, minWidth: 44 },
  key: { alignSelf: 'stretch', marginTop: space[4] },
});
