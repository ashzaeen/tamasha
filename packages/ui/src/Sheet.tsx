import { useEffect, useState, type ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, Text, useWindowDimensions, View, type StyleProp, type ViewStyle } from 'react-native';
import { GestureDetector, GestureHandlerRootView, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';
import { Tape } from './art/Paper';
import { spring, timing } from './motion';
import { colors, drop, radius, space, stroke, type } from './tokens';

const c = colors('blackout');

export interface SheetProps {
  visible: boolean;
  /** Called when the player backs out: drag down, tap the dimmed wall or the system back. */
  onClose: () => void;
  title?: string;
  children: ReactNode;
  /** Spoken label for the dimmed wall behind the sheet, e.g. "বন্ধ করো" / "Close". */
  closeLabel: string;
  /** Set false for confirmations that must be answered. */
  dismissible?: boolean;
  style?: StyleProp<ViewStyle>;
}

/**
 * Fresh cream paper over the wall, taped at the top (design system, Sheet).
 * Slides up and settles; drag it down to put it away. Under reduced motion it
 * fades instead.
 */
export function Sheet({ visible, onClose, title, children, closeLabel, dismissible = true, style }: SheetProps) {
  const { height } = useWindowDimensions();
  const reduced = useReducedMotion();
  const [mounted, setMounted] = useState(visible);
  const y = useSharedValue(height);
  const shown = useSharedValue(0);

  useEffect(() => {
    if (visible) setMounted(true);
  }, [visible]);

  useEffect(() => {
    if (!mounted) return;
    if (visible) {
      shown.value = withTiming(1, timing.fade);
      if (reduced) y.value = 0;
      else {
        y.value = height * 0.6;
        y.value = withSpring(0, spring.sheet);
      }
    } else {
      const done = (finished?: boolean) => {
        'worklet';
        if (finished) scheduleOnRN(setMounted, false);
      };
      shown.value = withTiming(0, timing.out, reduced ? done : undefined);
      if (!reduced) y.value = withSpring(height * 0.7, { ...spring.sheet, overshootClamping: true }, done);
    }
  }, [visible, mounted, reduced, height, y, shown]);

  const pan = usePanGesture({
    enabled: dismissible,
    activeOffsetY: 8,
    failOffsetX: [-20, 20],
    onUpdate: (e) => {
      'worklet';
      // Rubber band upward, follow the finger downward.
      y.value = e.translationY > 0 ? e.translationY : e.translationY * 0.15;
    },
    onDeactivate: (e) => {
      'worklet';
      if (e.translationY > 120 || e.velocityY > 900) scheduleOnRN(onClose);
      else y.value = withSpring(0, { ...spring.sheet, velocity: e.velocityY });
    },
  });

  const scrim = useAnimatedStyle(() => ({ opacity: shown.value * 0.62 }));
  const paper = useAnimatedStyle(() => ({
    opacity: reduced ? shown.value : 1,
    transform: [
      { translateY: y.value },
      // A paper sheet tips a hair as it is dragged.
      { rotate: `${interpolate(y.value, [0, 300], [0, -1.2], 'clamp')}deg` },
    ],
  }));

  const insets = useSafeAreaInsets();
  if (!mounted) return null;
  return (
    <Modal transparent visible animationType="none" statusBarTranslucent navigationBarTranslucent onRequestClose={dismissible ? onClose : () => {}}>
      <GestureHandlerRootView style={styles.fill}>
        <Animated.View style={[StyleSheet.absoluteFill, styles.scrim, scrim]}>
          <Pressable
            style={styles.fill}
            onPress={dismissible ? onClose : undefined}
            accessibilityRole="button"
            accessibilityLabel={closeLabel}
            disabled={!dismissible}
          />
        </Animated.View>
        <View style={styles.bottom} pointerEvents="box-none">
          <GestureDetector gesture={pan}>
            <Animated.View
              accessibilityViewIsModal
              style={[styles.sheetWrap, { paddingBottom: Math.max(insets.bottom, space[4]) }, paper]}
            >
              <View style={styles.paper}>
                <View style={styles.drop} />
                <View style={[styles.sheet, style]}>
                  {title ? (
                    <Text accessibilityRole="header" style={styles.title}>
                      {title}
                    </Text>
                  ) : null}
                  {children}
                </View>
              </View>
              <Tape style={styles.tape} />
            </Animated.View>
          </GestureDetector>
        </View>
      </GestureHandlerRootView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  scrim: { backgroundColor: c.ink },
  bottom: { flex: 1, justifyContent: 'flex-end', paddingHorizontal: space[3] },
  paper: { paddingBottom: drop.paste },
  sheetWrap: { paddingTop: space[3], width: '100%', maxWidth: 520, alignSelf: 'center' },
  drop: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: drop.paste,
    bottom: 0,
    borderRadius: radius.card,
    backgroundColor: c.ink,
  },
  sheet: {
    backgroundColor: c.paper,
    borderWidth: stroke.control,
    borderColor: c.ink,
    borderRadius: radius.card,
    paddingTop: space[5] + 4,
    paddingHorizontal: space[5] - 4,
    paddingBottom: space[5],
    gap: space[4] - 2,
  },
  title: { ...type.title, color: c.ink },
  tape: { position: 'absolute', top: 0, alignSelf: 'center' },
});
