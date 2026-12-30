/**
 * Press surfaces for home, built on the shared @tamasha/ui `usePress`: the face
 * sinks on touch-down within a frame, springs back on release and fires a
 * light haptic, all on the UI thread.
 */
import { a11yPress, PRESS_TOUCH_ACTION, usePress, type HapticKind, type PressHitSlop } from '@tamasha/ui';
import type { ReactNode } from 'react';
import type { AccessibilityRole, StyleProp, ViewStyle } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

export interface PressProps {
  onPress: () => void;
  label: string;
  role?: AccessibilityRole;
  selected?: boolean;
  checked?: boolean;
  /** How far the face sinks, px. Default 5 (design system). 0 for invisible tap zones. */
  sink?: number;
  haptic?: HapticKind | 'none';
  /** Touch area past the face, in board units (home is drawn on a board scaled to the phone). */
  hitSlop?: PressHitSlop;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}

/** A press surface that sinks and springs back. Children are the face. */
export function Press({ onPress, label, role = 'button', selected, checked, sink = 5, haptic, hitSlop, style, children }: PressProps) {
  const { gesture, progress } = usePress({ onPress, haptic, hitSlop });
  const face = useAnimatedStyle(() => ({ transform: [{ translateY: progress.value * sink }] }));
  return (
    <GestureDetector gesture={gesture} touchAction={PRESS_TOUCH_ACTION}>
      <Animated.View {...a11yPress({ label, role, selected, checked, onPress })} style={[style, face]}>
        {children}
      </Animated.View>
    </GestureDetector>
  );
}
