/**
 * Motion presets for home, matching the shared set on core/design-system.
 * TODO(ui): replace with @tamasha/ui `spring`, `timing` and `haptic` when they land.
 */
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';
import { Easing, ReduceMotion, type WithSpringConfig, type WithTimingConfig } from 'react-native-reanimated';

export const spring = {
  /** Touch-down: sinks within a frame, no bounce. */
  press: { damping: 40, stiffness: 1400, mass: 0.5, overshootClamping: true, reduceMotion: ReduceMotion.Never },
  /** Release: springs back with a hair of bounce. */
  release: { damping: 13, stiffness: 520, mass: 0.6, reduceMotion: ReduceMotion.Never },
  /** Arrivals land with a little overshoot. */
  popIn: { damping: 13, stiffness: 240, mass: 0.8, reduceMotion: ReduceMotion.Never },
  /** Switch knobs and rockers. */
  toggle: { damping: 18, stiffness: 420, mass: 0.7, reduceMotion: ReduceMotion.Never },
} as const satisfies Record<string, WithSpringConfig>;

export const timing = {
  /** The reduced-motion stand-in for movement. */
  fade: { duration: 180, easing: Easing.out(Easing.quad), reduceMotion: ReduceMotion.Never },
  /** Load-shedding dims to a warm pool of light. */
  dim: { duration: 350, easing: Easing.inOut(Easing.quad), reduceMotion: ReduceMotion.Never },
} as const satisfies Record<string, WithTimingConfig>;

export type HapticKind = 'tap' | 'select' | 'firm';

/** Haptics are a bonus, never the only signal (browsers and many iPhones lack them). */
export function fireHaptic(kind: HapticKind) {
  if (Platform.OS === 'web') return;
  const p =
    kind === 'tap'
      ? Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
      : kind === 'select'
        ? Haptics.selectionAsync()
        : Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  p.catch(() => {});
}
