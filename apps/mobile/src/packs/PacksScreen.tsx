import { colors, IconKey, Key, ShuttedShop, space, SpeechBubble, type, Wall } from '@tamasha/ui';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
// Gesture-handler scroll view: a drag that starts on a key scrolls instead of being swallowed.
import { ScrollView } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSettings } from '../state/settings';
import { packsText as p } from './strings';

const c = colors('blackout');
const SHOP_MAX = 390;

/**
 * Game packs, before the pack library exists: the shutted তামাশা স্টোর is the
 * coming-soon and empty state (design system, ShuttedShop; screen patterns,
 * Packs). The shop answers a tap with a line; one key takes you back to play.
 */
export function PacksScreen() {
  const { locale } = useSettings();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [taps, setTaps] = useState(0);
  const back = () => (router.canGoBack() ? router.back() : router.replace('/'));
  const line = taps === 0 ? p.idle : p.tapped[(taps - 1) % p.tapped.length]!;
  const shopWidth = Math.min(width, SHOP_MAX);

  return (
    <View style={styles.screen}>
      <View style={StyleSheet.absoluteFill} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Wall width={width} height={height} />
      </View>
      <ScrollView contentContainerStyle={[styles.body, { paddingTop: insets.top + space[4], paddingBottom: insets.bottom + space[6] }]}>
        <View style={styles.top}>
          <IconKey icon="back" accessibilityLabel={p.back[locale]} onPress={back} />
          <Text accessibilityRole="header" style={styles.title}>
            {p.title[locale]}
          </Text>
        </View>

        <Text style={styles.empty}>{p.empty[locale]}</Text>

        <SpeechBubble key={taps} text={line[locale]} tail="bottom-right" live={taps > 0} style={styles.bubble} />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={p.shutter[locale]}
          onPress={() => setTaps((n) => n + 1)}
          style={[styles.shop, { width: shopWidth }]}
        >
          <ShuttedShop
            width={shopWidth}
            crow
            name={p.shopName[locale]}
            owner={p.shopOwner[locale]}
            shutter={p.shutter[locale]}
            counter={[p.counter1[locale], p.counter2[locale]]}
          />
        </Pressable>

        <Key label={p.play[locale]} onPress={back} style={styles.key} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: c.wall },
  body: { paddingHorizontal: space[4], gap: space[4] },
  top: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  title: { ...type.headline, color: c.paper },
  empty: { ...type.body, color: c.paper },
  bubble: { maxWidth: 220 },
  shop: { alignSelf: 'center', marginHorizontal: -space[4] },
  key: { alignSelf: 'stretch' },
});
