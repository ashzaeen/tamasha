import { useEffect } from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  ReduceMotion,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';
import { scheduleOnRN } from 'react-native-worklets';
import { art } from './art/palette';
import { fireHaptic } from './haptics';
import { spring, timing } from './motion';
import { colors, fonts, radius, space } from './tokens';

const c = colors('blackout');

/** suspect (sindoor), cleared (deep teal), caught (ink). The word carries the meaning; colour supports it. */
export type StampTone = 'suspect' | 'cleared' | 'caught';

const ink: Record<StampTone, string> = { suspect: c.sindoor, cleared: art.tealDeep, caught: c.ink };
const defaultTilt: Record<StampTone, number> = { suspect: -7, cleared: 5, caught: -3 };

export interface StampProps {
  /** The verdict word: "সন্দেহ", "বেকসুর", "ধরা!". */
  text: string;
  tone?: StampTone;
  /** Degrees. Defaults per tone, as in the preview. */
  rotate?: number;
  /** Slam down on mount (default true). False shows it already stamped. */
  animate?: boolean;
  /** Wait before slamming, ms (let a reveal breathe). */
  delay?: number;
  size?: 'normal' | 'large';
  style?: StyleProp<ViewStyle>;
}

// Where the rubber missed the paper: fixed so it never flickers between renders.
const SPECKS = [
  [12, 8, 1.4],
  [30, 30, 1.1],
  [58, 6, 1.6],
  [74, 34, 1.2],
  [88, 14, 1],
  [46, 22, 0.9],
  [104, 28, 1.3],
  [20, 36, 1],
];

/**
 * Votes and results land as rubber stamps, slightly rotated (design system,
 * Verdicts). It comes down from above, slams with a firm haptic, and the
 * ink settles. Under reduced motion it fades in.
 */
export function Stamp({ text, tone = 'caught', rotate, animate = true, delay = 0, size = 'normal', style }: StampProps) {
  const reduced = useReducedMotion();
  const color = ink[tone];
  const tilt = rotate ?? defaultTilt[tone];
  const down = useSharedValue(animate ? 0 : 1);
  const inkIn = useSharedValue(animate ? 0 : 1);

  useEffect(() => {
    if (!animate) return;
    if (reduced) {
      down.value = 1;
      inkIn.value = withDelay(delay, withTiming(1, timing.fade, (f) => f && scheduleOnRN(fireHaptic, 'stamp')));
      return;
    }
    const land = (finished?: boolean) => {
      'worklet';
      if (finished) scheduleOnRN(fireHaptic, 'stamp');
    };
    down.value = withDelay(delay, withSequence(withTiming(0.82, { duration: 150, reduceMotion: ReduceMotion.Never }, land), withSpring(1, spring.stamp)));
    inkIn.value = withDelay(delay + 140, withTiming(1, { duration: 60, reduceMotion: ReduceMotion.Never }));
  }, [animate, delay, reduced, down, inkIn]);

  const anim = useAnimatedStyle(() => {
    if (reduced) return { opacity: inkIn.value, transform: [{ rotate: `${tilt}deg` }] };
    // 0 → 0.82: falling from big and high; 0.82 → 1: squash and settle.
    const v = down.value;
    const falling = v < 0.82;
    const scale = falling ? 2.1 - (v / 0.82) * 1.15 : 0.95 + (v - 0.82) / 0.18 * 0.05;
    return {
      opacity: Math.min(1, v * 3),
      transform: [{ scale }, { rotate: `${tilt + (1 - v) * 10}deg` }],
    };
  });
  const inkStyle = useAnimatedStyle(() => ({ opacity: 0.55 + inkIn.value * 0.45 }));

  const large = size === 'large';
  return (
    <Animated.View accessible accessibilityRole="text" accessibilityLabel={text} style={[styles.wrap, anim, style]}>
      <Animated.View style={[styles.outer, { borderColor: color }, inkStyle]}>
        <View style={[styles.inner, { borderColor: color }]}>
          <Text style={[large ? styles.textLarge : styles.text, { color }]} numberOfLines={1}>
            {text}
          </Text>
        </View>
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
          <Svg width="100%" height="100%">
            {SPECKS.map(([x, y, r], i) => (
              <Circle key={i} cx={`${(x! / 120) * 100}%`} cy={`${(y! / 44) * 100}%`} r={r! * (large ? 1.5 : 1)} fill={c.paper} />
            ))}
          </Svg>
        </View>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignSelf: 'center' },
  outer: { backgroundColor: c.paper, borderWidth: 2, borderRadius: radius.small + 2, padding: 2 },
  inner: { borderWidth: 1.5, borderRadius: radius.small - 1, paddingVertical: space[1] + 1, paddingHorizontal: space[4] - 2 },
  text: { fontFamily: fonts.display, fontSize: 26, lineHeight: 34 },
  textLarge: { fontFamily: fonts.display, fontSize: 42, lineHeight: 52 },
});
