import { a11yPress, colors, drop, fonts, minTap, pressSink, radius, space, spring, stroke, timing, type, usePress } from '@tamasha/ui';
import { useEffect, type ReactNode } from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSpring, withTiming } from 'react-native-reanimated';

const c = colors('blackout');
const BLANK = /_{3,}/g;

/** The prompt split around its blanks, so answers can be dropped in. */
export function promptPieces(text: string): string[] {
  return text.split(BLANK);
}

export interface PromptCardProps {
  text: string;
  /** Answers to drop into the blanks, in order. */
  fill?: readonly string[];
  /** big: the Murubbi reads it aloud from across the room. */
  size?: 'big' | 'normal';
  style?: StyleProp<ViewStyle>;
}

/**
 * The prompt: a black card with paper text, the blank drawn as a marigold
 * line. With `fill`, the answers sit in the blanks in marigold.
 */
export function PromptCard({ text, fill, size = 'normal', style }: PromptCardProps) {
  const pieces = promptPieces(text);
  const big = size === 'big';
  return (
    <Arrive style={style}>
      <View style={styles.drop} />
      <View style={[styles.prompt, big && styles.promptBig]} accessible accessibilityRole="text" accessibilityLabel={spoken(pieces, fill)}>
        <Text style={[big ? styles.promptTextBig : styles.promptText]}>
          {pieces.map((piece, i) => (
            <Text key={i}>
              {piece}
              {i < pieces.length - 1 ? (
                fill?.[i] ? <Text style={styles.filled}>{fill[i]}</Text> : <Text style={styles.blank}>{'\u2003\u2003\u2003\u2003'}</Text>
              ) : null}
            </Text>
          ))}
        </Text>
      </View>
    </Arrive>
  );
}

function spoken(pieces: string[], fill?: readonly string[]): string {
  return pieces.map((p, i) => p + (i < pieces.length - 1 ? (fill?.[i] ?? '…') : '')).join('');
}

export interface AnswerCardProps {
  text: string;
  onPress?: () => void;
  selected?: boolean;
  /** "1" or "2" (in the reader's digits) on two-blank prompts: which blank this card fills. */
  order?: string;
  /** A small tag in the corner, e.g. the bribe tag or a name. */
  tag?: string;
  tagTone?: 'marigold' | 'teal' | 'sindoor';
  /** The writer-only blank card: ink dashes, no fill. */
  blank?: boolean;
  disabled?: boolean;
  accessibilityLabel?: string;
  /** Stagger for the landing. */
  enterDelay?: number;
  style?: StyleProp<ViewStyle>;
}

/** An answer card: cream paper, ink outline, hard drop. Sinks under the finger and lifts when selected. */
export function AnswerCard({
  text,
  onPress,
  selected = false,
  order,
  tag,
  tagTone = 'marigold',
  blank,
  disabled,
  accessibilityLabel,
  enterDelay = 0,
  style,
}: AnswerCardProps) {
  const { gesture, progress } = usePress({ onPress, disabled, haptic: 'select' });
  const lift = useSharedValue(selected ? 1 : 0);
  useEffect(() => {
    lift.value = withSpring(selected ? 1 : 0, spring.popIn);
  }, [selected, lift]);
  const face = useAnimatedStyle(() => ({
    transform: [{ translateY: progress.value * pressSink - lift.value * 3 }, { rotate: `${lift.value * -1.2}deg` }],
  }));
  const body = (
    <Animated.View
      {...(onPress ? a11yPress({ label: accessibilityLabel ?? text, disabled, selected, onPress }) : { accessible: true, accessibilityLabel: accessibilityLabel ?? text })}
      style={[styles.cardHit, disabled && styles.disabled]}
    >
      <View style={[styles.drop, styles.cardDrop]} />
      <Animated.View style={[styles.card, blank && styles.blankCard, selected && styles.selected, face]}>
        <Text style={[styles.cardText, blank && styles.blankText]}>{text}</Text>
        {tag ? (
          <View style={[styles.tag, { backgroundColor: c[tagTone] }]}>
            <Text style={[styles.tagText, tagTone === 'sindoor' && { color: c.paperBright }]}>{tag}</Text>
          </View>
        ) : null}
        {order ? (
          <View style={styles.order}>
            <Text style={styles.orderText}>{order}</Text>
          </View>
        ) : null}
      </Animated.View>
    </Animated.View>
  );
  return (
    <Arrive delay={enterDelay} style={style}>
      {onPress ? <GestureDetector gesture={gesture}>{body}</GestureDetector> : body}
    </Arrive>
  );
}

/** Lands with a little overshoot; a quick fade under reduced motion. */
export function Arrive({ children, delay = 0, style }: { children: ReactNode; delay?: number; style?: StyleProp<ViewStyle> }) {
  const reduced = useReducedMotion();
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withDelay(delay, reduced ? withTiming(1, timing.fade) : withSpring(1, spring.popIn));
  }, [t, delay, reduced]);
  const anim = useAnimatedStyle(() => ({
    opacity: Math.min(1, t.value * 1.6),
    transform: reduced ? [] : [{ translateY: (1 - t.value) * 18 }, { scale: 0.96 + t.value * 0.04 }],
  }));
  return <Animated.View style={[anim, style]}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  drop: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: drop.paste,
    bottom: -drop.paste,
    backgroundColor: c.ink,
    borderRadius: radius.card,
  },
  prompt: {
    backgroundColor: c.ink,
    borderWidth: stroke.control,
    borderColor: c.paper,
    borderRadius: radius.card,
    padding: space[4],
    minHeight: 120,
    justifyContent: 'center',
  },
  promptBig: { minHeight: 200, padding: space[5] },
  promptText: { fontFamily: fonts.display, fontSize: 23, lineHeight: 32, color: c.paper },
  promptTextBig: { fontFamily: fonts.display, fontSize: 30, lineHeight: 42, color: c.paper },
  blank: { textDecorationLine: 'underline', textDecorationColor: c.marigold, color: c.marigold },
  filled: { color: c.marigold },
  cardHit: { paddingBottom: drop.lift, minHeight: minTap },
  cardDrop: { top: drop.lift, bottom: 0, borderRadius: radius.card - 6 },
  card: {
    backgroundColor: c.paper,
    borderWidth: stroke.control,
    borderColor: c.ink,
    borderRadius: radius.card - 6,
    paddingVertical: space[3],
    paddingHorizontal: space[4],
    minHeight: 64,
    justifyContent: 'center',
  },
  selected: { backgroundColor: c.marigold },
  blankCard: { backgroundColor: c.wall, borderStyle: 'dashed', borderColor: c.paper },
  cardText: { ...type.title, fontSize: 19, lineHeight: 26, color: c.ink, paddingRight: space[5] },
  blankText: { color: c.paper },
  disabled: { opacity: 0.6 },
  tag: {
    position: 'absolute',
    top: -space[2],
    right: space[3],
    borderWidth: stroke.detail,
    borderColor: c.ink,
    borderRadius: radius.round,
    paddingHorizontal: space[2],
  },
  tagText: { ...type.label, color: c.ink },
  order: {
    position: 'absolute',
    right: space[2],
    bottom: space[2],
    width: 26,
    height: 26,
    borderRadius: radius.round,
    backgroundColor: c.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  orderText: { fontFamily: fonts.display, fontSize: 15, lineHeight: 20, color: c.marigold },
});
