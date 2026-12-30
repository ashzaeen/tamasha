/**
 * The one press behaviour every tappable thing shares. Runs on the UI thread:
 * the surface sinks on touch-down within a frame, springs back on release,
 * and fires a light haptic. Components animate their own faces from
 * `progress` (0 up, 1 fully pressed).
 */
import type { AccessibilityActionEvent, AccessibilityRole, AccessibilityState } from 'react-native';
import { useTapGesture } from 'react-native-gesture-handler';
import { useSharedValue, withDelay, withSequence, withSpring, withTiming, type SharedValue } from 'react-native-reanimated';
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

/**
 * Scroll or tap: a finger that lands on a key and moves is scrolling, so the
 * surface waits this long before it sinks. A scroll declares itself first and
 * the key never flinches; a real press still sinks well inside a blink.
 */
export const PRESS_DELAY_MS = 60;
/** Movement past this many px turns a press into a scroll (about the platform touch slop). */
export const PRESS_SLOP = 10;
/**
 * Web: pass as `touchAction` on every GestureDetector around a press, so the
 * browser still pans the page when a finger starts on a key (the default,
 * 'none', froze scrolling over every card and key).
 */
export const PRESS_TOUCH_ACTION = 'manipulation' as const;
/** A tap shorter than PRESS_DELAY_MS still shows a full sink before it springs back. */
const QUICK_SINK_MS = 70;

export function usePress({ onPress, disabled, haptic = 'tap', hitSlop }: PressOptions) {
  const progress = useSharedValue(0);
  const gesture = useTapGesture({
    enabled: !disabled && !!onPress,
    // A slow, deliberate press still counts; moving past the slop is a scroll and cancels.
    maxDuration: 30_000,
    maxDistance: PRESS_SLOP,
    hitSlop,
    // Web: also in the config, because gesture handler 3 resets a handler's config
    // (and the detector's touchAction with it) whenever the config changes. An
    // internal key the public types leave out. No spread: the worklets plugin forbids it.
    // @ts-expect-error touchAction is an internal gesture config key
    touchAction: PRESS_TOUCH_ACTION,
    onBegin: () => {
      'worklet';
      progress.value = withDelay(PRESS_DELAY_MS, withSpring(1, spring.press));
    },
    onActivate: () => {
      'worklet';
      // The tick confirms a press, so a scroll that starts on a key stays silent.
      if (haptic !== 'none') scheduleOnRN(fireHaptic, haptic);
      if (onPress) scheduleOnRN(onPress);
    },
    onFinalize: (e) => {
      'worklet';
      progress.value =
        !e.canceled && progress.value < 0.5
          ? withSequence(withTiming(1, { duration: QUICK_SINK_MS }), withSpring(0, spring.release))
          : withSpring(0, spring.release);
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
