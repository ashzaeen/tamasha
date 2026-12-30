/**
 * Card art for the three launch games, ported from
 * docs/design/design-system/components/GameCard/preview.html.
 */
import { G, Circle, Path, Rect } from 'react-native-svg';
import Svg from 'react-native-svg';
import { colors } from '../tokens';
import { art } from './palette';

const c = colors('blackout');
const hidden = { accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' as const };

/** Ashtesi, Rastay: a rickshaw racing past a marigold sun. */
export function RickshawArt({ width = 128, height = 118 }: { width?: number; height?: number }) {
  return (
    <Svg viewBox="0 0 130 120" width={width} height={height} {...hidden}>
      <Circle cx={70} cy={56} r={52} fill={c.marigold} />
      <G stroke={c.ink} strokeWidth={3.5} strokeLinejoin="round" fill="none">
        <Path d="M54 66Q52 22 96 26Q116 34 112 70Z" fill={c.teal} />
        <Path d="M66 30Q60 48 62 66M82 26L80 68M98 30Q102 50 100 69" strokeWidth={2} />
        <Rect x={52} y={66} width={62} height={14} rx={4} fill={c.pink} />
        <Circle cx={96} cy={90} r={22} fill={c.paper} />
        <Path d="M96 68v44M74 90h44M81 75l30 30M111 75l-30 30" strokeWidth={1.5} />
        <Circle cx={24} cy={96} r={17} fill={c.paper} />
        <Path d="M24 96L42 62L62 92H96M42 62L62 62M42 62L38 50h-10" />
      </G>
      <G stroke={c.ink} strokeWidth={1.5}>
        <G fill={c.paper}>
          <Circle cx={90} cy={38} r={4} />
          <Circle cx={97} cy={45} r={4} />
          <Circle cx={94} cy={54} r={4} />
          <Circle cx={85} cy={54} r={4} />
          <Circle cx={82} cy={45} r={4} />
        </G>
        <Circle cx={90} cy={47} r={5} fill={c.pink} />
        <Path d="M68 62q6-10 14-2q-8 8-14 2ZM98 66q10-8 12 2q-8 6-12-2Z" fill={c.marigold} />
        <Path d="M54 66q5 9 10 0q5 9 10 0q5 9 10 0q5 9 10 0q5 9 10 0q5 9 10 0" fill={c.sindoor} />
        <Circle cx={96} cy={90} r={6} fill={c.sindoor} />
        <Circle cx={24} cy={96} r={5} fill={c.sindoor} />
      </G>
      <Path d="M24 80v32M8 96h32M13 85l22 22M35 85l-22 22" stroke={c.ink} strokeWidth={1.2} />
      <Path d="M2 116h124" stroke={c.ink} strokeWidth={3} strokeLinecap="round" strokeDasharray="20 8" />
      <Path d="M22 18l3 7 7 3-7 3-3 7-3-7-7-3 7-3ZM118 8l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" fill={c.sindoor} />
      <Path d="M4 40h22M0 52h30M10 64h18" stroke={c.sindoor} strokeWidth={3.5} strokeLinecap="round" />
    </Svg>
  );
}

/** Murubbi Shune Felbe: the nosy elder, glasses and moustache. */
export function MurubbiArt({ width = 92, height = 74 }: { width?: number; height?: number }) {
  return (
    <Svg viewBox="0 0 100 80" width={width} height={height} {...hidden}>
      <Path d="M14 80Q18 56 50 56Q82 56 86 80Z" fill={c.paper} stroke={c.ink} strokeWidth={3} />
      <G fill={art.skin} stroke={c.ink} strokeWidth={3}>
        <Circle cx={22} cy={38} r={8} />
        <Circle cx={78} cy={38} r={8} />
      </G>
      <Circle cx={50} cy={34} r={27} fill={art.skin} stroke={c.ink} strokeWidth={3} />
      <Path d="M24 30Q22 12 36 9M76 30Q78 12 64 9" stroke={c.ink} strokeWidth={7} fill="none" strokeLinecap="round" />
      <G fill={c.paper} stroke={c.ink} strokeWidth={3}>
        <Rect x={29} y={25} width={18} height={14} rx={6} />
        <Rect x={53} y={25} width={18} height={14} rx={6} />
      </G>
      <Path d="M47 30h6M30 20l15 4M70 20l-15 4" stroke={c.ink} strokeWidth={3} fill="none" />
      <Circle cx={40} cy={32} r={2.6} fill={c.ink} />
      <Circle cx={64} cy={32} r={2.6} fill={c.ink} />
      <Path d="M32 50Q42 40 50 47Q58 40 68 50Q58 55 50 50Q42 55 32 50Z" fill={c.ink} />
      <Path d="M38 14q12-4 24 0M40 19q10-3 20 0" stroke={c.ink} strokeWidth={1.5} fill="none" />
      <Path d="M42 60L50 70L58 60M50 70v10" stroke={c.ink} strokeWidth={2} fill="none" />
      <Circle cx={55} cy={73} r={1.8} fill={c.ink} />
      <Circle cx={55} cy={79} r={1.8} fill={c.ink} />
    </Svg>
  );
}

/** Mafia: a half-shadowed face under a hat, with a crow watching. */
export function MafiaArt({ width = 100, height = 84 }: { width?: number; height?: number }) {
  return (
    <Svg viewBox="0 0 100 84" width={width} height={height} {...hidden}>
      <Circle cx={50} cy={34} r={33} fill={c.marigold} stroke={c.ink} strokeWidth={3} />
      <Path d="M2 50q9-9 18 0q-9 8-18 0Z" fill={c.ink} />
      <Circle cx={8} cy={50} r={1.8} fill={c.paperBright} />
      <Circle cx={14} cy={50} r={1.8} fill={c.paperBright} />
      <Path d="M16 84Q22 58 50 58Q78 58 88 84Z" fill={c.ink} />
      <Circle cx={52} cy={42} r={24} fill={art.skin} />
      <Path d="M52 18A24 24 0 0 0 52 66Z" fill={art.shadow} />
      <Path d="M18 30Q52 14 88 30L86 36Q52 26 20 36Z" fill={c.ink} />
      <Path d="M30 28Q32 4 52 8Q74 4 76 28Q52 20 30 28Z" fill={c.ink} />
      <Path d="M29 24Q52 17 77 24L76 29Q52 22 30 29Z" fill={c.pink} />
      <Path d="M38 62L50 76L40 84M66 62L54 76L64 84" stroke={c.paper} strokeWidth={2.5} fill="none" />
      <Path d="M36 40l12 3M70 40l-12 3" stroke={c.paperBright} strokeWidth={3.5} strokeLinecap="round" />
      <Path d="M44 55q10 3 18-3" stroke={c.ink} strokeWidth={2.5} fill="none" />
    </Svg>
  );
}
