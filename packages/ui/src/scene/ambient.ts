import { useEffect } from 'react';
import {
  cancelAnimation,
  Easing,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

export { blinkOpacity, easeInOut, frac, tailAngle } from './geometry';

/**
 * Ambient scene motion: slow, looping, never in the way (design system, Motion).
 * Periods in ms, straight from the Home - Alive mock.
 */
export const scenePeriods = {
  /** Ferris wheel, one full turn. */
  wheel: 40000,
  /** Bulbs and fairy lights, one blink. */
  bulb: 2300,
  /** The cat's tail flick. */
  tail: 3200,
  /** One fall of a rain streak. */
  rain: 500,
  /** The lamp flame flicker. */
  flame: 600,
} as const;

/**
 * A clock that runs 0 to 1 every `period` ms on the UI thread, forever.
 * Stays at 0 when the system asks for reduced motion or when `running` is false,
 * so every drawing still looks right standing still.
 */
export function useLoop(period: number, running = true): SharedValue<number> {
  const reduced = useReducedMotion();
  const t = useSharedValue(0);
  useEffect(() => {
    if (reduced || !running) {
      cancelAnimation(t);
      t.value = 0;
      return;
    }
    t.value = 0;
    t.value = withRepeat(withTiming(1, { duration: period, easing: Easing.linear }), -1, false);
    return () => cancelAnimation(t);
  }, [period, reduced, running, t]);
  return t;
}

