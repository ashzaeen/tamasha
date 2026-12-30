import { memo } from 'react';
import { G, Path, Circle, Rect, Text as SvgText } from 'react-native-svg';
import { colors, fonts } from '../tokens';
import { art } from './art';
import { ArtFrame, SceneText } from './frame';

const c = colors('blackout');

/**
 * Objects: era objects in place of icons. Each is drawn on a 120 x 136 board
 * (the top 6 units leave room for antennas and pencils above the 120 x 130 body).
 */
export const OBJECT_BOX = { width: 120, height: 136, top: -6 } as const;

interface ObjectProps {
  /** Rendered width in px. */
  width?: number;
}

/** Wooden TV with a lace cover and rabbit-ear antenna, a boat on the screen. */
export const OldTv = memo(function OldTv({ width = OBJECT_BOX.width }: ObjectProps) {
  return (
    <ArtFrame vbX={0} vbY={OBJECT_BOX.top} vbWidth={OBJECT_BOX.width} vbHeight={OBJECT_BOX.height} width={width}>
      <Path d="M55 34L28 4M55 34L84 2" fill="none" stroke={c.paper} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" />
      <Circle cx={28} cy={4} r={4} fill={art.steel} stroke={c.ink} strokeWidth={2} />
      <Path d="M80 -2l8 2-2 8-7-3z" fill={art.steel} stroke={c.ink} strokeWidth={1.8} strokeLinejoin="round" strokeLinecap="round" />
      <Rect x={6} y={34} width={104} height={80} rx={14} fill={c.wood} stroke={c.ink} strokeWidth={2.5} />
      <Path d="M12 44q4-6 12-6M14 108h24M70 40h30" fill="none" stroke={art.skin} strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round" />
      <Rect x={14} y={42} width={68} height={62} rx={14} fill={c.glass} stroke={c.ink} strokeWidth={2.5} />
      <Circle cx={64} cy={56} r={8} fill={c.marigold} stroke={c.ink} strokeWidth={1.8} />
      <Path d="M15 82q16-14 32 0t34-2v16q-4 8-12 8H27q-10 0-12-8z" fill={art.tealDeep} stroke={c.ink} strokeWidth={1.8} strokeLinejoin="round" strokeLinecap="round" />
      <Path d="M28 80h30l-7 9H35z" fill={c.sindoor} stroke={c.ink} strokeWidth={1.8} strokeLinejoin="round" strokeLinecap="round" />
      <Path d="M42 80V60l16 16z" fill={c.paper} stroke={c.ink} strokeWidth={1.8} strokeLinejoin="round" strokeLinecap="round" />
      <Path d="M20 92q5-4 10 0t10 0M52 96q5-4 10 0t10 0" fill="none" stroke={c.paper} strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round" />
      <Path d="M20 58q2-10 12-11" fill="none" stroke={c.paperBright} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" />
      <Circle cx={96} cy={50} r={6} fill={c.paper} stroke={c.ink} strokeWidth={2} />
      <Path d="M96 50v-5" fill="none" stroke={c.ink} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
      <Circle cx={96} cy={68} r={6} fill={c.paper} stroke={c.ink} strokeWidth={2} />
      <Path d="M89 82h14" fill="none" stroke={c.ink} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
      <Path d="M89 88h14" fill="none" stroke={c.ink} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
      <Path d="M89 94h14" fill="none" stroke={c.ink} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
      <Path d="M89 100h14" fill="none" stroke={c.ink} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
      <Path d="M20 114l-4 12M96 114l4 12" fill="none" stroke={c.ink} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" />
      <Path d="M20 34h76l-10 12-9-7-9 11-10-11-9 11-10-11-9 7z" fill={c.paper} stroke={c.ink} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
      <Circle cx={36} cy={39} r={1.8} fill={c.pink} stroke={c.ink} strokeWidth={0} />
      <Circle cx={56} cy={39} r={1.8} fill={c.pink} stroke={c.ink} strokeWidth={0} />
      <Circle cx={76} cy={39} r={1.8} fill={c.pink} stroke={c.ink} strokeWidth={0} />
    </ArtFrame>
  );
});

export interface CassetteProps extends ObjectProps {
  /** The handwritten label, in the current language. */
  label: string;
}

/** Mixtape cassette with a pencil in the reel, tape spilling out. */
export const Cassette = memo(function Cassette({ width = OBJECT_BOX.width, label }: CassetteProps) {
  return (
    <ArtFrame
      vbX={0}
      vbY={OBJECT_BOX.top}
      vbWidth={OBJECT_BOX.width}
      vbHeight={OBJECT_BOX.height}
      width={width}
      overlay={
        <SceneText x={57} y={63 - OBJECT_BOX.top} anchor="middle" size={10} color={c.paperBright}>
          {label}
        </SceneText>
      }
    >
      <Path d="M20 108q-16 16 6 18t18-10q14 20 34 6t30 6" fill="none" stroke={art.woodDeep} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
      <Rect x={8} y={46} width={98} height={64} rx={9} fill={c.marigold} stroke={c.ink} strokeWidth={2.5} />
      <Rect x={17} y={54} width={80} height={36} rx={6} fill={c.paper} stroke={c.ink} strokeWidth={2.5} />
      <Rect x={17} y={54} width={80} height={11} rx={4} fill={c.sindoor} stroke={c.ink} strokeWidth={1.8} />
      <Rect x={30} y={68} width={54} height={18} rx={9} fill={art.nightLit} stroke={c.ink} strokeWidth={2} />
      <Circle cx={41} cy={77} r={7} fill={c.paper} stroke={c.ink} strokeWidth={2} />
      <Path d="M36 77h10M41 72v10" fill="none" stroke={c.ink} strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round" />
      <Circle cx={73} cy={77} r={7} fill={c.paper} stroke={c.ink} strokeWidth={2} />
      <Path d="M68 77h10M73 72v10" fill="none" stroke={c.ink} strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round" />
      <Path d="M30 110l8-16h38l8 16" fill="none" stroke={c.ink} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
      <Circle cx={15} cy={52} r={2.2} fill={c.ink} stroke={c.ink} strokeWidth={0} />
      <Circle cx={99} cy={52} r={2.2} fill={c.ink} stroke={c.ink} strokeWidth={0} />
      <Circle cx={15} cy={104} r={2.2} fill={c.ink} stroke={c.ink} strokeWidth={0} />
      <Circle cx={99} cy={104} r={2.2} fill={c.ink} stroke={c.ink} strokeWidth={0} />
      <Circle cx={48} cy={103} r={2.2} fill={c.ink} stroke={c.ink} strokeWidth={0} />
      <Circle cx={66} cy={103} r={2.2} fill={c.ink} stroke={c.ink} strokeWidth={0} />
      <G transform="translate(73 77) rotate(32)">
        <Path d="M-5 0V-58h10V0L0 12z" fill={c.pink} stroke={c.ink} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
        <Rect x={-5} y={-66} width={10} height={9} rx={2} fill={c.paper} stroke={c.ink} strokeWidth={2} />
        <Path d="M-5 0h10M0 -54v50" fill="none" stroke={c.ink} strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round" />
      </G>
      <Path d="M108 30q10 4 10 16M112 22q18 8 16 30" fill="none" stroke={c.paper} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
    </ArtFrame>
  );
});

/** Brick phone with a charm and a snake game on the screen. */
export const BrickPhone = memo(function BrickPhone({ width = OBJECT_BOX.width }: ObjectProps) {
  return (
    <ArtFrame vbX={0} vbY={OBJECT_BOX.top} vbWidth={OBJECT_BOX.width} vbHeight={OBJECT_BOX.height} width={width}>
      <Path d="M40 22V6" fill="none" stroke={c.ink} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" />
      <Rect x={26} y={20} width={56} height={106} rx={15} fill={art.nightLit} stroke={c.ink} strokeWidth={2.5} />
      <Path d="M32 34v70" fill="none" stroke={c.tinLight} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
      <Path d="M44 27h20" fill="none" stroke={c.ink} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" />
      <Rect x={34} y={33} width={40} height={34} rx={5} fill={art.leaf} stroke={c.ink} strokeWidth={2.5} />
      <Path d="M39 58h8v-8h10v-8h9" fill="none" stroke={c.ink} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round" />
      <Rect x={63} y={52} width={5} height={5} rx={1} fill={c.ink} stroke={c.ink} strokeWidth={0} />
      <SvgText x={54} y={41} textAnchor="middle" fill={c.ink} fontFamily={fonts.body} fontSize={7}>snake II</SvgText>
      <Rect x={34} y={73} width={12} height={9} rx={4} fill={c.paper} stroke={c.ink} strokeWidth={1.5} />
      <SvgText x={40} y={80.5} textAnchor="middle" fill={c.ink} fontFamily={fonts.body} fontSize={7}>1</SvgText>
      <Rect x={48} y={73} width={12} height={9} rx={4} fill={c.paper} stroke={c.ink} strokeWidth={1.5} />
      <SvgText x={54} y={80.5} textAnchor="middle" fill={c.ink} fontFamily={fonts.body} fontSize={7}>2</SvgText>
      <Rect x={62} y={73} width={12} height={9} rx={4} fill={c.paper} stroke={c.ink} strokeWidth={1.5} />
      <SvgText x={68} y={80.5} textAnchor="middle" fill={c.ink} fontFamily={fonts.body} fontSize={7}>3</SvgText>
      <Rect x={34} y={85} width={12} height={9} rx={4} fill={c.paper} stroke={c.ink} strokeWidth={1.5} />
      <SvgText x={40} y={92.5} textAnchor="middle" fill={c.ink} fontFamily={fonts.body} fontSize={7}>4</SvgText>
      <Rect x={48} y={85} width={12} height={9} rx={4} fill={c.paper} stroke={c.ink} strokeWidth={1.5} />
      <SvgText x={54} y={92.5} textAnchor="middle" fill={c.ink} fontFamily={fonts.body} fontSize={7}>5</SvgText>
      <Rect x={62} y={85} width={12} height={9} rx={4} fill={c.paper} stroke={c.ink} strokeWidth={1.5} />
      <SvgText x={68} y={92.5} textAnchor="middle" fill={c.ink} fontFamily={fonts.body} fontSize={7}>6</SvgText>
      <Rect x={34} y={97} width={12} height={9} rx={4} fill={c.paper} stroke={c.ink} strokeWidth={1.5} />
      <SvgText x={40} y={104.5} textAnchor="middle" fill={c.ink} fontFamily={fonts.body} fontSize={7}>7</SvgText>
      <Rect x={48} y={97} width={12} height={9} rx={4} fill={c.paper} stroke={c.ink} strokeWidth={1.5} />
      <SvgText x={54} y={104.5} textAnchor="middle" fill={c.ink} fontFamily={fonts.body} fontSize={7}>8</SvgText>
      <Rect x={62} y={97} width={12} height={9} rx={4} fill={c.paper} stroke={c.ink} strokeWidth={1.5} />
      <SvgText x={68} y={104.5} textAnchor="middle" fill={c.ink} fontFamily={fonts.body} fontSize={7}>9</SvgText>
      <Rect x={34} y={109} width={12} height={9} rx={4} fill={c.paper} stroke={c.ink} strokeWidth={1.5} />
      <SvgText x={40} y={116.5} textAnchor="middle" fill={c.ink} fontFamily={fonts.body} fontSize={7}>*</SvgText>
      <Rect x={48} y={109} width={12} height={9} rx={4} fill={c.paper} stroke={c.ink} strokeWidth={1.5} />
      <SvgText x={54} y={116.5} textAnchor="middle" fill={c.ink} fontFamily={fonts.body} fontSize={7}>0</SvgText>
      <Rect x={62} y={109} width={12} height={9} rx={4} fill={c.paper} stroke={c.ink} strokeWidth={1.5} />
      <SvgText x={68} y={116.5} textAnchor="middle" fill={c.ink} fontFamily={fonts.body} fontSize={7}>#</SvgText>
      <Path d="M82 40q18 8 12 30" fill="none" stroke={c.paper} strokeWidth={1.8} strokeLinejoin="round" strokeLinecap="round" />
      <Path d="M94 68l5 9 10 1-7 7 2 10-10-5-9 5 2-10-7-7 10-1z" fill={c.pink} stroke={c.ink} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
      <Circle cx={92} cy={82} r={1.6} fill={c.ink} stroke={c.ink} strokeWidth={0} />
      <Circle cx={99} cy={82} r={1.6} fill={c.ink} stroke={c.ink} strokeWidth={0} />
      <Path d="M92 87q4 3 7 0" fill="none" stroke={c.ink} strokeWidth={1.2} strokeLinejoin="round" strokeLinecap="round" />
    </ArtFrame>
  );
});

/** A paper kite on its string, drawn on a 60 x 136 board. */
export const KITE_BOX = { x: 220, y: 14, width: 60, height: 136 } as const;

export const Kite = memo(function Kite({ width = KITE_BOX.width }: ObjectProps) {
  return (
    <ArtFrame vbX={KITE_BOX.x} vbY={KITE_BOX.y} vbWidth={KITE_BOX.width} vbHeight={KITE_BOX.height} width={width}>
      <G transform="translate(254 42) rotate(14)">
        <Path d="M0 -22L18 0L0 22L-18 0Z" fill={c.pink} stroke={c.ink} strokeWidth={2.5} strokeLinejoin="round" />
        <Path d="M0 -22L18 0H-18Z" fill={c.teal} stroke={c.ink} strokeWidth={2.5} strokeLinejoin="round" />
        <Path d="M0 -22V22" stroke={c.ink} strokeWidth={1.5} />
        <Path d="M0 22L-8 34H8Z" fill={c.marigold} stroke={c.ink} strokeWidth={2.5} strokeLinejoin="round" />
      </G>
      <Path d="M252 76Q238 116 258 146" fill="none" stroke={c.paper} strokeWidth={1} opacity={0.55} />
    </ArtFrame>
  );
});

/** A sagging line with a shirt, a lungi and a gamchha, drawn on a 166 x 54 board. */
export const CLOTHESLINE_BOX = { x: 228, y: 240, width: 166, height: 54 } as const;

export const Clothesline = memo(function Clothesline({ width = CLOTHESLINE_BOX.width }: ObjectProps) {
  return (
    <ArtFrame vbX={CLOTHESLINE_BOX.x} vbY={CLOTHESLINE_BOX.y} vbWidth={CLOTHESLINE_BOX.width} vbHeight={CLOTHESLINE_BOX.height} width={width}>
      <Path d="M232 248Q300 266 392 244" fill="none" stroke={art.soot} strokeWidth={2} />
      <Path d="M248 253l10-3 12 3 9 10-8 6-3-5v24h-20v-24l-4 5-7-7Z" fill={c.marigold} stroke={c.ink} strokeWidth={2.5} strokeLinejoin="round" />
      <Path d="M259 251v16" stroke={c.ink} strokeWidth={1.5} />
      <Path d="M290 258h26l4 32h-34Z" fill={c.teal} stroke={c.ink} strokeWidth={2.5} strokeLinejoin="round" />
      <Path d="M289 270h29M288 280h31M298 258l-2 32M308 258l2 32" stroke={c.paper} strokeWidth={1.6} />
      <Path d="M332 255l30-4v20l-6 4-6-4-6 5-6-4-6 3Z" fill={c.pink} stroke={c.ink} strokeWidth={2.5} strokeLinejoin="round" />
      <Circle cx={347} cy={262} r={4} fill={c.paper} />
    </ArtFrame>
  );
});
