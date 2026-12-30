import { art, BlinkPath, colors, scenePeriods, useLoop } from '@tamasha/ui';
import { memo } from 'react';
import Svg, { Circle, G, Path } from 'react-native-svg';
import type { Season } from '../logic';

const c = colors('blackout');

/** Season pieces over the sky, on a 390 x 330 board. */
export const SEASON_BOX = { width: 390, height: 330 } as const;

/** পৌষ kites, বর্ষা (rain is a separate overlay), বৈশাখ alpona flower and bunting, ঈদ moon and stars. */
export const SeasonDecor = memo(function SeasonDecor({ season, width, paused }: { season: Season; width: number; paused?: boolean }) {
  const bulb = useLoop(scenePeriods.bulb, !paused && season === 'eid');
  return (
    <Svg width={width} height={(width * SEASON_BOX.height) / SEASON_BOX.width} viewBox="0 0 390 330" pointerEvents="none">
      {season === 'poush' ? (
        <G>
          {/* class=sway */}
          <G transform="translate(196 118) rotate(-20)">
            <Path d="M0 -14L12 0L0 14L-12 0Z" fill={c.marigold} stroke={c.ink} strokeWidth={2.5} strokeLinejoin="round" />
            <Path d="M0 14L-5 22H5Z" fill={c.sindoor} stroke={c.ink} strokeWidth={2.5} strokeLinejoin="round" />
          </G>
          {/* class=sway */}
          <G transform="translate(360 104) rotate(18)">
            <Path d="M0 -14L12 0L0 14L-12 0Z" fill={c.teal} stroke={c.ink} strokeWidth={2.5} strokeLinejoin="round" />
            <Path d="M0 14L-5 22H5Z" fill={c.marigold} stroke={c.ink} strokeWidth={2.5} strokeLinejoin="round" />
          </G>
          {/* class=sway */}
          <G transform="translate(40 160) rotate(-12)">
            <Path d="M0 -14L12 0L0 14L-12 0Z" fill={c.sindoor} stroke={c.ink} strokeWidth={2.5} strokeLinejoin="round" />
            <Path d="M0 14L-5 22H5Z" fill={c.teal} stroke={c.ink} strokeWidth={2.5} strokeLinejoin="round" />
          </G>
        </G>
      ) : null}
      {season === 'boishakh' ? (
        <G fill="none" stroke={c.paperBright} strokeWidth={2}>
          <G transform="translate(196 122)">
            <Path d="M0 -10Q-9 -24 0 -34Q9 -24 0 -10Z" transform="rotate(0)" />
            <Path d="M0 -10Q-9 -24 0 -34Q9 -24 0 -10Z" transform="rotate(45)" />
            <Path d="M0 -10Q-9 -24 0 -34Q9 -24 0 -10Z" transform="rotate(90)" />
            <Path d="M0 -10Q-9 -24 0 -34Q9 -24 0 -10Z" transform="rotate(135)" />
            <Path d="M0 -10Q-9 -24 0 -34Q9 -24 0 -10Z" transform="rotate(180)" />
            <Path d="M0 -10Q-9 -24 0 -34Q9 -24 0 -10Z" transform="rotate(225)" />
            <Path d="M0 -10Q-9 -24 0 -34Q9 -24 0 -10Z" transform="rotate(270)" />
            <Path d="M0 -10Q-9 -24 0 -34Q9 -24 0 -10Z" transform="rotate(315)" />
            <Circle r={7} fill={c.sindoor} />
          </G>
          <Path d="M0 308q13-22 26 0q-13 10-26 0Z" fill={c.sindoor} />
          <Path d="M28 308q13-22 26 0q-13 10-26 0Z" fill={c.sindoor} />
          <Path d="M56 308q13-22 26 0q-13 10-26 0Z" fill={c.sindoor} />
          <Path d="M84 308q13-22 26 0q-13 10-26 0Z" fill={c.sindoor} />
          <Path d="M112 308q13-22 26 0q-13 10-26 0Z" fill={c.sindoor} />
          <Path d="M140 308q13-22 26 0q-13 10-26 0Z" fill={c.sindoor} />
          <Path d="M168 308q13-22 26 0q-13 10-26 0Z" fill={c.sindoor} />
          <Path d="M196 308q13-22 26 0q-13 10-26 0Z" fill={c.sindoor} />
          <Path d="M224 308q13-22 26 0q-13 10-26 0Z" fill={c.sindoor} />
          <Path d="M252 308q13-22 26 0q-13 10-26 0Z" fill={c.sindoor} />
          <Path d="M280 308q13-22 26 0q-13 10-26 0Z" fill={c.sindoor} />
          <Path d="M308 308q13-22 26 0q-13 10-26 0Z" fill={c.sindoor} />
          <Path d="M336 308q13-22 26 0q-13 10-26 0Z" fill={c.sindoor} />
          <Path d="M364 308q13-22 26 0q-13 10-26 0Z" fill={c.sindoor} />
        </G>
      ) : null}
      {season === 'eid' ? (
        <G>
          <Circle cx={190} cy={132} r={28} fill={art.glow} />
          <Circle cx={201} cy={124} r={25} fill={c.night} />
          <Path d="M176 0V30" stroke={c.paper} strokeWidth={1} />
          <BlinkPath clock={bulb} offset={0} d="M176 30l4 9 10 2-8 6 2 10-8-5-8 5 2-10-8-6 10-2Z" fill={c.marigold} />
          <Path d="M214 0V58" stroke={c.paper} strokeWidth={1} />
          <BlinkPath clock={bulb} offset={0.6} d="M214 58l4 9 10 2-8 6 2 10-8-5-8 5 2-10-8-6 10-2Z" fill={c.pink} />
          <Path d="M372 0V70" stroke={c.paper} strokeWidth={1} />
          <BlinkPath clock={bulb} offset={1.2} d="M372 70l4 9 10 2-8 6 2 10-8-5-8 5 2-10-8-6 10-2Z" fill={c.teal} />
          <Path d="M16 0V130" stroke={c.paper} strokeWidth={1} />
          <BlinkPath clock={bulb} offset={1.8} d="M16 130l4 9 10 2-8 6 2 10-8-5-8 5 2-10-8-6 10-2Z" fill={c.marigold} />
        </G>
      ) : null}
    </Svg>
  );
});

/** The grey stain and faded alpona under the game cards, on the wall board (390 x 544, mock top 300). */
export const WallDecor = memo(function WallDecor({ width }: { width: number }) {
  return (
    <Svg width={width} height={(width * 544) / 390} viewBox="0 0 390 544" pointerEvents="none">
      <Path d="M300 180q40 -14 100 6v60q-50 22 -76 -4q-34 -16 -24 -62Z" fill={art.stain} opacity={0.7} />
      <G fill="none" stroke={c.paper} strokeWidth={1.6} opacity={0.22}>
        <Path d="M0 -12Q-16 -34 0 -48Q16 -34 0 -12Z" transform="translate(372 262) rotate(0)" />
        <Path d="M0 -12Q-16 -34 0 -48Q16 -34 0 -12Z" transform="translate(372 262) rotate(45)" />
        <Path d="M0 -12Q-16 -34 0 -48Q16 -34 0 -12Z" transform="translate(372 262) rotate(90)" />
        <Path d="M0 -12Q-16 -34 0 -48Q16 -34 0 -12Z" transform="translate(372 262) rotate(135)" />
        <Path d="M0 -12Q-16 -34 0 -48Q16 -34 0 -12Z" transform="translate(372 262) rotate(180)" />
        <Path d="M0 -12Q-16 -34 0 -48Q16 -34 0 -12Z" transform="translate(372 262) rotate(225)" />
        <Path d="M0 -12Q-16 -34 0 -48Q16 -34 0 -12Z" transform="translate(372 262) rotate(270)" />
        <Path d="M0 -12Q-16 -34 0 -48Q16 -34 0 -12Z" transform="translate(372 262) rotate(315)" />
        <Circle cx={372} cy={262} r={10} />
      </G>
    </Svg>
  );
});

/** Rain streaks (বর্ষা), on the 390 x 844 screen board. */
export const RAIN_PATHS = (
  <G stroke={art.rain} strokeWidth={1.5} opacity={0.45}>
    <Path d="M205 476l-7 22" />
    <Path d="M25 739l-7 22" />
    <Path d="M100 623l-7 22" />
    <Path d="M192 -29l-7 22" />
    <Path d="M50 224l-7 22" />
    <Path d="M128 242l-7 22" />
    <Path d="M174 523l-7 22" />
    <Path d="M276 480l-7 22" />
    <Path d="M212 493l-7 22" />
    <Path d="M290 826l-7 22" />
    <Path d="M51 613l-7 22" />
    <Path d="M227 788l-7 22" />
    <Path d="M330 38l-7 22" />
    <Path d="M281 571l-7 22" />
    <Path d="M342 737l-7 22" />
    <Path d="M23 355l-7 22" />
    <Path d="M81 355l-7 22" />
    <Path d="M241 133l-7 22" />
    <Path d="M253 514l-7 22" />
    <Path d="M312 570l-7 22" />
    <Path d="M29 399l-7 22" />
    <Path d="M253 390l-7 22" />
    <Path d="M145 499l-7 22" />
    <Path d="M204 572l-7 22" />
    <Path d="M159 334l-7 22" />
    <Path d="M271 252l-7 22" />
    <Path d="M247 630l-7 22" />
    <Path d="M138 534l-7 22" />
    <Path d="M145 639l-7 22" />
    <Path d="M366 725l-7 22" />
    <Path d="M151 -13l-7 22" />
    <Path d="M7 751l-7 22" />
    <Path d="M125 559l-7 22" />
    <Path d="M21 608l-7 22" />
    <Path d="M80 378l-7 22" />
    <Path d="M386 660l-7 22" />
    <Path d="M199 14l-7 22" />
    <Path d="M161 726l-7 22" />
    <Path d="M203 11l-7 22" />
    <Path d="M297 700l-7 22" />
    <Path d="M163 35l-7 22" />
    <Path d="M408 189l-7 22" />
    <Path d="M219 696l-7 22" />
    <Path d="M244 216l-7 22" />
    <Path d="M386 209l-7 22" />
    <Path d="M23 495l-7 22" />
    <Path d="M50 789l-7 22" />
    <Path d="M370 439l-7 22" />
    <Path d="M73 796l-7 22" />
    <Path d="M125 578l-7 22" />
    <Path d="M361 77l-7 22" />
    <Path d="M25 599l-7 22" />
    <Path d="M213 426l-7 22" />
    <Path d="M60 168l-7 22" />
    <Path d="M26 325l-7 22" />
    <Path d="M270 118l-7 22" />
    <Path d="M63 332l-7 22" />
    <Path d="M226 103l-7 22" />
    <Path d="M341 386l-7 22" />
    <Path d="M233 575l-7 22" />
    <Path d="M134 614l-7 22" />
    <Path d="M298 658l-7 22" />
    <Path d="M214 332l-7 22" />
    <Path d="M398 721l-7 22" />
    <Path d="M271 794l-7 22" />
    <Path d="M70 257l-7 22" />
    <Path d="M375 91l-7 22" />
    <Path d="M122 452l-7 22" />
    <Path d="M58 475l-7 22" />
    <Path d="M158 763l-7 22" />
    <Path d="M259 599l-7 22" />
    <Path d="M183 241l-7 22" />
    <Path d="M139 584l-7 22" />
    <Path d="M350 702l-7 22" />
    <Path d="M289 675l-7 22" />
    <Path d="M302 154l-7 22" />
    <Path d="M324 245l-7 22" />
    <Path d="M385 205l-7 22" />
    <Path d="M97 214l-7 22" />
    <Path d="M257 628l-7 22" />
    <Path d="M100 659l-7 22" />
    <Path d="M20 603l-7 22" />
    <Path d="M31 -31l-7 22" />
    <Path d="M138 225l-7 22" />
    <Path d="M217 -13l-7 22" />
    <Path d="M319 -2l-7 22" />
    <Path d="M52 187l-7 22" />
    <Path d="M277 244l-7 22" />
    <Path d="M37 733l-7 22" />
    <Path d="M44 652l-7 22" />
    <Path d="M82 523l-7 22" />
    <Path d="M120 606l-7 22" />
    <Path d="M191 455l-7 22" />
    <Path d="M245 322l-7 22" />
    <Path d="M107 306l-7 22" />
    <Path d="M175 466l-7 22" />
    <Path d="M381 96l-7 22" />
    <Path d="M38 781l-7 22" />
    <Path d="M61 418l-7 22" />
    <Path d="M414 801l-7 22" />
    <Path d="M319 818l-7 22" />
    <Path d="M393 747l-7 22" />
    <Path d="M109 415l-7 22" />
    <Path d="M217 725l-7 22" />
    <Path d="M132 359l-7 22" />
    <Path d="M414 114l-7 22" />
    <Path d="M188 117l-7 22" />
    <Path d="M334 816l-7 22" />
    <Path d="M305 293l-7 22" />
    <Path d="M148 521l-7 22" />
  </G>
);

/** Confetti squares for "current's back", on the 390 x 844 screen board. */
export const CONFETTI: readonly { x: number; y: number; fill: string }[] = [
  { x: 104, y: 308, fill: c.teal },
  { x: 307, y: 139, fill: c.paper },
  { x: 175, y: 130, fill: c.marigold },
  { x: 231, y: 378, fill: c.paper },
  { x: 360, y: 327, fill: c.teal },
  { x: 14, y: 128, fill: c.teal },
  { x: 119, y: 428, fill: c.marigold },
  { x: 365, y: 245, fill: c.paper },
  { x: 365, y: 257, fill: c.teal },
  { x: 83, y: 202, fill: c.teal },
  { x: 346, y: 461, fill: c.teal },
  { x: 197, y: 150, fill: c.teal },
  { x: 235, y: 381, fill: c.teal },
  { x: 234, y: 361, fill: c.teal },
  { x: 244, y: 252, fill: c.pink },
  { x: 214, y: 463, fill: c.pink },
  { x: 53, y: 275, fill: c.teal },
  { x: 22, y: 276, fill: c.paper },
  { x: 309, y: 288, fill: c.pink },
  { x: 298, y: 278, fill: c.paper },
  { x: 286, y: 169, fill: c.pink },
  { x: 100, y: 135, fill: c.paper },
  { x: 154, y: 505, fill: c.marigold },
  { x: 123, y: 354, fill: c.marigold },
  { x: 288, y: 171, fill: c.teal },
  { x: 21, y: 423, fill: c.paper },
  { x: 42, y: 387, fill: c.teal },
  { x: 289, y: 133, fill: c.teal },
  { x: 51, y: 230, fill: c.marigold },
  { x: 170, y: 133, fill: c.marigold },
  { x: 334, y: 424, fill: c.pink },
  { x: 59, y: 471, fill: c.paper },
  { x: 135, y: 454, fill: c.pink },
  { x: 260, y: 481, fill: c.teal },
  { x: 245, y: 291, fill: c.teal },
  { x: 182, y: 503, fill: c.teal },
  { x: 354, y: 159, fill: c.paper },
  { x: 259, y: 365, fill: c.marigold },
  { x: 326, y: 113, fill: c.paper },
  { x: 351, y: 268, fill: c.marigold },
  { x: 203, y: 516, fill: c.marigold },
  { x: 247, y: 367, fill: c.marigold },
  { x: 278, y: 275, fill: c.marigold },
  { x: 66, y: 305, fill: c.paper },
  { x: 84, y: 215, fill: c.pink },
  { x: 335, y: 282, fill: c.pink },
  { x: 174, y: 194, fill: c.paper },
  { x: 227, y: 360, fill: c.teal },
  { x: 150, y: 120, fill: c.paper },
  { x: 167, y: 464, fill: c.marigold },
  { x: 165, y: 421, fill: c.pink },
  { x: 101, y: 121, fill: c.paper },
  { x: 18, y: 389, fill: c.paper },
  { x: 28, y: 250, fill: c.marigold },
  { x: 111, y: 184, fill: c.teal },
  { x: 121, y: 391, fill: c.pink },
  { x: 317, y: 457, fill: c.paper },
  { x: 314, y: 350, fill: c.pink },
  { x: 236, y: 184, fill: c.teal },
  { x: 216, y: 178, fill: c.teal },
];
