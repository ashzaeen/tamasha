/**
 * Shared motion presets. Every moving thing in Tamasha uses one of these, so
 * the whole app moves with one hand. Springs for anything a finger causes;
 * timings only for fades and clocks. See packages/ui/AGENTS.md, "Feel".
 */
import { Easing, ReduceMotion, type WithSpringConfig, type WithTimingConfig } from 'react-native-reanimated';

/**
 * Spring presets (physics based, so they carry velocity when interrupted).
 * Reduced motion is handled by each component (fades instead of movement), so
 * the presets themselves always run.
 */
export const spring = {
  /** Touch-down: the key sinks within a frame, no bounce. */
  press: { damping: 40, stiffness: 1400, mass: 0.5, overshootClamping: true, reduceMotion: ReduceMotion.Never },
  /** Release: springs back up with a hair of bounce. */
  release: { damping: 13, stiffness: 520, mass: 0.6, reduceMotion: ReduceMotion.Never },
  /** Arrivals: cards, bubbles and cups land with a little overshoot. */
  popIn: { damping: 13, stiffness: 240, mass: 0.8, reduceMotion: ReduceMotion.Never },
  /** Sheets slide up and settle without wobbling. */
  sheet: { damping: 28, stiffness: 300, mass: 1, reduceMotion: ReduceMotion.Never },
  /** Rubber stamps slam down hard and settle fast. */
  stamp: { damping: 11, stiffness: 520, mass: 0.9, reduceMotion: ReduceMotion.Never },
  /** Whole-page moves and slow settles (hanging signs, fills). */
  page: { damping: 20, stiffness: 160, mass: 1, reduceMotion: ReduceMotion.Never },
} as const satisfies Record<string, WithSpringConfig>;

export type SpringName = keyof typeof spring;

/** Timings: fades (also the reduced-motion stand-in for movement) and clocks. */
export const timing = {
  /** The reduced-motion replacement for an arrival. */
  fade: { duration: 180, easing: Easing.out(Easing.quad), reduceMotion: ReduceMotion.Never },
  /** Quick exits. */
  out: { duration: 140, easing: Easing.in(Easing.quad), reduceMotion: ReduceMotion.Never },
  /** One second of a clock, linear so time looks even. */
  tick: { duration: 1000, easing: Easing.linear, reduceMotion: ReduceMotion.Never },
  /** Chalk being drawn. */
  draw: { duration: 260, easing: Easing.out(Easing.cubic), reduceMotion: ReduceMotion.Never },
} as const satisfies Record<string, WithTimingConfig>;

/** Ambient scene loops, in ms (design system, Motion). Off under reduced motion. */
export const ambient = {
  wheelTurn: 40_000,
  bulbBlink: 2_300,
  tailFlick: 3_200,
  /** Steam over a full cha glass, coil smoke. */
  steam: 2_600,
} as const;

/** How far keys and cards sink, and how long to wait between staggered arrivals. */
export const stagger = 70;
