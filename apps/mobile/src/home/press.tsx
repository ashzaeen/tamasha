/**
 * One press behaviour for everything tappable on home, on the UI thread: the
 * surface sinks on touch-down within a frame, springs back on release and
 * fires a light haptic. Faces animate from `progress` (0 up, 1 pressed).
 * TODO(ui): replace with @tamasha/ui `usePress` / `a11yPress` when they land.
 */
import type { ReactNode } from 'react';
import type { AccessibilityRole, AccessibilityState, StyleProp, ViewStyle } from 'react-native';
import { GestureDetector, useTapGesture } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { fireHaptic, spring, type HapticKind } from './motion';

export function usePress({
  onPress,
  haptic = 'tap',
  hitSlop,
}: {
  onPress?: () => void;
  haptic?: HapticKind | 'none';
  /** Extra touch area around a small face, px per side, to reach the 44px minimum. */
  hitSlop?: number;
}) {
  const progress = useSharedValue(0);
  const gesture = useTapGesture({
    enabled: !!onPress,
    maxDuration: 30_000,
    maxDistance: 24,
    hitSlop: hitSlop ?? 0,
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

export interface PressableProps {
  onPress: () => void;
  label: string;
  role?: AccessibilityRole;
  state?: AccessibilityState;
  /** How far the face sinks, px. Default 5 (design system). 0 for invisible tap zones. */
  sink?: number;
  haptic?: HapticKind | 'none';
  /** Extra touch area per side, px, so small faces still get a 44px target. */
  hitSlop?: number;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}

/** A press surface that sinks and springs back. Children are the face. */
export function Press({ onPress, label, role = 'button', state, sink = 5, haptic, hitSlop, style, children }: PressableProps) {
  const { gesture, progress } = usePress({ onPress, haptic, hitSlop });
  const face = useAnimatedStyle(() => ({ transform: [{ translateY: progress.value * sink }] }));
  return (
    <GestureDetector gesture={gesture}>
      <Animated.View
        accessible
        accessibilityRole={role}
        accessibilityLabel={label}
        accessibilityState={state}
        accessibilityActions={[{ name: 'activate' }]}
        onAccessibilityAction={(e) => {
          if (e.nativeEvent.actionName === 'activate') onPress();
        }}
        style={[style, face]}
      >
        {children}
      </Animated.View>
    </GestureDetector>
  );
}
