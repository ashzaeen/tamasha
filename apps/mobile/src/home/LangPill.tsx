import type { Locale } from '@tamasha/core';
import { colors, fireHaptic, fonts, radius, spring, stroke, timing } from '@tamasha/ui';
import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { words } from './strings';

const c = colors('blackout');
const SEG = 42;

/**
 * The বাং | EN switch under the top keys (design system, Two languages). The
 * sindoor pill slides to the chosen side; each side is a 44px tap target.
 */
export function LangPill({ locale, onChange }: { locale: Locale; onChange: (l: Locale) => void }) {
  const reduced = useReducedMotion();
  const x = useSharedValue(locale === 'en' ? SEG + 2 : 0);
  useEffect(() => {
    const to = locale === 'en' ? SEG + 2 : 0;
    x.value = reduced ? withTiming(to, timing.fade) : withSpring(to, spring.release);
  }, [locale, reduced, x]);
  const knob = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  const side = (l: Locale, label: string) => {
    const on = locale === l;
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={words[l === 'bn' ? 'bangla' : 'english'][locale]}
        accessibilityState={{ selected: on }}
        hitSlop={{ top: 9, bottom: 9, left: 2, right: 2 }}
        onPress={() => {
          if (on) return;
          fireHaptic('select');
          onChange(l);
        }}
        style={styles.seg}
      >
        <Text style={[styles.text, { color: on ? c.paperBright : c.ink }]}>{label}</Text>
      </Pressable>
    );
  };
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={words.language[locale]} style={styles.wrap}>
      <View style={styles.drop} />
      <View style={styles.pill}>
        <Animated.View style={[styles.knob, knob]} />
        {side('bn', 'বাং')}
        {side('en', 'EN')}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingBottom: 3 },
  drop: { position: 'absolute', left: 0, right: 0, top: 3, bottom: 0, borderRadius: radius.round, backgroundColor: c.ink },
  pill: {
    flexDirection: 'row',
    gap: 2,
    padding: 2,
    borderRadius: radius.round,
    borderWidth: stroke.detail,
    borderColor: c.ink,
    backgroundColor: c.paper,
  },
  knob: { position: 'absolute', left: 2, top: 2, width: SEG, height: 26, borderRadius: radius.round, backgroundColor: c.sindoor },
  seg: { width: SEG, height: 26, alignItems: 'center', justifyContent: 'center' },
  text: { fontFamily: fonts.body, fontSize: 12, lineHeight: 16 },
});
