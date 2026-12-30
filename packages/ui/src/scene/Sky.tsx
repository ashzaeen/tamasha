import { memo, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  ReduceMotion,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { ambient } from '../motion';
import { CabArt, CrowArt, KiteArt, SKY_BULBS, SkyArt, SkyArtBox, WHEEL_CABS, WHEEL_HUB, WheelArt } from './art/mock.generated';

const linear = (duration: number) => ({ duration, easing: Easing.linear, reduceMotion: ReduceMotion.Never });

/** A 0..1 clock that loops every `period` ms on the UI thread; still at 0 when `still`. */
export function useLoop(period: number, still: boolean): SharedValue<number> {
  const t = useSharedValue(0);
  useEffect(() => {
    if (still) {
      t.value = 0;
      return;
    }
    t.value = 0;
    t.value = withRepeat(withTiming(1, linear(period)), -1, false);
  }, [t, period, still]);
  return t;
}

export interface SkyProps {
  /** Drawn width in px; the sky keeps the mock's 390x320 box. */
  width: number;
  /** Stop every loop (reduced motion, or a screen in the background). */
  still?: boolean;
}

/**
 * The home sky (design system, Backgrounds: Sky): stars, moon, ferris wheel,
 * rooftops, wires with bulbs, the kite and the crow. The wheel turns once in
 * 40s with its cabins hanging upright; bulbs blink on a 2.3s loop, each a step
 * behind the last. Under reduced motion nothing loops.
 */
export const Sky = memo(function Sky({ width, still }: SkyProps) {
  const reduced = useReducedMotion();
  const frozen = !!still || reduced;
  const s = width / SkyArtBox.width;
  const height = SkyArtBox.height * s;
  const turn = useLoop(ambient.wheelTurn, frozen);
  const blink = useLoop(ambient.bulbBlink, frozen);
  const box = { width, height };

  const wheel = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.value * 360}deg` }] }));

  return (
    <View pointerEvents="none" style={box} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <SkyArt width={width} />
      <Animated.View style={[StyleSheet.absoluteFill, { transformOrigin: [WHEEL_HUB.x * s, WHEEL_HUB.y * s, 0] }, wheel]}>
        <WheelArt width={width} />
        {WHEEL_CABS.map(([x, y, fill], i) => (
          <Cab key={i} x={x * s} y={y * s} size={24 * s} fill={fill} turn={turn} />
        ))}
      </Animated.View>
      {SKY_BULBS.map(([x, y, fill, phase], i) => (
        <Bulb key={i} x={x * s} y={y * s} r={4 * s} fill={fill} phase={phase / ambient.bulbBlink} blink={blink} frozen={frozen} />
      ))}
      <View style={StyleSheet.absoluteFill}>
        <KiteArt width={width} />
      </View>
      <View style={StyleSheet.absoluteFill}>
        <CrowArt width={width} />
      </View>
    </View>
  );
});

/** A cabin hangs from its hook and turns against the wheel, so it stays upright. */
function Cab({ x, y, size, fill, turn }: { x: number; y: number; size: number; fill: string; turn: SharedValue<number> }) {
  const hookX = size / 2;
  const hookY = (size * 13) / 24;
  const upright = useAnimatedStyle(() => ({ transform: [{ rotate: `${-turn.value * 360}deg` }] }));
  return (
    <Animated.View
      style={[{ position: 'absolute', left: x - hookX, top: y - hookY, width: size, height: size, transformOrigin: [hookX, hookY, 0] }, upright]}
    >
      <CabArt width={size} fill={fill} />
    </Animated.View>
  );
}

/** One bulb on the wire: full, dims to 35% at 45% of the loop, back to full. */
function Bulb(props: { x: number; y: number; r: number; fill: string; phase: number; blink: SharedValue<number>; frozen: boolean }) {
  const { x, y, r, fill, phase, blink, frozen } = props;
  const glow = useAnimatedStyle(() => {
    if (frozen) return { opacity: 1 };
    const p = (blink.value + phase) % 1;
    return { opacity: interpolate(p, [0, 0.45, 1], [1, 0.35, 1]) };
  });
  return (
    <Animated.View
      style={[{ position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: r, backgroundColor: fill }, glow]}
    />
  );
}
