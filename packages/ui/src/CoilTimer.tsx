import { useEffect, useMemo, useRef } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  ReduceMotion,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';
import { art } from './art/palette';
import { haptic } from './haptics';
import { buildSpiral, burntFraction, pointAt } from './lib/coil';
import { ambient, spring, timing } from './motion';
import { colors, fonts, stroke } from './tokens';

const c = colors('blackout');
const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const VIEW = 140;
const spiral = buildSpiral({ cx: 70, cy: 70, outer: 61, inner: 38, turns: 1.85 });
const { xs, ys, lengths, total: LEN } = spiral;

export interface CoilTimerProps {
  /** Seconds left. Update it once a second; the burn glides between ticks. */
  seconds: number;
  /** Seconds the round started with. */
  total: number;
  /** What to print in the middle, e.g. Bangla digits. Defaults to the seconds. */
  display?: string;
  /** Spoken label, e.g. "৪২ সেকেন্ড বাকি" / "42 seconds left". */
  accessibilityLabel: string;
  /** The last stretch, in seconds: the ember turns sindoor and the number pulses. */
  urgentAt?: number;
  /** Pixel size. Default 150. */
  size?: number;
  /** Paused coils stop smoking and the burn holds. */
  paused?: boolean;
  style?: StyleProp<ViewStyle>;
}

/**
 * The round timer: a mosquito coil burning from the outside in, with big
 * seconds on top (design system, CoilTimer). In the last 10 seconds the ember
 * turns sindoor and the number pulses once a second.
 */
export function CoilTimer({
  seconds,
  total,
  display,
  accessibilityLabel,
  urgentAt = 10,
  size = 150,
  paused,
  style,
}: CoilTimerProps) {
  const reduced = useReducedMotion();
  const burnt = useSharedValue(burntFraction(seconds, total));
  const urgent = useSharedValue(seconds <= urgentAt ? 1 : 0);
  const pulse = useSharedValue(1);
  const smoke = useSharedValue(0);
  const glow = useSharedValue(0);
  const last = useRef(seconds);

  useEffect(() => {
    const next = burntFraction(seconds, total);
    const prev = last.current;
    last.current = seconds;
    // Counting down by a tick glides linearly; a reset or jump springs.
    if (paused) burnt.value = next;
    else if (seconds < prev && prev - seconds <= 1.01) burnt.value = withTiming(next, timing.tick);
    else burnt.value = reduced ? next : withSpring(next, spring.page);
    const isUrgent = seconds > 0 && seconds <= urgentAt;
    urgent.value = withTiming(isUrgent ? 1 : 0, timing.fade);
    if (isUrgent && seconds !== prev && !reduced) {
      pulse.value = withSequence(withTiming(1.16, { duration: 110, reduceMotion: ReduceMotion.Never }), withSpring(1, spring.release));
    }
    if (seconds <= 0 && prev > 0) haptic.warn();
  }, [seconds, total, urgentAt, paused, reduced, burnt, urgent, pulse]);

  useEffect(() => {
    if (reduced || paused) {
      cancelAnimation(smoke);
      cancelAnimation(glow);
      smoke.value = 0;
      glow.value = 0.5;
      return;
    }
    smoke.value = withRepeat(withTiming(1, { duration: ambient.steam, easing: Easing.linear, reduceMotion: ReduceMotion.Never }), -1);
    glow.value = withRepeat(withTiming(1, { duration: 900, easing: Easing.inOut(Easing.sin), reduceMotion: ReduceMotion.Never }), -1, true);
  }, [reduced, paused, smoke, glow]);

  const unburnt = useAnimatedProps(() => ({ strokeDashoffset: -burnt.value * LEN }));
  const ember = useAnimatedProps(() => {
    const p = pointAt(xs, ys, lengths, burnt.value * LEN);
    return {
      cx: p.x,
      cy: p.y,
      fill: urgent.value > 0.5 ? c.sindoor : c.marigold,
      opacity: burnt.value >= 0.999 ? 0 : 1,
    };
  });
  const halo = useAnimatedProps(() => {
    const p = pointAt(xs, ys, lengths, burnt.value * LEN);
    return {
      cx: p.x,
      cy: p.y,
      r: 9 + glow.value * 3,
      opacity: burnt.value >= 0.999 ? 0 : 0.25 + glow.value * 0.2,
      fill: urgent.value > 0.5 ? c.sindoor : c.marigold,
    };
  });
  const wisp = useAnimatedProps(() => {
    const p = pointAt(xs, ys, lengths, burnt.value * LEN);
    const t = smoke.value;
    const y0 = p.y - 6 - t * 16;
    const sway = Math.sin(t * Math.PI * 2) * 2.5;
    return {
      d: `M${p.x} ${y0}q${4 + sway} -5 0 -9q${-4 + sway} -5 0 -9`,
      opacity: burnt.value >= 0.999 || reduced || paused ? 0 : (1 - t) * 0.7,
    };
  });
  const number = useAnimatedStyle(() => ({ transform: [{ scale: pulse.value }] }));

  const shown = display ?? String(Math.max(0, Math.ceil(seconds)));
  const dash = useMemo(() => `${LEN} ${LEN}`, []);
  return (
    <View
      accessible
      accessibilityRole="timer"
      accessibilityLabel={accessibilityLabel}
      style={[{ width: size, height: size }, style]}
    >
      <Svg width={size} height={size} viewBox={`0 0 ${VIEW} ${VIEW}`}>
        <Circle cx={70} cy={70} r={68} fill={c.paper} stroke={c.ink} strokeWidth={stroke.control} />
        {/* Ash: where the coil has burnt away. */}
        <Path d={spiral.d} stroke={art.ash} strokeWidth={4} strokeDasharray="2 5" strokeLinecap="round" fill="none" opacity={0.6} />
        <AnimatedPath d={spiral.d} stroke={c.ink} strokeWidth={10} strokeLinecap="round" fill="none" strokeDasharray={dash} animatedProps={unburnt} />
        <AnimatedPath d={spiral.d} stroke={c.teal} strokeWidth={5} strokeLinecap="round" fill="none" strokeDasharray={dash} animatedProps={unburnt} />
        <AnimatedCircle animatedProps={halo} />
        <AnimatedCircle r={7} stroke={c.ink} strokeWidth={stroke.detail} animatedProps={ember} />
        <AnimatedPath stroke={art.ash} strokeWidth={2} strokeLinecap="round" fill="none" animatedProps={wisp} />
      </Svg>
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <Animated.Text
          style={[styles.number, { fontSize: size * 0.3, lineHeight: size * 0.38, height: size, paddingTop: size * 0.31 }, number]}
          adjustsFontSizeToFit
          numberOfLines={1}
        >
          {shown}
        </Animated.Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  number: { fontFamily: fonts.display, color: c.ink, textAlign: 'center' },
});
