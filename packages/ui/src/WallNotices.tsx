import { useEffect, useState, type ReactNode } from 'react';
import { StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  ReduceMotion,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';
import { Halftone, Tape } from './art/Paper';
import { art } from './art/palette';
import { spring, timing } from './motion';
import { fitFont } from './lib/fit';
import { a11yPress, PRESS_TOUCH_ACTION, usePress } from './press';
import { colors, fonts, pressSink, type } from './tokens';

const c = colors('blackout');
const hidden = { accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' as const };

/** Lands like paper slapped on a wall: a quick drop with a small overshoot. */
function usePasteIn(delay: number, tilt: number) {
  const reduced = useReducedMotion();
  const v = useSharedValue(0);
  useEffect(() => {
    v.value = withDelay(delay, reduced ? withTiming(1, timing.fade) : withSpring(1, spring.popIn));
  }, [v, delay, reduced]);
  return useAnimatedStyle(() => ({
    opacity: Math.min(1, v.value * 2),
    transform: reduced
      ? [{ rotate: `${tilt}deg` }]
      : [{ scale: 1.12 - 0.12 * v.value }, { rotate: `${tilt + (1 - v.value) * 4}deg` }],
  }));
}

/* ------------------------------------------------------------------ */

export interface PaintedWarningProps {
  /** The painted line, e.g. "এখানে পোস্টার লাগাবেন না" / "NO POSTERS". */
  text: string;
  /** The small signature, e.g. "- আদেশক্রমে" / "- By order". */
  signature?: string;
  enterDelay?: number;
  style?: StyleProp<ViewStyle>;
}

/** A warning painted on a rough plaster patch, with drips (design system, WallNotices). */
export function PaintedWarning({ text, signature, enterDelay = 0, style }: PaintedWarningProps) {
  const anim = usePasteIn(enterDelay, 0);
  return (
    <Animated.View accessible accessibilityRole="text" accessibilityLabel={text} style={[styles.warning, anim, style]}>
      <View style={StyleSheet.absoluteFill} {...hidden}>
        <Svg width="100%" height="100%" viewBox="16 -4 358 70" preserveAspectRatio="none">
          <Path
            d="M30 8Q90 -2 160 6T300 2L366 10L358 30L370 52L300 58Q220 50 150 60L40 54L20 38L34 24Z"
            fill={art.plaster}
            stroke={c.ink}
            strokeWidth={2.5}
            strokeLinejoin="round"
          />
          <Path d="M44 12l10 10-4 8 9 9M338 50l-9-10 5-8" fill="none" stroke={c.ink} strokeWidth={1.5} strokeLinecap="round" />
          <Path d="M92 50v14M151 50v9M268 50v16" stroke={c.paper} strokeWidth={3} strokeLinecap="round" />
        </Svg>
      </View>
      <Text style={styles.warningText} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6}>
        {text}
      </Text>
      {signature ? <Text style={styles.signature}>{signature}</Text> : null}
    </Animated.View>
  );
}

/* ------------------------------------------------------------------ */

export interface PosterProps {
  /** Red band at the top, e.g. "ভর্তি চলছে!" / "Admission open!". */
  title: string;
  /** Big line beside the art, e.g. "SSC ব্যাচ". */
  heading: string;
  /** Second line in red, e.g. "বল্টু স্যার" / "Boltu Sir". */
  subheading?: string;
  /** Tiny print (decoration only). */
  fine?: string;
  /** The joke at the bottom, e.g. "A+ এর গ্যারান্টি নাই". */
  punchline: string;
  /** Art in the marigold circle. Defaults to a coaching "Sir" silhouette. */
  art?: ReactNode;
  tilt?: number;
  enterDelay?: number;
  style?: StyleProp<ViewStyle>;
}

/**
 * A pasted coaching poster: tape, torn bottom, a faded poster under it, an ink
 * silhouette with cut-out details and one punchline (design system, WallNotices).
 */
export function Poster({ title, heading, subheading, fine, punchline, art: posterArt, tilt = -3, enterDelay = 0, style }: PosterProps) {
  const anim = usePasteIn(enterDelay, tilt);
  return (
    <Animated.View
      accessible
      accessibilityRole="text"
      accessibilityLabel={[title, heading, subheading, punchline].filter(Boolean).join('. ')}
      style={[styles.poster, anim, style]}
    >
      <View style={StyleSheet.absoluteFill} {...hidden}>
        <Svg width={152} height={170} viewBox="-8 -10 152 170">
          {/* The older poster underneath, mostly torn away. */}
          <G transform="rotate(-3 67 75)">
            <Path d="M-4 4h126v150l-20-8-18 14-22-10-20 12-24-8z" fill={art.posterPurple} stroke={c.ink} strokeWidth={2.5} strokeLinejoin="round" />
            <Path d="M62 -6h66l-6 44-30-8z" fill={c.pink} stroke={c.ink} strokeWidth={2.5} strokeLinejoin="round" />
          </G>
          <Path
            d="M0 0H134V142L120 134L108 150L90 136L72 152L52 138L32 150L18 136L0 146Z"
            fill={c.paper}
            stroke={c.ink}
            strokeWidth={2.5}
            strokeLinejoin="round"
          />
          <Rect x={7} y={7} width={120} height={28} rx={6} fill={c.sindoor} stroke={c.ink} strokeWidth={2.5} />
          <Circle cx={36} cy={66} r={27} fill={c.marigold} stroke={c.ink} strokeWidth={2.5} />
          {posterArt ? null : <SirSilhouette />}
          <Path d="M10 100H124" stroke={c.ink} strokeWidth={1.5} strokeDasharray="3 3" />
          {/* A fold crease. */}
          <Path d="M67 2V140" stroke={c.ink} strokeOpacity={0.12} strokeWidth={1} />
        </Svg>
      </View>
      {posterArt ? <View style={styles.posterArt}>{posterArt}</View> : null}
      <View style={styles.halftone} pointerEvents="none">
        <Halftone width={40} height={30} color={c.ink} opacity={0.18} />
      </View>
      <PosterText style={[styles.band, styles.bandText, { fontSize: fitFont(title, 18, 12) }]}>{title}</PosterText>
      <PosterText style={[styles.heading, { top: 46, fontSize: fitFont(heading, 14, 8) }]}>{heading}</PosterText>
      {subheading ? <PosterText style={[styles.heading, styles.subheading, { fontSize: fitFont(subheading, 13, 9) }]}>{subheading}</PosterText> : null}
      {fine ? <PosterText style={[styles.fine, { fontSize: fitFont(fine, 8, 14, 6) }]}>{fine}</PosterText> : null}
      <PosterText style={[styles.punchline, { fontSize: fitFont(punchline, 12, 20, 10) }]}>{punchline}</PosterText>
      <Tape width={34} rotate={-35} style={styles.tapeL} />
      <Tape width={34} rotate={30} style={styles.tapeR} />
    </Animated.View>
  );
}

function PosterText({ style, children }: { style: StyleProp<TextStyle>; children: string }) {
  return (
    <Text style={style} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6} {...hidden}>
      {children}
    </Text>
  );
}

/** The coaching "Sir": an ink silhouette with cut-out glasses, collar and tie. */
function SirSilhouette() {
  return (
    <G>
      <Path
        d="M10 94q1-17 17-20l2-6q-6-4-7-12q-4 0-3-6q2-2 3-1q-3-14 9-16q4-6 13-3q9 1 8 11q3 3 1 9q3-1 3 2q0 5-4 5q-1 8-7 11l1 6q17 3 19 20z"
        fill={c.ink}
      />
      <Path d="M29 74l7 9 8-9" fill="none" stroke={c.paper} strokeWidth={2} strokeLinejoin="round" />
      <Path d="M36 81l-3 4 3 10 3-10z" fill={c.sindoor} />
      <Path d="M27 54h8v6h-8zM39 54h8v6h-8zM35 56h4M22 52l5 3" fill="none" stroke={c.paper} strokeWidth={1.3} />
      <Path d="M29 45q7-6 15-2" fill="none" stroke={c.paper} strokeWidth={1.3} />
    </G>
  );
}

/* ------------------------------------------------------------------ */

export interface ToLetPosterProps {
  /** e.g. "বাসা ভাড়া" / "To-let". */
  title: string;
  /** e.g. "ব্যাচেলর নিষেধ" / "No bachelors". */
  note: string;
  /** Printed on each tear-off strip (decoration), e.g. "ভাড়া" / "Rent". */
  stripLabel: string;
  /** Spoken action, e.g. "একটা ফোন নম্বর ছিঁড়ে নাও" / "Tear off a number". */
  tearLabel: string;
  tilt?: number;
  enterDelay?: number;
  style?: StyleProp<ViewStyle>;
}

const STRIPS = 6;

/**
 * A to-let poster with tear-off phone strips. Tap it and a strip tears off
 * and falls; when the last one goes, fresh ones are pasted back.
 * One strip is already gone (somebody is always looking).
 */
export function ToLetPoster({ title, note, stripLabel, tearLabel, tilt = 4, enterDelay = 0, style }: ToLetPosterProps) {
  const anim = usePasteIn(enterDelay, tilt);
  const [torn, setTorn] = useState<number[]>([3]);
  const tear = () => {
    const next = [0, 1, 2, 4, 5].find((i) => !torn.includes(i));
    if (next === undefined) setTorn([3]);
    else setTorn([...torn, next]);
  };
  const { gesture, progress } = usePress({ onPress: tear });
  const press = useAnimatedStyle(() => ({ transform: [{ translateY: progress.value * (pressSink - 2) }] }));
  return (
    <GestureDetector gesture={gesture} touchAction={PRESS_TOUCH_ACTION}>
      <Animated.View {...a11yPress({ label: `${title}. ${note}`, hint: tearLabel, onPress: tear })} style={[styles.tolet, anim, style]}>
        <Animated.View style={press}>
          <View {...hidden}>
            <Svg width={112} height={96} viewBox="-2 -2 112 96">
              <Path d="M0 0H108L101 22L110 46L104 92H0Z" fill={c.marigold} stroke={c.ink} strokeWidth={2.5} strokeLinejoin="round" />
              <Path d="M3 3H52Q30 30 3 40Z" fill={art.marigoldLight} />
              <Path d="M105 40L102 89H40Q80 76 105 40Z" fill={c.marigoldDeep} />
              <Path d="M2 46L104 43M55 2L52 90" fill="none" stroke={art.marigoldShade} strokeWidth={1} opacity={0.6} />
              <Path d="M2 48L104 45" stroke={art.marigoldCrease} strokeWidth={1} />
              <Path d="M18 50L50 28L84 50z" fill={c.sindoor} stroke={c.ink} strokeWidth={2.5} strokeLinejoin="round" />
              <Rect x={24} y={49} width={54} height={30} fill={c.paper} stroke={c.ink} strokeWidth={2.5} />
              <Rect x={30} y={55} width={13} height={11} rx={2} fill={c.teal} stroke={c.ink} strokeWidth={1.8} />
              <Rect x={59} y={55} width={13} height={11} rx={2} fill={c.teal} stroke={c.ink} strokeWidth={1.8} />
              <Circle cx={37} cy={62} r={2.5} fill={c.ink} />
              <Circle cx={65} cy={62} r={2.5} fill={c.ink} />
              <Path d="M28 52l15 4M74 52l-15 4" stroke={c.ink} strokeWidth={2} strokeLinecap="round" />
              <Rect x={46} y={66} width={11} height={13} rx={3} fill={c.wood} stroke={c.ink} strokeWidth={1.8} />
            </Svg>
            <View style={styles.toletHalftone} pointerEvents="none">
              <Halftone width={44} height={44} color={art.marigoldShade} opacity={0.55} />
            </View>
          </View>
          <Text style={styles.toletTitle} numberOfLines={1} adjustsFontSizeToFit {...hidden}>
            {title}
          </Text>
          <Text style={styles.toletNote} numberOfLines={1} adjustsFontSizeToFit {...hidden}>
            {note}
          </Text>
          <View style={styles.strips} {...hidden}>
            {Array.from({ length: STRIPS }, (_, i) => (
              <Strip key={i} label={stripLabel} torn={torn.includes(i)} long={i === 1 || i === 4} />
            ))}
          </View>
        </Animated.View>
      </Animated.View>
    </GestureDetector>
  );
}

function Strip({ label, torn, long }: { label: string; torn: boolean; long: boolean }) {
  const reduced = useReducedMotion();
  const gone = useSharedValue(torn ? 1 : 0);
  useEffect(() => {
    if (torn) {
      gone.value = reduced
        ? withTiming(1, timing.fade)
        : withTiming(1, { duration: 620, easing: Easing.in(Easing.quad), reduceMotion: ReduceMotion.Never });
    } else gone.value = withTiming(0, timing.fade);
  }, [torn, reduced, gone]);
  const s = useAnimatedStyle(() => ({
    opacity: 1 - gone.value,
    transform: reduced ? [] : [{ translateY: gone.value * 60 }, { rotate: `${gone.value * 38}deg` }],
  }));
  return (
    <Animated.View style={[styles.strip, { height: long ? 43 : 40 }, s]}>
      <Text style={styles.stripText} numberOfLines={1}>
        {label}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  warning: { alignSelf: 'stretch', minHeight: 64, justifyContent: 'center', paddingHorizontal: 34, paddingTop: 4, paddingBottom: 14 },
  warningText: { ...type.title, color: c.paper, textAlign: 'center' },
  signature: { ...type.label, color: c.textMuted, position: 'absolute', right: 10, bottom: -18 },
  poster: { width: 152, height: 170 },
  posterArt: { position: 'absolute', left: 17, top: 47, width: 54, height: 54, alignItems: 'center', justifyContent: 'center' },
  halftone: { position: 'absolute', left: 98, top: 112 },
  band: { position: 'absolute', left: 15, top: 20, width: 120, height: 26 },
  bandText: { fontFamily: fonts.display, fontSize: 18, lineHeight: 26, color: c.paperBright, textAlign: 'center' },
  heading: { position: 'absolute', left: 74, width: 64, fontFamily: fonts.display, fontSize: 14, lineHeight: 20, color: c.ink, textAlign: 'center' },
  subheading: { top: 64, fontSize: 13, color: c.sindoor },
  fine: { position: 'absolute', left: 74, top: 86, width: 64, fontFamily: fonts.body, fontSize: 8, lineHeight: 12, color: c.ink, textAlign: 'center' },
  punchline: { ...type.label, position: 'absolute', left: 12, top: 115, width: 126, color: c.ink, textAlign: 'center' },
  tapeL: { position: 'absolute', left: 4, top: 4 },
  tapeR: { position: 'absolute', left: 124, top: 2 },
  tolet: { width: 112, paddingBottom: 50 },
  toletHalftone: { position: 'absolute', left: 58, top: 46 },
  toletTitle: { position: 'absolute', left: 4, top: 6, width: 100, fontFamily: fonts.display, fontSize: 17, lineHeight: 22, color: c.ink, textAlign: 'center' },
  toletNote: { ...type.label, position: 'absolute', left: 6, top: 79, width: 96, color: c.ink, textAlign: 'center' },
  strips: { position: 'absolute', left: 2, top: 94, flexDirection: 'row', gap: 1 },
  strip: {
    width: 16,
    backgroundColor: c.marigold,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: c.ink,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  stripText: { fontFamily: fonts.body, fontSize: 8, color: c.ink, width: 40, textAlign: 'center', transform: [{ rotate: '-90deg' }] },
});
