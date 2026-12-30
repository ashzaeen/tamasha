/**
 * The one press behaviour every tappable thing shares. Runs on the UI thread:
 * the surface sinks on touch-down within a frame, springs back on release,
 * and fires a light haptic. Components animate their own faces from
 * `progress` (0 up, 1 fully pressed).
 */
import type { AccessibilityActionEvent, AccessibilityRole, AccessibilityState } from 'react-native';
import { useTapGesture } from 'react-native-gesture-handler';
import { useSharedValue, withSpring, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { fireHaptic, type HapticKind } from './haptics';
import { spring } from './motion';

export interface PressOptions {
  onPress?: (() => void) | undefined;
  disabled?: boolean | undefined;
  /** Haptic on touch-down. Default 'tap'. */
  haptic?: HapticKind | 'none' | undefined;
  /**
   * Grows the touch area past the visible face without moving anything, for
   * surfaces drawn smaller than 44px or scaled down with a board.
   */
  hitSlop?: PressHitSlop | undefined;
}

/** Extra touch area: px on every side, or per side. */
export type PressHitSlop = number | { top?: number; bottom?: number; left?: number; right?: number };

export interface A11yPressProps {
  accessible: true;
  accessibilityRole: AccessibilityRole;
  accessibilityLabel?: string | undefined;
  accessibilityHint?: string | undefined;
  accessibilityState: AccessibilityState;
  accessibilityActions: { name: 'activate' }[];
  onAccessibilityAction: (e: AccessibilityActionEvent) => void;
}

export function usePress({ onPress, disabled, haptic = 'tap', hitSlop }: PressOptions) {
  const progress = useSharedValue(0);
  const gesture = useTapGesture({
    enabled: !disabled && !!onPress,
    // A slow, deliberate press still counts; moving away cancels.
    maxDuration: 30_000,
    maxDistance: 24,
    hitSlop,
    onBegin: () => {
      'worklet';
      progress.value = withSpring(1, spring.press);
      if (haptic !== 'none') scheduleOnRN(fireHaptic, haptic);
    },
    onActivate: () => {
      'worklet';
      if (onPress) scheduleOnRN(onPress);
    },
    onFinalize: () => {
      'worklet';
      progress.value = withSpring(0, spring.release);
    },
  });
  return { gesture, progress };
}

/** Screen-reader props for a press surface (TalkBack and VoiceOver "activate"). */
export function a11yPress(opts: {
  label?: string | undefined;
  hint?: string | undefined;
  role?: AccessibilityRole | undefined;
  disabled?: boolean | undefined;
  selected?: boolean | undefined;
  checked?: boolean | undefined;
  onPress?: (() => void) | undefined;
}): A11yPressProps {
  const state: AccessibilityState = { disabled: !!opts.disabled };
  if (opts.selected !== undefined) state.selected = opts.selected;
  if (opts.checked !== undefined) state.checked = opts.checked;
  return {
    accessible: true,
    accessibilityRole: opts.role ?? 'button',
    accessibilityLabel: opts.label,
    accessibilityHint: opts.hint,
    accessibilityState: state,
    accessibilityActions: [{ name: 'activate' }],
    onAccessibilityAction: (e) => {
      if (e.nativeEvent.actionName === 'activate' && !opts.disabled) opts.onPress?.();
    },
  };
}

export type PressProgress = SharedValue<number>;
