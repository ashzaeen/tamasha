import Animated, { useAnimatedProps, type SharedValue } from 'react-native-reanimated';
import { Circle, Path, type CircleProps, type PathProps } from 'react-native-svg';
import { blinkOpacity } from './ambient';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedPath = Animated.createAnimatedComponent(Path);

interface BlinkProps {
  /** The shared bulb clock from `useLoop(scenePeriods.bulb)`. */
  clock: SharedValue<number>;
  /** Head start in seconds, so a string of bulbs ripples instead of pulsing together. */
  offset?: number;
}

/** A bulb that breathes between full and 35% on the UI thread. */
export function BlinkCircle({ clock, offset = 0, ...rest }: BlinkProps & Omit<CircleProps, 'opacity'>) {
  const animatedProps = useAnimatedProps(() => ({ opacity: blinkOpacity(clock.value, offset) }));
  return <AnimatedCircle {...rest} animatedProps={animatedProps} />;
}

/** A star or shape that blinks like a bulb. */
export function BlinkPath({ clock, offset = 0, ...rest }: BlinkProps & Omit<PathProps, 'opacity'>) {
  const animatedProps = useAnimatedProps(() => ({ opacity: blinkOpacity(clock.value, offset) }));
  return <AnimatedPath {...rest} animatedProps={animatedProps} />;
}
