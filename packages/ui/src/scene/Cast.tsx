import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import Svg, { Circle, G, Path } from 'react-native-svg';
import { colors } from '../tokens';
import { scenePeriods, tailAngle, useLoop } from './ambient';
import { art } from './art';

const c = colors('blackout');

export type CrowPose = 'perch' | 'peek';

export interface CrowProps {
  /**
   * perch: the host on the wire, marigold eye, wing folded (sky).
   * peek: leaning over a sign with a paper eye (shop, empty states).
   */
  pose?: CrowPose;
  /** Rendered width in px. */
  width?: number;
}

const CROW_BOX = {
  perch: { x: -20, y: -10, w: 90, h: 64 },
  peek: { x: -2, y: -2, w: 74, h: 70 },
} as const;

/** Cast: the crow hosts tips, teasing, toasts and loading. One per screen. */
export const Crow = memo(function Crow({ pose = 'perch', width }: CrowProps) {
  const box = CROW_BOX[pose];
  const w = width ?? box.w;
  return (
    <Svg width={w} height={(w * box.h) / box.w} viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`} pointerEvents="none">
      {pose === 'perch' ? (
        <G>
          <Path d="M0 28Q6 8 22 6Q26 -8 40 -4Q48 -2 50 6L68 13L50 16Q52 34 34 42Q22 46 14 40L-18 52L-6 38L-16 36Z" fill={art.soot} stroke={c.tinLight} strokeWidth={1.6} />
          <Path d="M50 6L68 13L50 16Z" fill={art.beak} />
          <Path d="M8 24Q24 14 38 26Q24 36 6 36Z" fill={art.crowWing} />
          <Circle cx={41} cy={6} r={4} fill={c.marigold} />
          <Circle cx={42} cy={6} r={1.6} fill={art.soot} />
          <Path d="M36 1L47 -1" stroke={c.tinLight} strokeWidth={2} />
          <Path d="M22 43v9M32 42v9M19 52h8M29 51h8" stroke={c.tinLight} strokeWidth={1.8} />
        </G>
      ) : (
        <G>
          <Path d="M0 40q4-20 22-22q2-16 20-12q12 4 10 18l18 8-20 4q-4 22-30 20l-22 14 8-18-12-4z" fill={c.ink} stroke={c.tinLight} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
          <Circle cx={42} cy={16} r={5} fill={c.paper} stroke={c.ink} strokeWidth={0} />
          <Circle cx={43} cy={17} r={2.5} fill={c.ink} stroke={c.ink} strokeWidth={0} />
          <Path d="M32 6q8-6 18-2" fill="none" stroke={c.paper} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
          <Path d="M28 56v10M40 54v12" fill="none" stroke={c.marigold} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
        </G>
      )}
    </Svg>
  );
});

/** Width and height of the cat drawing in art units. */
export const CAT_BOX = { width: 90, height: 52 } as const;

export interface StreetCatProps {
  /** Rendered width in px. */
  width?: number;
  /** Stop the tail, for example when off screen. */
  paused?: boolean;
}

/**
 * Cast: the street cat, indifferent, asleep on an edge. The tail flicks every
 * 3.2s on the UI thread and rests under reduced motion.
 */
export const StreetCat = memo(function StreetCat({ width = 86, paused = false }: StreetCatProps) {
  const k = width / CAT_BOX.width;
  const clock = useLoop(scenePeriods.tail, !paused);
  const flick = useAnimatedStyle(() => ({ transform: [{ rotate: `${tailAngle(clock.value)}deg` }] }));
  return (
    <View style={{ width, height: CAT_BOX.height * k }} pointerEvents="none">
      <View style={[styles.board, { transform: [{ scale: k }] }]}>
        <Svg width={CAT_BOX.width} height={CAT_BOX.height} style={StyleSheet.absoluteFill}>
          <Path d="M24 46Q18 14 52 16Q82 18 80 46Z" fill={c.cat} stroke={c.ink} strokeWidth={2.5} strokeLinejoin="round" />
          <Path d="M52 18q-3 8 1 14M63 20q-3 7 1 13" stroke={art.catStripe} strokeWidth={3.5} fill="none" strokeLinecap="round" />
        </Svg>
        <Animated.View style={[styles.tail, flick]}>
          <Svg width={CAT_BOX.width} height={CAT_BOX.height}>
            <Path d="M76 40q16 2 8 10q-14 4-30-2" fill="none" stroke={c.ink} strokeWidth={9} strokeLinecap="round" />
            <Path d="M76 40q16 2 8 10q-14 4-30-2" fill="none" stroke={c.cat} strokeWidth={4.5} strokeLinecap="round" />
          </Svg>
        </Animated.View>
        <Svg width={CAT_BOX.width} height={CAT_BOX.height} style={StyleSheet.absoluteFill}>
          <Path d="M8 30L8 12L19 20Q26 18 32 20L42 12L42 30Q42 46 25 46Q8 46 8 30Z" fill={c.cat} stroke={c.ink} strokeWidth={2.5} strokeLinejoin="round" />
          <Path d="M14 31q4 4 8 0M28 31q4 4 8 0M22 38q3 3 6 0M2 36l10 1M2 42l10-2M48 36l-10 1" stroke={c.ink} strokeWidth={1.6} fill="none" strokeLinecap="round" />
        </Svg>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  board: { position: 'absolute', left: 0, top: 0, width: CAT_BOX.width, height: CAT_BOX.height, transformOrigin: 'top left' },
  tail: { position: 'absolute', left: 0, top: 0, width: CAT_BOX.width, height: CAT_BOX.height, transformOrigin: [76, 42, 0] },
});
