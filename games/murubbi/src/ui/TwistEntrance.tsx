import { colors, fireHaptic, fonts, Key, radius, space, spring, stroke, timing, type } from '@tamasha/ui';
import { useEffect, useRef } from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';

const c = colors('blackout');
/** Spec, "Twist entrance": a 2-second takeover. */
export const ENTRANCE_MS = 2000;

export interface TwistEntranceProps {
  visible: boolean;
  kicker: string;
  name: string;
  summary: string;
  /** The first time a twist appears it is explained and waits for a tap. */
  explain: boolean;
  gotIt: string;
  onDone: () => void;
}

/**
 * Spec, "Tutorial and twist entrances": the twist bursts in over the screen
 * for 2 seconds with a firm buzz (never the only signal). The first time,
 * it stays until tapped so the table can read what it does.
 */
export function TwistEntrance({ visible, kicker, name, summary, explain, gotIt, onDone }: TwistEntranceProps) {
  const reduced = useReducedMotion();
  const t = useSharedValue(0);
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    if (!visible) return;
    fireHaptic('warn');
    t.value = 0;
    t.value = reduced ? withTiming(1, timing.fade) : withSequence(withSpring(1.08, spring.stamp), withSpring(1, spring.popIn));
    if (explain) return;
    const id = setTimeout(() => done.current(), ENTRANCE_MS);
    return () => clearTimeout(id);
    // Runs once per arrival; the latest onDone is read through the ref.
  }, [visible, explain, reduced, t]);
  const burst = useAnimatedStyle(() => ({
    opacity: Math.min(1, t.value * 1.5),
    transform: reduced ? [] : [{ scale: 0.6 + t.value * 0.4 }, { rotate: `${(1 - t.value) * -8 - 2}deg` }],
  }));
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onDone} statusBarTranslucent>
      <View style={styles.scrim} accessibilityViewIsModal accessibilityLiveRegion="assertive">
        <Animated.View style={[styles.card, burst]}>
          <Text style={styles.kicker}>{kicker}</Text>
          <Text accessibilityRole="header" style={styles.name}>
            {name}
          </Text>
          <Text style={styles.summary}>{summary}</Text>
        </Animated.View>
        {explain ? <Key label={gotIt} variant="primary" size="wide" onPress={onDone} style={styles.key} /> : null}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: { flex: 1, backgroundColor: c.night, alignItems: 'center', justifyContent: 'center', padding: space[5], gap: space[6] },
  card: {
    alignSelf: 'stretch',
    backgroundColor: c.sindoor,
    borderWidth: stroke.control,
    borderColor: c.ink,
    borderRadius: radius.card,
    padding: space[5],
    gap: space[3],
  },
  kicker: { ...type.title, color: c.marigold },
  name: { fontFamily: fonts.display, fontSize: 40, lineHeight: 50, color: c.paperBright },
  summary: { ...type.title, fontSize: 19, lineHeight: 27, color: c.paperBright },
  key: { alignSelf: 'stretch' },
});
