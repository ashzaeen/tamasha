import { colors, fonts } from '@tamasha/ui';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { spring, timing } from './motion';

const c = colors('blackout');

/**
 * Speech bubble: cream, ink border, one square-ish corner pointing at the
 * speaker, hard 4px drop. Each new line pops in with a little overshoot.
 * TODO(ui): replace with @tamasha/ui <SpeechBubble> when it lands.
 */
export function Bubble({ text, size = 'normal', maxWidth = 200 }: { text: string; size?: 'normal' | 'small'; maxWidth?: number }) {
  const reduced = useReducedMotion();
  const pop = useSharedValue(1);
  useEffect(() => {
    pop.value = reduced
      ? withSequence(withTiming(0.4, { duration: 0 }), withTiming(1, timing.fade))
      : withSequence(withTiming(0.82, { duration: 0 }), withSpring(1, spring.popIn));
  }, [text, pop, reduced]);
  const anim = useAnimatedStyle(() =>
    reduced ? { opacity: pop.value } : { transform: [{ scale: pop.value }], opacity: Math.min(1, 0.4 + pop.value) },
  );
  const small = size === 'small';
  return (
    <Animated.View style={[styles.wrap, { maxWidth }, anim]} accessibilityLiveRegion="polite" accessibilityRole="text">
      <View style={styles.drop} />
      <View style={[styles.face, small && styles.faceSmall]}>
        <Text style={[styles.text, small && styles.textSmall]}>{text}</Text>
      </View>
    </Animated.View>
  );
}

const corners = { borderTopLeftRadius: 18, borderTopRightRadius: 18, borderBottomRightRadius: 4, borderBottomLeftRadius: 18 };

const styles = StyleSheet.create({
  wrap: { alignSelf: 'flex-start', transformOrigin: 'bottom right' },
  drop: { position: 'absolute', left: 0, right: 0, top: 4, bottom: -4, backgroundColor: c.ink, ...corners },
  face: { backgroundColor: c.paper, borderWidth: 2.5, borderColor: c.ink, paddingVertical: 8, paddingHorizontal: 14, ...corners },
  faceSmall: { paddingVertical: 6, paddingHorizontal: 12 },
  text: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: c.ink },
  textSmall: { fontSize: 13, lineHeight: 18 },
});
