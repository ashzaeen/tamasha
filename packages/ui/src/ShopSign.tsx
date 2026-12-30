import { useEffect } from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSpring, withTiming } from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';
import { spring, timing } from './motion';
import { colors, drop, fonts, radius, space, stroke, type } from './tokens';

const c = colors('blackout');

export interface ShopSignProps {
  /** The big painted words: a room code, a screen title, a pack name. */
  title: string;
  /** Small line above, e.g. "আড্ডায় ঢোকো" / "Join the adda". */
  kicker?: string;
  /** Small line below, the shop's owner, e.g. "প্রোঃ কাক মিয়া". */
  owner?: string;
  /** Spread the letters like a painted code (room codes). */
  code?: boolean;
  /** small: a screen-title strip. */
  size?: 'large' | 'small';
  /** Spoken label; for codes spell it out, e.g. "Room code K A K 4 7". */
  accessibilityLabel?: string;
  /** Swing in on arrival, ms delay. */
  enterDelay?: number;
  style?: StyleProp<ViewStyle>;
}

/**
 * A painted shop signboard for anything that names a place (design system,
 * ShopSign). Cream frame, red panel, two marigold rivets. It swings in from
 * its nails and settles.
 */
export function ShopSign({ title, kicker, owner, code, size = 'large', accessibilityLabel, enterDelay = 0, style }: ShopSignProps) {
  const reduced = useReducedMotion();
  const swing = useSharedValue(0);
  useEffect(() => {
    swing.value = withDelay(enterDelay, reduced ? withTiming(1, timing.fade) : withSpring(1, { ...spring.popIn, damping: 8 }));
  }, [swing, enterDelay, reduced]);
  const anim = useAnimatedStyle(() => ({
    opacity: Math.min(1, swing.value * 2),
    transform: reduced ? [] : [{ translateY: (1 - swing.value) * -24 }, { rotate: `${(1 - swing.value) * -7}deg` }],
  }));
  const small = size === 'small';
  return (
    <Animated.View
      accessible
      accessibilityRole="header"
      accessibilityLabel={accessibilityLabel ?? [kicker, title, owner].filter(Boolean).join(', ')}
      style={[styles.wrap, small ? styles.wrapSmall : styles.wrapLarge, { transformOrigin: 'top' }, anim, style]}
    >
      <View style={styles.drop} />
      <View style={styles.frame}>
        <View style={[styles.panel, small && styles.panelSmall]}>
          {kicker ? <Text style={styles.kicker}>{kicker}</Text> : null}
          <Text
            style={[small ? styles.titleSmall : styles.title, code && styles.code]}
            numberOfLines={small ? 1 : 2}
            adjustsFontSizeToFit
            minimumFontScale={0.6}
          >
            {title}
          </Text>
          {owner ? <Text style={styles.owner}>{owner}</Text> : null}
        </View>
        <Rivet style={styles.rivetL} />
        <Rivet style={styles.rivetR} />
      </View>
    </Animated.View>
  );
}

function Rivet({ style }: { style: StyleProp<ViewStyle> }) {
  return (
    <View style={style} pointerEvents="none">
      <Svg width={10} height={10} viewBox="0 0 10 10">
        <Circle cx={5} cy={5} r={3.6} fill={c.marigold} stroke={c.ink} strokeWidth={1.5} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingBottom: drop.paste, alignSelf: 'center' },
  wrapLarge: { minWidth: 270, maxWidth: 360 },
  wrapSmall: { alignSelf: 'stretch' },
  drop: { position: 'absolute', left: 0, right: 0, top: drop.paste, bottom: 0, borderRadius: 14, backgroundColor: c.ink },
  frame: { backgroundColor: c.paper, borderWidth: stroke.control, borderColor: c.ink, borderRadius: 14, padding: space[2] },
  panel: {
    backgroundColor: c.sindoor,
    borderWidth: stroke.detail,
    borderColor: c.ink,
    borderRadius: radius.small + 2,
    alignItems: 'center',
    paddingVertical: space[3] - 2,
    paddingHorizontal: space[4],
  },
  panelSmall: { paddingVertical: space[2] },
  kicker: { fontFamily: fonts.display, fontSize: 14, lineHeight: 19, color: c.paperBright },
  title: { fontFamily: fonts.display, fontSize: 46, lineHeight: 56, color: c.paperBright, textAlign: 'center' },
  titleSmall: { ...type.title, color: c.paperBright, textAlign: 'center' },
  code: { letterSpacing: 8 },
  owner: { ...type.label, color: c.paperBright },
  rivetL: { position: 'absolute', left: 2, top: 2 },
  rivetR: { position: 'absolute', right: 2, top: 2 },
});
