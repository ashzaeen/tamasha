import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle, useReducedMotion } from 'react-native-reanimated';
import { ambient } from '../motion';
import { CatArt, CatArtBox, CatTailArt } from './art/mock.generated';
import { useLoop } from './Sky';

export interface SleepingCatProps {
  /** Drawn width in px (the mock draws it 86 wide). */
  width: number;
  still?: boolean;
}

/**
 * The street cat asleep on an edge (design system, Cast). Its tail flicks once
 * every 3.2s; under reduced motion it lies still.
 */
export const SleepingCat = memo(function SleepingCat({ width, still }: SleepingCatProps) {
  const reduced = useReducedMotion();
  const s = width / CatArtBox.width;
  const flick = useLoop(ambient.tailFlick, !!still || reduced);
  const tail = useAnimatedStyle(() => ({
    transform: [{ rotate: `${interpolate(flick.value, [0, 0.7, 0.78, 0.86, 1], [0, 0, -14, 6, 0])}deg` }],
  }));
  return (
    <View pointerEvents="none" style={{ width, height: CatArtBox.height * s }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Animated.View style={[StyleSheet.absoluteFill, { transformOrigin: [76 * s, 42 * s, 0] }, tail]}>
        <CatTailArt width={width} />
      </Animated.View>
      <View style={StyleSheet.absoluteFill}>
        <CatArt width={width} />
      </View>
    </View>
  );
});
