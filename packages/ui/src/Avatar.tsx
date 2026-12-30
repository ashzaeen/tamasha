import { useEffect, useRef } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import { art } from './art/palette';
import { type AvatarId } from './lib/avatar';
import { spring, timing } from './motion';
import { a11yPress, PRESS_TOUCH_ACTION, usePress } from './press';
import { colors, minTap, pressSink, stroke } from './tokens';

const c = colors('blackout');

export { AVATAR_IDS, isAvatarId, nextAvatar, type AvatarId } from './lib/avatar';

const BADGE: Record<AvatarId, string> = {
  cha: c.teal,
  mango: c.tin,
  ilish: c.marigold,
  ghuri: c.teal,
  chhata: c.marigold,
  hariken: c.tin,
  paan: c.pink,
  chand: c.tin,
  ball: c.glass,
  shapla: c.teal,
  tiffin: c.pink,
  tara: c.sindoor,
};

const ink = { stroke: c.ink, strokeWidth: stroke.art, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

function Motif({ id }: { id: AvatarId }) {
  switch (id) {
    case 'cha':
      return (
        <G>
          <Path d="M15 16H33L30 36H18Z" fill={c.paperBright} {...ink} />
          <Path d="M16.5 22H31.5L30 34.5H18Z" fill={art.cha} />
          <Path d="M20 12c0-2 2-2 2-4M26 12c0-2 2-2 2-4" fill="none" {...ink} strokeWidth={stroke.detail} />
        </G>
      );
    case 'mango':
      return (
        <G>
          <Path d="M24 13c8 0 12 7 11 14s-7 11-13 9-9-8-8-14 4-9 10-9Z" fill={c.marigold} {...ink} />
          <Path d="M24 13c1-3 4-5 8-4-1 3-4 5-8 4Z" fill={c.teal} {...ink} strokeWidth={stroke.detail} />
        </G>
      );
    case 'ilish':
      return (
        <G>
          <Path d="M9 24c6-7 18-8 26 0-8 8-20 7-26 0Z" fill={c.tinLight} {...ink} />
          <Path d="M35 24l5-5v10Z" fill={c.tinLight} {...ink} />
          <Circle cx={14} cy={23} r={1.6} fill={c.ink} />
        </G>
      );
    case 'ghuri':
      return (
        <G>
          <Path d="M24 9L35 22L24 35L13 22Z" fill={c.sindoor} {...ink} />
          <Path d="M24 9V35M13 22H35" fill="none" {...ink} strokeWidth={stroke.detail} />
          <Path d="M24 35c-2 3 2 4 0 7" fill="none" {...ink} strokeWidth={stroke.detail} />
        </G>
      );
    case 'chhata':
      return (
        <G>
          <Path d="M10 24c1-8 7-12 14-12s13 4 14 12c-2-2-5-2-7 0-2-2-5-2-7 0-2-2-5-2-7 0-2-2-5-2-7 0Z" fill={c.ink} {...ink} />
          <Path d="M24 24V35c0 3-4 3-4 0" fill="none" {...ink} />
        </G>
      );
    case 'hariken':
      return (
        <G>
          <Path d="M19 12h10M24 9v3" fill="none" {...ink} />
          <Ellipse cx={24} cy={24} rx={8} ry={10} fill={c.paperBright} {...ink} />
          <Path d="M24 28c-3-2-2-6 0-9 2 3 3 7 0 9Z" fill={c.marigold} />
          <Rect x={15} y={33} width={18} height={5} rx={1.5} fill={c.sindoor} {...ink} />
        </G>
      );
    case 'paan':
      return (
        <G>
          <Path d="M24 37C14 30 11 22 14 16c3-5 8-4 10 0 2-4 7-5 10 0 3 6 0 14-10 21Z" fill={c.teal} {...ink} />
          <Path d="M24 16v18" fill="none" {...ink} strokeWidth={stroke.detail} />
        </G>
      );
    case 'chand':
      return <Path d="M28 11a13 13 0 1 0 8 22A11 11 0 1 1 28 11Z" fill={c.paper} {...ink} />;
    case 'ball':
      return (
        <G>
          <Circle cx={24} cy={24} r={11} fill={c.sindoor} {...ink} />
          <Path d="M17 16c4 5 4 11 0 16M31 16c-4 5-4 11 0 16" fill="none" stroke={c.paperBright} strokeWidth={stroke.detail} strokeDasharray="2 2" />
        </G>
      );
    case 'shapla':
      return (
        <G>
          <Path d="M24 12c4 5 4 12 0 18-4-6-4-13 0-18Z" fill={c.paperBright} {...ink} />
          <Path d="M24 30c-6 0-11-4-12-10 6 0 10 4 12 10Z" fill={c.pink} {...ink} />
          <Path d="M24 30c6 0 11-4 12-10-6 0-10 4-12 10Z" fill={c.pink} {...ink} />
          <Path d="M13 35h22" fill="none" {...ink} />
        </G>
      );
    case 'tiffin':
      return (
        <G>
          <Path d="M18 15c0-5 12-5 12 0" fill="none" {...ink} />
          <Rect x={15} y={15} width={18} height={7} rx={2} fill={c.glass} {...ink} />
          <Rect x={15} y={22} width={18} height={7} rx={2} fill={c.glass} {...ink} />
          <Rect x={15} y={29} width={18} height={7} rx={2} fill={c.glass} {...ink} />
        </G>
      );
    case 'tara':
      return <Path d="M24 10l4 9 10 1-7.5 6.5L33 37l-9-5-9 5 2.5-10.5L10 20l10-1Z" fill={c.marigold} {...ink} />;
  }
}

export interface AvatarProps {
  id: AvatarId;
  /** Diameter in px. Defaults to the minimum tap size. */
  size?: number;
  /** Spoken name; omit when the player's name is read beside it. */
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

/** A player's avatar: a flat badge with an ink ring and one drawn thing inside. */
export function Avatar({ id, size = minTap, accessibilityLabel, style }: AvatarProps) {
  return (
    <View
      style={[styles.wrap, { width: size, height: size }, style]}
      accessible={!!accessibilityLabel}
      accessibilityLabel={accessibilityLabel}
      importantForAccessibility={accessibilityLabel ? 'yes' : 'no-hide-descendants'}
    >
      <Svg width={size} height={size} viewBox="0 0 48 48">
        <Circle cx={24} cy={24} r={22.5} fill={BADGE[id]} stroke={c.ink} strokeWidth={stroke.control} />
        <Motif id={id} />
      </Svg>
    </View>
  );
}

export interface AvatarButtonProps {
  /** The chosen avatar, or null for none yet (an empty ring with a plus). */
  id: AvatarId | null;
  onPress: () => void;
  /** e.g. "নাবিলার অবতার: আম, বদলাতে চাপুন". Required: the button has no text. */
  accessibilityLabel: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

/**
 * Tap to change a player's avatar. Sits on a hard drop and sinks under the
 * finger like a key; a new avatar pops in (a fade under reduced motion).
 */
export function AvatarButton({ id, onPress, accessibilityLabel, disabled, style }: AvatarButtonProps) {
  const reduced = useReducedMotion();
  const { gesture, progress } = usePress({ onPress, disabled, haptic: 'select' });
  const pop = useSharedValue(1);
  const prev = useRef(id);
  useEffect(() => {
    if (prev.current === id) return;
    prev.current = id;
    pop.value = reduced ? withSequence(withTiming(0.4, { duration: 0 }), withTiming(1, timing.fade)) : withSequence(withTiming(0.7, { duration: 60 }), withSpring(1, spring.popIn));
  }, [id, reduced, pop]);
  const face = useAnimatedStyle(() => ({
    transform: [{ translateY: progress.value * pressSink }, { scale: reduced ? 1 : pop.value }],
    opacity: reduced ? pop.value : 1,
  }));
  return (
    <GestureDetector gesture={gesture} touchAction={PRESS_TOUCH_ACTION}>
      <Animated.View {...a11yPress({ label: accessibilityLabel, disabled, onPress })} style={[styles.hit, disabled && styles.disabled, style]}>
        <View style={styles.drop} />
        <Animated.View style={face}>
          {id ? (
            <Avatar id={id} />
          ) : (
            <Svg width={minTap} height={minTap} viewBox="0 0 48 48">
              <Circle cx={24} cy={24} r={22.5} fill={c.wall} stroke={c.paper} strokeWidth={stroke.detail} strokeDasharray="4 4" />
              <Path d="M24 15v18M15 24h18" stroke={c.paper} strokeWidth={stroke.control} strokeLinecap="round" />
            </Svg>
          )}
        </Animated.View>
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  wrap: { borderRadius: 999 },
  hit: { width: minTap, height: minTap + pressSink, justifyContent: 'flex-start' },
  drop: { position: 'absolute', top: pressSink, left: 0, width: minTap, height: minTap, borderRadius: 999, backgroundColor: c.ink },
  disabled: { opacity: 0.45 },
});
