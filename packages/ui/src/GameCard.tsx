import { useEffect, type ReactNode } from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { spring, timing } from './motion';
import { a11yPress, PRESS_TOUCH_ACTION, usePress } from './press';
import { colors, drop, fonts, pressSink, radius, space, stroke, type } from './tokens';

const c = colors('blackout');

export type GameCardTone = 'paper' | 'marigold' | 'sindoor';

export interface GameCardProps {
  /** The game's name in the current language. Bangla leads and is biggest. */
  title: string;
  /** Romanised name (in Bangla) or the Bangla name (in English). */
  subtitle?: string;
  /** Large card only: the pill on top, e.g. "আজকের গেম". */
  badge?: string;
  /** Large card only: one teasing line under the name. */
  tagline?: string;
  /** Large card only: the play pill, e.g. "Play" / "খেলো". */
  playLabel?: string;
  /** Drawn art, bottom right (RickshawArt, MurubbiArt, MafiaArt). */
  art?: ReactNode;
  tone?: GameCardTone;
  /** large: today's pick, full width. small: two side by side. */
  size?: 'large' | 'small';
  /** Degrees; clamped to ±1 (design system). */
  tilt?: number;
  onPress: () => void;
  /** e.g. "Play Mafia". Defaults to the title. */
  accessibilityLabel?: string;
  /** Wait before landing, ms: stagger cards as a screen arrives. */
  enterDelay?: number;
  style?: StyleProp<ViewStyle>;
}

const toneColors: Record<GameCardTone, { bg: string; fg: string; dash: string }> = {
  paper: { bg: c.paper, fg: c.ink, dash: c.ink },
  marigold: { bg: c.marigold, fg: c.ink, dash: c.ink },
  sindoor: { bg: c.sindoor, fg: c.paperBright, dash: c.paperBright },
};

/**
 * The main way into a game (design system, GameCard). Radius 22, ink border,
 * inner dashed line, hard 7px drop, slight tilt. The whole card sinks 5px and
 * straightens under the finger. Cards land with a little overshoot.
 */
export function GameCard({
  title,
  subtitle,
  badge,
  tagline,
  playLabel,
  art,
  tone = 'paper',
  size = 'small',
  tilt = 0,
  onPress,
  accessibilityLabel,
  enterDelay = 0,
  style,
}: GameCardProps) {
  const reduced = useReducedMotion();
  const { bg, fg, dash } = toneColors[tone];
  const t = Math.max(-1, Math.min(1, tilt));
  const large = size === 'large';
  const { gesture, progress } = usePress({ onPress });
  const arrive = useSharedValue(0);
  useEffect(() => {
    arrive.value = withDelay(enterDelay, reduced ? withTiming(1, timing.fade) : withSpring(1, spring.popIn));
  }, [arrive, enterDelay, reduced]);

  const outer = useAnimatedStyle(() => ({
    opacity: Math.min(1, arrive.value * 1.5),
    transform: reduced
      ? [{ rotate: `${t}deg` }]
      : [
          { translateY: (1 - arrive.value) * 28 },
          { scale: 0.94 + 0.06 * arrive.value },
          { rotate: `${t * (1 - progress.value * 0.8) + (1 - arrive.value) * t * 3}deg` },
        ],
  }));
  const face = useAnimatedStyle(() => ({ transform: [{ translateY: progress.value * pressSink }] }));
  const shortTitle = title.length <= 8;

  return (
    <GestureDetector gesture={gesture} touchAction={PRESS_TOUCH_ACTION}>
      <Animated.View
        {...a11yPress({ label: accessibilityLabel ?? title, onPress })}
        style={[large ? styles.large : styles.small, styles.hit, outer, style]}
      >
        <View style={styles.drop} />
        <Animated.View style={[styles.face, { backgroundColor: bg }, face]}>
          <View pointerEvents="none" style={[styles.dash, { borderColor: dash }]} />
          {art ? (
            <View pointerEvents="none" style={large ? styles.artLarge : styles.artSmall}>
              {art}
            </View>
          ) : null}
          {large ? (
            <>
              {badge ? (
                <View style={styles.badge}>
                  <Text style={styles.badgeText} numberOfLines={1}>
                    {badge}
                  </Text>
                </View>
              ) : null}
              <Text style={styles.headline} numberOfLines={2} adjustsFontSizeToFit minimumFontScale={0.7}>
                {title}
              </Text>
              {subtitle ? (
                <Text style={[styles.subLarge, { color: fg }]} numberOfLines={1}>
                  {subtitle}
                </Text>
              ) : null}
              <View style={styles.footer}>
                {tagline ? (
                  <Text style={[styles.tagline, { color: fg }]} numberOfLines={1}>
                    {tagline}
                  </Text>
                ) : (
                  <View />
                )}
                {playLabel ? (
                  <View style={styles.play}>
                    <Text style={styles.playText}>{playLabel}</Text>
                  </View>
                ) : null}
              </View>
            </>
          ) : (
            <>
              <Text
                style={[shortTitle ? styles.titleBig : styles.titleSmall, { color: fg }]}
                numberOfLines={shortTitle ? 1 : 2}
                adjustsFontSizeToFit
                minimumFontScale={0.75}
              >
                {title}
              </Text>
              {subtitle ? (
                <Text style={[styles.subSmall, { color: fg }]} numberOfLines={2}>
                  {subtitle}
                </Text>
              ) : null}
            </>
          )}
        </Animated.View>
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  hit: { paddingBottom: drop.paste },
  large: { alignSelf: 'stretch', height: 212 + drop.paste },
  small: { flex: 1, minWidth: 150, height: 150 + drop.paste },
  drop: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: drop.paste,
    bottom: 0,
    backgroundColor: c.ink,
    borderRadius: radius.card,
  },
  face: {
    flex: 1,
    borderWidth: stroke.control,
    borderColor: c.ink,
    borderRadius: radius.card,
    overflow: 'hidden',
    paddingHorizontal: space[4] - 4,
    paddingTop: space[3],
    paddingBottom: space[3],
  },
  dash: {
    position: 'absolute',
    top: 5,
    left: 5,
    right: 5,
    bottom: 5,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderRadius: radius.card - 6,
    opacity: 0.45,
  },
  artLarge: { position: 'absolute', right: space[2], top: 44 },
  artSmall: { position: 'absolute', right: 0, bottom: 0 },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: c.sindoor,
    borderRadius: radius.round,
    paddingHorizontal: space[3],
    paddingVertical: 2,
    marginTop: space[1],
  },
  badgeText: { ...type.label, color: c.paperBright },
  headline: {
    ...type.headline,
    color: c.sindoor,
    marginTop: space[1],
    maxWidth: '68%',
    textShadowColor: c.marigold,
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 0,
  },
  subLarge: { fontFamily: fonts.display, fontSize: 19, lineHeight: 24 },
  footer: { marginTop: 'auto', flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' },
  tagline: { ...type.body, fontSize: 13, flexShrink: 1, marginRight: space[2] },
  play: { backgroundColor: c.ink, borderRadius: radius.round, paddingHorizontal: space[4], paddingVertical: 5 },
  playText: { fontFamily: fonts.display, fontSize: 16, lineHeight: 21, color: c.paper },
  titleSmall: { ...type.key, maxWidth: '96%' },
  titleBig: { fontFamily: fonts.display, fontSize: 36, lineHeight: 44 },
  subSmall: { ...type.label, marginTop: 'auto', maxWidth: '50%' },
});
