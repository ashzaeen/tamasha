import Svg, { Circle, Path, Rect } from 'react-native-svg';

export type KeyIconName = 'packs' | 'settings' | 'back' | 'close' | 'plus' | 'info';

/** Drawn glyphs for icon keys (no icon fonts). 24px, 2.5 outline, rounded ends. */
export function KeyIcon({ name, color, size = 24 }: { name: KeyIconName; color: string; size?: number }) {
  const s = { stroke: color, strokeWidth: 2.5, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {name === 'packs' && (
        <>
          <Rect x={3} y={8} width={18} height={13} rx={2} {...s} />
          <Path d="M2 8h20l-2-4H4Z" {...s} />
          <Path d="M9 12h6" {...s} />
        </>
      )}
      {name === 'settings' && (
        <>
          <Path d="M4 6h16M4 12h16M4 18h16" {...s} />
          <Circle cx={9} cy={6} r={2.4} {...s} fill={color} />
          <Circle cx={15} cy={12} r={2.4} {...s} fill={color} />
          <Circle cx={7} cy={18} r={2.4} {...s} fill={color} />
        </>
      )}
      {name === 'back' && <Path d="M15 4l-8 8 8 8" {...s} strokeWidth={3} />}
      {name === 'close' && <Path d="M6 6l12 12M18 6L6 18" {...s} strokeWidth={3} />}
      {name === 'plus' && <Path d="M12 5v14M5 12h14" {...s} strokeWidth={3} />}
      {name === 'info' && (
        <>
          <Circle cx={12} cy={12} r={9} {...s} />
          <Path d="M12 11v6" {...s} strokeWidth={3} />
          <Circle cx={12} cy={7.5} r={1.4} fill={color} />
        </>
      )}
    </Svg>
  );
}
