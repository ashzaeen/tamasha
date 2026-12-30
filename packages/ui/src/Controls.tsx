import { useEffect, type ReactNode } from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  interpolate,
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { spring, timing } from './motion';
import { a11yPress, PRESS_TOUCH_ACTION, usePress } from './press';
import { colors, drop, minTap, pressSink, radius, space, stroke, type } from './tokens';

const c = colors('blackout');

const SLOT_H = 48;
const ROCKER_H = 18;
/** How far the rocker travels inside the slot (slot minus borders, padding and rocker). */
const TRAVEL = SLOT_H - stroke.control * 2 - 3 * 2 - ROCKER_H;

export interface SwitchPlateProps {
  value: boolean;
  onValueChange: (next: boolean) => void;
  /** Full words for each state, so state never rests on colour: "Family on" / "Family off". */
  labelOn: string;
  labelOff: string;
  disabled?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

/**
 * A Dhaka switch plate. The rocker sits up (teal) for on and down (sindoor)
 * for off, and the words under it say the same (design system, Controls).
 */
export function SwitchPlate({ value, onValueChange, labelOn, labelOff, disabled, accessibilityLabel, style }: SwitchPlateProps) {
  const reduced = useReducedMotion();
  const on = useSharedValue(value ? 1 : 0);
  useEffect(() => {
    on.value = reduced ? withTiming(value ? 1 : 0, timing.fade) : withSpring(value ? 1 : 0, spring.release);
  }, [value, reduced, on]);
  const toggle = () => onValueChange(!value);
  const { gesture, progress } = usePress({ onPress: toggle, disabled, haptic: 'select' });
  const plate = useAnimatedStyle(() => ({ transform: [{ translateY: progress.value * pressSink }] }));
  const rocker = useAnimatedStyle(() => ({
    transform: [{ translateY: (1 - on.value) * TRAVEL }],
    backgroundColor: interpolateColor(on.value, [0.35, 0.65], [c.sindoor, c.teal]),
  }));
  const label = value ? labelOn : labelOff;
  return (
    <GestureDetector gesture={gesture} touchAction={PRESS_TOUCH_ACTION}>
      <Animated.View
        {...a11yPress({ label: accessibilityLabel ?? label, role: 'switch', checked: value, disabled, onPress: toggle })}
        style={[styles.plateHit, disabled && styles.disabled, style]}
      >
        <View style={styles.plateDrop} />
        <Animated.View style={[styles.plate, plate]}>
          <View style={styles.slot}>
            <Animated.View style={[styles.rocker, rocker]} />
          </View>
          <Text style={styles.plateLabel} numberOfLines={2}>
            {label}
          </Text>
        </Animated.View>
      </Animated.View>
    </GestureDetector>
  );
}

export interface ChipProps {
  label: string;
  /** Without onPress a chip is a plain tag (season, player count). */
  onPress?: () => void;
  /** For filters and choices. Unselected chips are outlined, selected ones teal. */
  selected?: boolean;
  disabled?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

/** Small teal pill for seasons, filters and player counts. The tap area is 44px tall even though the pill is not. */
export function Chip({ label, onPress, selected = true, disabled, accessibilityLabel, style }: ChipProps) {
  const reduced = useReducedMotion();
  const sel = useSharedValue(selected ? 1 : 0);
  useEffect(() => {
    sel.value = withTiming(selected ? 1 : 0, timing.fade);
  }, [selected, sel]);
  const { gesture, progress } = usePress({ onPress, disabled, haptic: 'select' });
  const pill = useAnimatedStyle(() => ({
    transform: [{ scale: reduced ? 1 : interpolate(progress.value, [0, 1], [1, 0.92]) }],
    backgroundColor: interpolateColor(sel.value, [0, 1], [c.wall, c.teal]),
    borderColor: interpolateColor(sel.value, [0, 1], [c.paper, c.ink]),
  }));
  const text = useAnimatedStyle(() => ({ color: interpolateColor(sel.value, [0, 1], [c.paper, c.ink]) }));
  const pillView = (
    <Animated.View style={[styles.pill, pill]}>
      <Animated.Text style={[styles.chipText, text]} numberOfLines={1}>
        {label}
      </Animated.Text>
    </Animated.View>
  );
  if (!onPress) {
    return (
      <View accessible accessibilityLabel={accessibilityLabel ?? label} style={[styles.chipHit, style]}>
        {pillView}
      </View>
    );
  }
  return (
    <GestureDetector gesture={gesture} touchAction={PRESS_TOUCH_ACTION}>
      <Animated.View
        {...a11yPress({ label: accessibilityLabel ?? label, selected, disabled, onPress })}
        style={[styles.chipHit, disabled && styles.disabled, style]}
      >
        {pillView}
      </Animated.View>
    </GestureDetector>
  );
}

/** Lays chips out in a wrapping row with the right gaps. */
export function ChipRow({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.chipRow, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  disabled: { opacity: 0.45 },
  plateHit: { width: 96, paddingBottom: drop.paste },
  plateDrop: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: drop.paste,
    bottom: 0,
    borderRadius: radius.switch,
    backgroundColor: c.ink,
  },
  plate: {
    backgroundColor: c.paper,
    borderWidth: stroke.control,
    borderColor: c.ink,
    borderRadius: radius.switch,
    paddingVertical: space[3] - 2,
    paddingHorizontal: space[1] + 2,
    alignItems: 'center',
    gap: space[2] - 2,
    minHeight: minTap,
  },
  slot: {
    width: 34,
    height: SLOT_H,
    borderWidth: stroke.control,
    borderColor: c.ink,
    borderRadius: radius.small + 3,
    backgroundColor: c.paperBright,
    padding: 3,
  },
  rocker: { height: ROCKER_H, borderRadius: radius.small - 2, borderWidth: stroke.detail, borderColor: c.ink },
  plateLabel: { ...type.label, color: c.ink, textAlign: 'center' },
  chipHit: { minHeight: minTap, minWidth: minTap, justifyContent: 'center', alignItems: 'center' },
  pill: {
    borderWidth: stroke.detail,
    borderRadius: radius.round,
    paddingVertical: 3,
    paddingHorizontal: space[3],
  },
  chipText: { ...type.label },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', columnGap: space[2], alignItems: 'center' },
});
