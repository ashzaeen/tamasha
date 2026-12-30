import { useState } from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { GestureDetector, useLongPressGesture } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  interpolate,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { KeyIcon, type KeyIconName } from './art/KeyIcon';
import { fireHaptic } from './haptics';
import { spring } from './motion';
import { a11yPress, PRESS_TOUCH_ACTION, usePress } from './press';
import { colors, drop, minTap, pressSink, radius, space, stroke, type } from './tokens';

export type KeyVariant = 'primary' | 'start' | 'ready' | 'quiet';

export interface KeyProps {
  label: string;
  onPress: () => void;
  /** primary (marigold): the next step, one per screen. start (sindoor): begins a round. ready (teal): confirms. quiet (dashed): back out. */
  variant?: KeyVariant;
  /** wide: the big bottom key of a working screen. */
  size?: 'normal' | 'wide';
  disabled?: boolean;
  /** Spoken label when it differs from the visible one. */
  accessibilityLabel?: string;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
}

const c = colors('blackout');

const fill: Record<KeyVariant, { bg: string; fg: string }> = {
  primary: { bg: c.marigold, fg: c.ink },
  start: { bg: c.sindoor, fg: c.paperBright },
  ready: { bg: c.teal, fg: c.ink },
  quiet: { bg: 'transparent', fg: c.paper },
};

/** A chunky key with an ink border and a hard drop. Pressing sinks it 5px (design system, Buttons). */
export function Key({
  label,
  onPress,
  variant = 'primary',
  size = 'normal',
  disabled,
  accessibilityLabel,
  accessibilityHint,
  style,
}: KeyProps) {
  const { bg, fg } = fill[variant];
  const quiet = variant === 'quiet';
  const { gesture, progress } = usePress({ onPress, disabled });
  const face = useAnimatedStyle(() => ({
    transform: [{ translateY: progress.value * pressSink }],
    opacity: quiet ? 1 - progress.value * 0.35 : 1,
  }));
  return (
    <GestureDetector gesture={gesture} touchAction={PRESS_TOUCH_ACTION}>
      <Animated.View
        {...a11yPress({ label: accessibilityLabel ?? label, hint: accessibilityHint, disabled, onPress })}
        style={[styles.hit, disabled && styles.disabled, style]}
      >
        {!quiet && <View style={styles.drop} />}
        <Animated.View
          style={[
            styles.face,
            size === 'wide' && styles.faceWide,
            quiet ? styles.quiet : { backgroundColor: disabled ? c.textMuted : bg },
            face,
          ]}
        >
          <Text style={[size === 'wide' ? styles.labelWide : type.key, { color: disabled && !quiet ? c.ink : fg }]} numberOfLines={2}>
            {label}
          </Text>
        </Animated.View>
      </Animated.View>
    </GestureDetector>
  );
}

export interface IconKeyProps {
  icon: KeyIconName;
  /** Always required: an icon key has no visible words. */
  accessibilityLabel: string;
  onPress: () => void;
  /** paper: on walls and sheets. dark: on the night sky (home top bar). */
  tone?: 'paper' | 'dark';
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** 48px square key for packs, settings, back and close. */
export function IconKey({ icon, accessibilityLabel, onPress, tone = 'paper', disabled, style }: IconKeyProps) {
  const { gesture, progress } = usePress({ onPress, disabled });
  const dark = tone === 'dark';
  const face = useAnimatedStyle(() => ({ transform: [{ translateY: progress.value * pressSink }] }));
  return (
    <GestureDetector gesture={gesture} touchAction={PRESS_TOUCH_ACTION}>
      <Animated.View
        {...a11yPress({ label: accessibilityLabel, disabled, onPress })}
        style={[styles.iconHit, disabled && styles.disabled, style]}
      >
        <View style={[styles.drop, styles.iconDrop]} />
        <Animated.View
          style={[
            styles.iconFace,
            dark ? { backgroundColor: c.night, borderColor: c.paper } : { backgroundColor: c.paper },
            face,
          ]}
        >
          <KeyIcon name={icon} color={dark ? c.paper : c.ink} />
        </Animated.View>
      </Animated.View>
    </GestureDetector>
  );
}

export interface HoldKeyProps {
  /** Before and during the hold, e.g. "ধরে রাখো, দেখো". */
  label: string;
  /** Shown while the secret is open, e.g. "ছাড়লেই লুকাবে". */
  heldLabel?: string;
  /** Fires once the hold completes: show the secret. */
  onReveal: () => void;
  /** Fires the moment the finger lifts after a reveal: hide it. */
  onHide: () => void;
  /** How long to hold before the reveal, ms. */
  holdMs?: number;
  disabled?: boolean;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
}

/**
 * "Hold to see" key for secrets. A deeper marigold fills the face while the
 * finger stays down; at the end the secret opens with a firm haptic. Lifting
 * hides it instantly. Screen readers get a plain toggle instead.
 */
export function HoldKey({
  label,
  heldLabel,
  onReveal,
  onHide,
  holdMs = 450,
  disabled,
  accessibilityLabel,
  accessibilityHint,
  style,
}: HoldKeyProps) {
  const pressed = useSharedValue(0);
  const fillUp = useSharedValue(0);
  const [open, setOpen] = useState(false);
  const reveal = () => {
    setOpen(true);
    onReveal();
  };
  const hide = () => {
    setOpen(false);
    onHide();
  };
  const gesture = useLongPressGesture({
    enabled: !disabled,
    minDuration: holdMs,
    maxDistance: 60,
    // Web: a hold that starts on the key still lets the page scroll (see usePress).
    // @ts-expect-error touchAction is an internal gesture config key
    touchAction: PRESS_TOUCH_ACTION,
    onBegin: () => {
      'worklet';
      pressed.value = withSpring(1, spring.press);
      fillUp.value = withTiming(1, { duration: holdMs, easing: Easing.linear, reduceMotion: ReduceMotion.Never });
      scheduleOnRN(fireHaptic, 'tap');
    },
    onActivate: () => {
      'worklet';
      scheduleOnRN(fireHaptic, 'reveal');
      scheduleOnRN(reveal);
    },
    onFinalize: (e) => {
      'worklet';
      pressed.value = withSpring(0, spring.release);
      fillUp.value = withTiming(0, { duration: 90, reduceMotion: ReduceMotion.Never });
      if (!e.canceled) scheduleOnRN(hide);
    },
  });
  const face = useAnimatedStyle(() => ({ transform: [{ translateY: pressed.value * pressSink }] }));
  const bar = useAnimatedStyle(() => ({
    transform: [{ scaleX: fillUp.value }],
    opacity: interpolate(fillUp.value, [0, 0.05], [0, 1]),
  }));
  // Screen readers cannot hold: "activate" toggles the secret open and shut.
  const toggle = () => (open ? hide() : reveal());
  return (
    <GestureDetector gesture={gesture} touchAction={PRESS_TOUCH_ACTION}>
      <Animated.View
        {...a11yPress({
          label: accessibilityLabel ?? label,
          hint: accessibilityHint,
          disabled,
          onPress: toggle,
        })}
        accessibilityState={{ disabled: !!disabled, expanded: open }}
        style={[styles.hit, disabled && styles.disabled, style]}
      >
        <View style={styles.drop} />
        <Animated.View style={[styles.face, styles.faceWide, { backgroundColor: c.marigold }, face]}>
          <Animated.View style={[styles.holdBar, bar]} />
          <Text style={[styles.labelWide, { color: c.ink }]} numberOfLines={2}>
            {open && heldLabel ? heldLabel : label}
          </Text>
        </Animated.View>
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  hit: { minHeight: minTap + drop.paste, alignSelf: 'stretch', paddingBottom: drop.paste },
  // Disabled keys go flat grey-lilac: the label still reads, nothing invites a press.
  disabled: { opacity: 0.6 },
  drop: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: drop.paste,
    bottom: 0,
    backgroundColor: c.ink,
    borderRadius: radius.switch,
  },
  face: {
    minHeight: minTap + space[3],
    paddingHorizontal: space[3],
    paddingVertical: space[2],
    borderWidth: stroke.control,
    borderColor: c.ink,
    borderRadius: radius.switch,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  faceWide: { minHeight: minTap + space[5] },
  quiet: { borderWidth: 2, borderStyle: 'dashed', borderColor: c.paper, backgroundColor: 'transparent' },
  labelWide: { ...type.key, fontSize: 25, lineHeight: 31, textAlign: 'center' },
  holdBar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: '100%',
    backgroundColor: c.marigoldDeep,
    transformOrigin: 'left',
  },
  iconHit: { width: minTap + 4, height: minTap + 4 + drop.lift, paddingBottom: drop.lift },
  iconDrop: { top: drop.lift, borderRadius: radius.switch - 4 },
  iconFace: {
    flex: 1,
    borderWidth: stroke.control,
    borderColor: c.ink,
    borderRadius: radius.switch - 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
