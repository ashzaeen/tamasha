/**
 * Haptics helper. A light tick on key presses, firmer ones on stamps and
 * reveals. Haptics are never the only signal: browsers and many iPhones (in
 * the browser) have none, so every call is fire-and-forget and may do nothing.
 */
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

let enabled = true;

/** Turn haptics off app-wide (for a future Settings switch). */
export function setHapticsEnabled(on: boolean) {
  enabled = on;
}

function run(fn: () => Promise<void>) {
  if (!enabled || Platform.OS === 'web') return;
  fn().catch(() => {});
}

export type HapticKind = 'tap' | 'select' | 'stamp' | 'reveal' | 'success' | 'warn';

export const haptic: Record<HapticKind, () => void> = {
  /** Key press. */
  tap: () => run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)),
  /** Switches, chips and picks. */
  select: () => run(() => Haptics.selectionAsync()),
  /** A rubber stamp lands. */
  stamp: () => run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)),
  /** A secret is revealed (hold-to-see). */
  reveal: () => run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)),
  /** A round is won, the current comes back. */
  success: () => run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)),
  /** Time is nearly up, or something went wrong. */
  warn: () => run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning)),
};

/** Call from a worklet through scheduleOnRN: `scheduleOnRN(fireHaptic, 'tap')`. */
export function fireHaptic(kind: HapticKind) {
  haptic[kind]();
}
