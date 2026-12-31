import { useEffect, type ReactNode } from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  cancelAnimation,
  Easing,
  ReduceMotion,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Ellipse, Path } from 'react-native-svg';
import { art } from './art/palette';
import { Avatar, isAvatarId } from './Avatar';
import { ambient, spring, timing } from './motion';
import { a11yPress, PRESS_TOUCH_ACTION, usePress } from './press';
import { colors, pressSink, space, stroke, type } from './tokens';

const c = colors('blackout');
const AnimatedPath = Animated.createAnimatedComponent(Path);

// The glass, in its 58x66 drawing: rim from x 8..50 at y 8, base 15..43 at y 62.
const TOP = 8;
const BOTTOM = 60;
const FULL = 14;
/** The avatar badge on a cup (DECISIONS #38): small enough to sit beside the glass. */
const AVATAR_BADGE = 26;
const GLASS = 'M8 8H50L43 62H15Z';

function liquidPath(fill: number, wobble: number) {
  'worklet';
  const f = Math.max(0, Math.min(1, fill));
  const y = BOTTOM - f * (BOTTOM - FULL);
  const k = (y - TOP) / 54;
  const l = 8 + 7 * k + 1.6;
  const r = 50 - 7 * k - 1.6;
  const mid = (l + r) / 2;
  if (f <= 0.001) return 'M0 0Z';
  // A soft meniscus that sways when the level changes.
  return `M${l} ${y}Q${mid} ${y + wobble} ${r} ${y}L42 ${BOTTOM}H16Z`;
}

export interface PlayerCupProps {
  /** The player's name. Stays on the device. */
  name: string;
  /** 0..1: how full the glass is (their score against the leader or target). */
  fill: number;
  /** The same thing in words: "এগিয়ে", "ready", "পিছে". Never colour alone. */
  status?: string;
  /** For votes and picks. */
  onPress?: () => void;
  selected?: boolean;
  disabled?: boolean;
  accessibilityLabel?: string;
  /** Wait before landing, ms. */
  enterDelay?: number;
  /** Avatar id (DECISIONS #38): a small badge beside the glass. Unknown ids are ignored. */
  avatar?: string;
  style?: StyleProp<ViewStyle>;
}

/**
 * A player as a glass of cha (design system, PlayerCups). It fills as they
 * score and steams when full. As a choice in a vote it lifts onto a marigold
 * saucer when picked.
 */
export function PlayerCup({ name, fill, status, onPress, selected = false, disabled, accessibilityLabel, enterDelay = 0, avatar, style }: PlayerCupProps) {
  const reduced = useReducedMotion();
  const level = useSharedValue(reduced ? fill : 0);
  const wobble = useSharedValue(0);
  const steam = useSharedValue(0);
  const pick = useSharedValue(selected ? 1 : 0);
  const arrive = useSharedValue(0);
  const { gesture, progress } = usePress({ onPress, disabled, haptic: 'select' });

  useEffect(() => {
    arrive.value = withDelay(enterDelay, reduced ? withTiming(1, timing.fade) : withSpring(1, spring.popIn));
  }, [arrive, enterDelay, reduced]);

  useEffect(() => {
    if (reduced) {
      level.value = withTiming(fill, timing.fade);
      return;
    }
    level.value = withSpring(fill, spring.page);
    // The surface tips toward the pour, then settles.
    wobble.value = slosh(fill);
  }, [fill, reduced, level, wobble]);

  useEffect(() => {
    pick.value = reduced ? withTiming(selected ? 1 : 0, timing.fade) : withSpring(selected ? 1 : 0, spring.popIn);
  }, [selected, reduced, pick]);

  const full = fill >= 0.95;
  useEffect(() => {
    if (!full || reduced) {
      cancelAnimation(steam);
      steam.value = 0;
      return;
    }
    steam.value = withRepeat(withTiming(1, { duration: ambient.steam, easing: Easing.linear, reduceMotion: ReduceMotion.Never }), -1);
  }, [full, reduced, steam]);

  const liquid = useAnimatedProps(() => ({ d: liquidPath(level.value, wobble.value) }));
  const wisp = (offset: number) => {
    'worklet';
    const t = (steam.value + offset) % 1;
    return { opacity: full ? (t < 0.2 ? t * 4 : 1 - t) * 0.8 : 0, transform: [{ translateY: -t * 12 }] };
  };
  const steamA = useAnimatedStyle(() => wisp(0));
  const steamB = useAnimatedStyle(() => wisp(0.5));
  const outer = useAnimatedStyle(() => ({
    opacity: Math.min(1, arrive.value * 1.5),
    transform: reduced ? [] : [{ translateY: (1 - arrive.value) * 18 }, { scale: 0.85 + 0.15 * arrive.value }],
  }));
  const glass = useAnimatedStyle(() => ({
    transform: [{ translateY: progress.value * pressSink - (reduced ? 0 : pick.value * 6) }],
  }));
  const saucer = useAnimatedStyle(() => ({ opacity: pick.value, transform: [{ scaleX: 0.6 + 0.4 * pick.value }] }));

  const label = accessibilityLabel ?? (status ? `${name}, ${status}` : name);
  const body = (
    <>
      <View style={styles.glassBox}>
        <Animated.View style={[styles.saucer, saucer]}>
          <Svg width={66} height={14} viewBox="0 0 66 14">
            <Ellipse cx={33} cy={7} rx={31} ry={5.5} fill={c.marigold} stroke={c.ink} strokeWidth={stroke.detail} />
          </Svg>
        </Animated.View>
        <Animated.View style={glass}>
          <Animated.View style={[styles.steam, { left: 22 }, steamA]}>
            <Steam />
          </Animated.View>
          <Animated.View style={[styles.steam, { left: 34 }, steamB]}>
            <Steam />
          </Animated.View>
          <Svg width={64} height={70} viewBox="0 0 58 66">
            <Path d={GLASS} fill={c.paper} stroke={c.ink} strokeWidth={stroke.control} strokeLinejoin="round" />
            <AnimatedPath fill={art.cha} animatedProps={liquid} />
            <Path d="M13 14L18 54" stroke={c.paperBright} strokeOpacity={0.7} strokeWidth={2.5} strokeLinecap="round" />
          </Svg>
        </Animated.View>
        {isAvatarId(avatar) ? <Avatar id={avatar} size={AVATAR_BADGE} style={styles.badge} /> : null}
      </View>
      <Text style={[styles.name, selected && { color: c.marigold }]} numberOfLines={1}>
        {name}
      </Text>
      {status ? (
        <Text style={styles.status} numberOfLines={1}>
          {status}
        </Text>
      ) : null}
    </>
  );

  if (!onPress) {
    return (
      <Animated.View accessible accessibilityLabel={label} style={[styles.cup, outer, style]}>
        {body}
      </Animated.View>
    );
  }
  return (
    <GestureDetector gesture={gesture} touchAction={PRESS_TOUCH_ACTION}>
      <Animated.View {...a11yPress({ label, selected, disabled, onPress })} style={[styles.cup, disabled && styles.disabled, outer, style]}>
        {body}
      </Animated.View>
    </GestureDetector>
  );
}

function slosh(fill: number) {
  // A small kick in the direction of the change; springs back to flat.
  return withSpring(0, { ...spring.release, velocity: fill > 0 ? -40 : 40 });
}

function Steam() {
  return (
    <Svg width={10} height={16} viewBox="0 0 10 16">
      <Path d="M5 15q-4-3 0-7t0-7" stroke={c.paper} strokeWidth={2} strokeLinecap="round" fill="none" />
    </Svg>
  );
}

export interface AddCupProps {
  /** e.g. "যোগ করো" / "add". */
  label: string;
  onPress: () => void;
  /** e.g. "Add a player". */
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

/** An empty glass with a plus: add a player. */
export function AddCup({ label, onPress, accessibilityLabel, style }: AddCupProps) {
  const { gesture, progress } = usePress({ onPress });
  const glass = useAnimatedStyle(() => ({ transform: [{ translateY: progress.value * pressSink }] }));
  return (
    <GestureDetector gesture={gesture} touchAction={PRESS_TOUCH_ACTION}>
      <Animated.View {...a11yPress({ label: accessibilityLabel ?? label, onPress })} style={[styles.cup, style]}>
        <View style={styles.glassBox}>
          <Animated.View style={glass}>
            <Svg width={64} height={70} viewBox="0 0 58 66">
              <Path d={GLASS} fill={c.paper} fillOpacity={0.15} stroke={c.paper} strokeWidth={2.5} strokeDasharray="5 4" strokeLinejoin="round" />
              <Path d="M29 24v22M18 35h22" stroke={c.paper} strokeWidth={3.5} strokeLinecap="round" />
            </Svg>
          </Animated.View>
        </View>
        <Text style={styles.status} numberOfLines={1}>
          {label}
        </Text>
      </Animated.View>
    </GestureDetector>
  );
}

/** A wrapping row of cups with even gaps. */
export function PlayerCups({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.row, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: space[3], rowGap: space[4] },
  cup: { width: 76, alignItems: 'center', gap: 2, minHeight: 44 },
  disabled: { opacity: 0.45 },
  glassBox: { width: 66, height: 80, alignItems: 'center', justifyContent: 'flex-end' },
  saucer: { position: 'absolute', bottom: -3 },
  badge: { position: 'absolute', right: -space[1], bottom: space[1] },
  steam: { position: 'absolute', top: -8 },
  name: { ...type.body, fontSize: 13, color: c.paper, maxWidth: 76 },
  status: { ...type.label, color: c.textMuted, maxWidth: 76 },
});
