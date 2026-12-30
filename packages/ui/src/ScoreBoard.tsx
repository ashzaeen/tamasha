import { useEffect, useRef, type ReactNode } from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { art } from './art/palette';
import { tallyGroups, tallyOverflows } from './lib/tally';
import { spring, timing } from './motion';
import { colors, fonts, space, type } from './tokens';

const c = colors('blackout');
const AnimatedPath = Animated.createAnimatedComponent(Path);

// Four bars and a slash, as in the preview (46x34). Lengths for drawing in.
const STROKES = ['M6 5l-2 24', 'M15 5l-2 24', 'M24 5l-2 24', 'M33 5l-2 24', 'M1 26L42 9'];
const LENGTHS = [24.1, 24.1, 24.1, 24.1, 44.4];
const MAX_GROUPS = 4;

export interface ScoreRow {
  /** Stable key for the player. */
  id: string;
  name: string;
  score: number;
  /** What to print as the number, e.g. Bangla digits. */
  display?: string;
  /** Drawn before the name, e.g. an Avatar at 28px. */
  avatar?: ReactNode;
}

export interface ScoreBoardProps {
  /** e.g. "স্কোর" / "Score". */
  title?: string;
  rows: ScoreRow[];
  /** Spoken per row: (row) => "নাবিলা, ১২ পয়েন্ট". */
  rowLabel?: (row: ScoreRow) => string;
  style?: StyleProp<ViewStyle>;
}

/**
 * Scores in chalk on the wall, like a gully cricket tally, with the number
 * beside the marks so nobody has to count (design system, ScoreBoard). New
 * marks are drawn in stroke by stroke; the number pops.
 */
export function ScoreBoard({ title, rows, rowLabel, style }: ScoreBoardProps) {
  const top = Math.max(...rows.map((r) => r.score), 0);
  return (
    <View style={[styles.board, style]}>
      {title ? (
        <Text accessibilityRole="header" style={styles.title}>
          {title}
        </Text>
      ) : null}
      {rows.map((row) => (
        <ScoreLine key={row.id} row={row} leader={top > 0 && row.score === top} label={rowLabel?.(row)} />
      ))}
    </View>
  );
}

function ScoreLine({ row, leader, label }: { row: ScoreRow; leader: boolean; label: string | undefined }) {
  const reduced = useReducedMotion();
  const prev = useRef<number | null>(null);
  const from = prev.current ?? row.score;
  const pop = useSharedValue(1);
  useEffect(() => {
    if (prev.current !== null && prev.current !== row.score && !reduced) {
      pop.value = withSequence(withTiming(1.25, { duration: 120 }), withSpring(1, spring.release));
    }
    prev.current = row.score;
  }, [row.score, reduced, pop]);
  const number = useAnimatedStyle(() => ({ transform: [{ scale: pop.value }] }));

  const groups = tallyGroups(row.score, MAX_GROUPS);
  const fromMarks = Math.min(from, row.score);
  return (
    <View accessible accessibilityLabel={label ?? `${row.name} ${row.display ?? row.score}`} style={styles.line}>
      {row.avatar ?? null}
      <Text style={styles.name} numberOfLines={1}>
        {row.name}
      </Text>
      <View style={styles.marks}>
        {groups.map((count, g) => (
          <TallyGroup key={g} count={count} alreadyDrawn={Math.max(0, Math.min(5, fromMarks - g * 5))} />
        ))}
        {tallyOverflows(row.score, MAX_GROUPS) ? <Text style={styles.more}>+</Text> : null}
      </View>
      <Animated.Text style={[styles.number, leader && { color: c.marigold }, number]}>{row.display ?? String(row.score)}</Animated.Text>
    </View>
  );
}

function TallyGroup({ count, alreadyDrawn }: { count: number; alreadyDrawn: number }) {
  return (
    <Svg width={46} height={34} viewBox="0 0 46 34">
      {STROKES.slice(0, count).map((d, i) => (
        <ChalkStroke key={i} d={d} length={LENGTHS[i]!} animate={i >= alreadyDrawn} delay={(i - alreadyDrawn) * 90} />
      ))}
    </Svg>
  );
}

function ChalkStroke({ d, length, animate, delay }: { d: string; length: number; animate: boolean; delay: number }) {
  const reduced = useReducedMotion();
  const drawn = useSharedValue(animate ? 0 : 1);
  useEffect(() => {
    if (animate) drawn.value = withDelay(Math.max(0, delay), reduced ? withTiming(1, timing.fade) : withTiming(1, timing.draw));
  }, [animate, delay, reduced, drawn]);
  const props = useAnimatedProps(() =>
    reduced ? { opacity: drawn.value, strokeDashoffset: 0 } : { opacity: 1, strokeDashoffset: (1 - drawn.value) * length },
  );
  return (
    <AnimatedPath
      d={d}
      stroke={c.paper}
      strokeOpacity={art.chalkOpacity}
      strokeWidth={3}
      strokeLinecap="round"
      fill="none"
      strokeDasharray={`${length} ${length}`}
      animatedProps={props}
    />
  );
}

const styles = StyleSheet.create({
  board: { alignSelf: 'stretch', maxWidth: 360 },
  title: { ...type.title, fontSize: 22, color: c.paper },
  line: { flexDirection: 'row', alignItems: 'center', gap: space[2], marginTop: space[2] - 2, minHeight: 34 },
  name: { ...type.body, color: c.paper, width: 76 },
  marks: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: space[2] },
  more: { fontFamily: fonts.display, fontSize: 20, color: c.paper },
  number: { fontFamily: fonts.display, fontSize: 24, lineHeight: 30, color: c.paper, minWidth: 36, textAlign: 'right' },
});
