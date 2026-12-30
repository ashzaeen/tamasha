import { colors, scenePeriods, useLoop } from '@tamasha/ui';
import { memo, useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { CONFETTI, RAIN_PATHS } from './art/SceneDecor';
import { timing } from '@tamasha/ui';

const c = colors('blackout');

/** Weather and light are drawing only: screen readers skip them. */
const HIDDEN = { 'aria-hidden': true, accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' } as const;

/** Load-shedding dims over 350 ms, as in the mock. */
const DIM = { duration: 350, easing: Easing.inOut(Easing.quad) };

/** The screen board these overlays are drawn on (the mock's phone). */
const BOARD = '0 0 390 844';

/**
 * Load-shedding: the whole screen dims to a warm pool of light low in the
 * middle, as if a candle or a phone torch is all that is left.
 */
export const Blackout = memo(function Blackout({ dark }: { dark: boolean }) {
  const o = useSharedValue(0);
  useEffect(() => {
    o.value = withTiming(dark ? 1 : 0, DIM);
  }, [dark, o]);
  const style = useAnimatedStyle(() => ({ opacity: o.value }));
  return (
    <Animated.View pointerEvents="none" {...HIDDEN} style={[StyleSheet.absoluteFill, style]}>
      <Svg width="100%" height="100%" viewBox={BOARD} preserveAspectRatio="xMidYMid slice">
        <Defs>
          <RadialGradient id="pool" cx={195} cy={760} r={640} gradientUnits="userSpaceOnUse">
            <Stop offset={0} stopColor={c.marigold} stopOpacity={0.3} />
            <Stop offset={0.375} stopColor={c.ink} stopOpacity={0.45} />
            <Stop offset={1} stopColor={c.ink} stopOpacity={0.82} />
          </RadialGradient>
        </Defs>
        <Rect x={-400} y={0} width={1190} height={844} fill="url(#pool)" />
      </Svg>
    </Animated.View>
  );
});

/** বর্ষা: slanted streaks falling on a short loop. Still under reduced motion. */
export const Rain = memo(function Rain({ paused }: { paused: boolean }) {
  const t = useLoop(scenePeriods.rain, !paused);
  const fall = useAnimatedStyle(() => ({
    transform: [{ translateX: 8 * (1 - t.value) }, { translateY: -26 * (1 - t.value) }],
  }));
  return (
    <Animated.View pointerEvents="none" {...HIDDEN} style={[StyleSheet.absoluteFill, fall]}>
      <Svg width="100%" height="100%" viewBox={BOARD} preserveAspectRatio="xMidYMid slice">
        {RAIN_PATHS}
      </Svg>
    </Animated.View>
  );
});

/** Current's back: confetti drops once and fades. Under reduced motion it only fades. */
export const Confetti = memo(function Confetti({ burst }: { burst: number }) {
  const reduced = useReducedMotion();
  const p = useSharedValue(1);
  useEffect(() => {
    if (burst === 0) return;
    p.value = withSequence(
      withTiming(0, { duration: 0 }),
      reduced
        ? withDelay(2000, withTiming(1, timing.fade))
        : withTiming(1, { duration: 2000, easing: Easing.out(Easing.quad) }),
    );
  }, [burst, p, reduced]);
  const style = useAnimatedStyle(() => ({
    opacity: 1 - p.value,
    transform: reduced ? [] : [{ translateY: -20 + 110 * p.value }],
  }));
  if (burst === 0) return null;
  return (
    <Animated.View pointerEvents="none" {...HIDDEN} style={[StyleSheet.absoluteFill, style]}>
      <Svg width="100%" height="100%" viewBox={BOARD} preserveAspectRatio="xMidYMid slice">
        {CONFETTI.map((q, i) => (
          <Rect key={i} x={q.x} y={q.y} width={8} height={8} rx={2} fill={q.fill} />
        ))}
      </Svg>
    </Animated.View>
  );
});
