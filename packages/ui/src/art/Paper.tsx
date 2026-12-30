import type { StyleProp, ViewStyle } from 'react-native';
import { View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { art } from './palette';

const hidden = { accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' as const };

/** A strip of masking tape with zigzag torn ends. */
export function Tape({ width = 80, rotate = -3, style }: { width?: number; rotate?: number; style?: StyleProp<ViewStyle> }) {
  const h = 22;
  const w = width;
  const d = `M0 0H${w}L${w - 4} ${h / 3}L${w} ${(2 * h) / 3}L${w - 4} ${h}H0L4 ${(2 * h) / 3}L0 ${h / 3}Z`;
  return (
    <View pointerEvents="none" {...hidden} style={[{ width: w, height: h, transform: [{ rotate: `${rotate}deg` }] }, style]}>
      <Svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
        <Path d={d} fill={art.tape} opacity={0.92} />
        <Path d={`M6 5H${w - 10}`} stroke="#ffffff" strokeOpacity={0.35} strokeWidth={2} strokeLinecap="round" />
      </Svg>
    </View>
  );
}

/** Halftone dots that grow toward one corner: drawn texture for posters and cards. */
export function Halftone({
  width,
  height,
  color,
  opacity = 0.5,
  step = 6,
}: {
  width: number;
  height: number;
  color: string;
  opacity?: number;
  step?: number;
}) {
  const dots: { x: number; y: number; r: number }[] = [];
  for (let y = step / 2; y < height; y += step) {
    for (let x = step / 2 + ((y / step) % 2) * (step / 2); x < width; x += step) {
      // Grow toward the bottom right, fade out toward the top left.
      const t = (x / width + y / height) / 2;
      if (t < 0.45) continue;
      dots.push({ x, y, r: 0.5 + (t - 0.45) * 1.6 });
    }
  }
  return (
    <Svg width={width} height={height} pointerEvents="none" {...hidden}>
      {dots.map((d, i) => (
        <Circle key={i} cx={d.x} cy={d.y} r={d.r} fill={color} opacity={opacity} />
      ))}
    </Svg>
  );
}
