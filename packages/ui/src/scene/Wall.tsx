import { memo, useMemo } from 'react';
import Svg, { Path, Rect } from 'react-native-svg';
import { colors, type Theme } from '../tokens';
import { art } from './art';
import { brickPaths } from './geometry';

/** Four close purples (design system, Backgrounds): cards always win. */
function shades(theme: Theme) {
  return [colors(theme).brick, art.brickMid, art.brickDeep, art.brickDark] as const;
}

export interface WallProps {
  width: number;
  height: number;
  theme?: Theme;
  /** Changes which bricks get which shade. */
  seed?: number;
  /** The wavy ink ledge along the top, where the wall meets the sky. */
  ledge?: boolean;
}

/**
 * Backgrounds, wall: staggered 43x15 bricks in four close purples, with an
 * optional wavy ink ledge. Working screens use this alone.
 */
export const Wall = memo(function Wall({ width, height, theme = 'blackout', seed = 1, ledge = false }: WallProps) {
  const paths = useMemo(() => brickPaths(width, height, seed), [width, height, seed]);
  const fills = shades(theme);
  return (
    <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} pointerEvents="none">
      <Rect x={0} y={0} width={width} height={height} fill={colors(theme).wall} />
      {paths.map((d, i) => (d ? <Path key={i} d={d} fill={fills[i]} /> : null))}
      {ledge ? (
        <Path
          d={`M0 0H${width}V10Q${width * 0.87} 16 ${width * 0.77} 9T${width * 0.51} 13T${width * 0.23} 8T0 14Z`}
          fill={colors(theme).ink}
        />
      ) : null}
    </Svg>
  );
});
