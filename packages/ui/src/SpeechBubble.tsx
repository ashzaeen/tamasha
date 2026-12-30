import { useEffect } from 'react';
import { StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSpring, withTiming } from 'react-native-reanimated';
import { spring, timing } from './motion';
import { colors, drop, radius, space, type } from './tokens';

const c = colors('blackout');

/** Which corner points at the speaker. */
export type BubbleTail = 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';

export interface SpeechBubbleProps {
  /** One short line, two at most. */
  text: string;
  tail?: BubbleTail;
  /** Animate in and out. Default true. */
  visible?: boolean;
  /** Wait before popping in, ms (for a crow that speaks after landing). */
  delay?: number;
  /** Toasts and errors announce themselves to screen readers. */
  live?: boolean;
  style?: StyleProp<ViewStyle>;
}

const corner = 4;
const tailRadius: Record<BubbleTail, ViewStyle> = {
  'bottom-right': { borderBottomRightRadius: corner },
  'bottom-left': { borderBottomLeftRadius: corner },
  'top-right': { borderTopRightRadius: corner },
  'top-left': { borderTopLeftRadius: corner },
};
const origin: Record<BubbleTail, string> = {
  'bottom-right': 'right bottom',
  'bottom-left': 'left bottom',
  'top-right': 'right top',
  'top-left': 'left top',
};

/**
 * The only toast, tip and error style. Cream, ink border, one square corner
 * pointing at the speaker, hard 4px drop. Pops out of that corner.
 */
export function SpeechBubble({ text, tail = 'bottom-right', visible = true, delay = 0, live, style }: SpeechBubbleProps) {
  const reduced = useReducedMotion();
  const shown = useSharedValue(0);
  useEffect(() => {
    if (visible) shown.value = withDelay(delay, reduced ? withTiming(1, timing.fade) : withSpring(1, spring.popIn));
    else shown.value = withTiming(0, timing.out);
  }, [visible, delay, reduced, shown]);
  const anim = useAnimatedStyle(() => ({
    opacity: Math.min(1, shown.value * 1.6),
    transform: reduced ? [] : [{ scale: 0.4 + 0.6 * shown.value }, { rotate: `${(1 - shown.value) * (tail.endsWith('right') ? 8 : -8)}deg` }],
  }));
  return (
    <Animated.View
      accessible
      accessibilityRole="text"
      accessibilityLiveRegion={live ? 'polite' : 'none'}
      accessibilityLabel={text}
      style={[styles.wrap, { transformOrigin: origin[tail] }, anim, style]}
    >
      <Animated.View style={[styles.drop, tailRadius[tail]]} />
      <Animated.View style={[styles.bubble, tailRadius[tail]]}>
        <Text style={styles.text} numberOfLines={2}>
          {text}
        </Text>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { maxWidth: 240, alignSelf: 'flex-start', paddingBottom: drop.lift },
  drop: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: drop.lift,
    bottom: 0,
    backgroundColor: c.ink,
    borderRadius: radius.switch,
  },
  bubble: {
    backgroundColor: c.paper,
    borderWidth: 2.5,
    borderColor: c.ink,
    borderRadius: radius.switch,
    paddingVertical: space[2],
    paddingHorizontal: space[3] + 2,
  },
  text: { ...type.body, color: c.ink },
});
