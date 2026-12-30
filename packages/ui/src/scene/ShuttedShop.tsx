import { memo } from 'react';
import { Circle, G, Path, Rect } from 'react-native-svg';
import { colors } from '../tokens';
import { scenePeriods, useLoop } from './ambient';
import { art } from './art';
import { BlinkCircle } from './Blink';
import { ArtFrame, SceneGroup, SceneText } from './frame';

const c = colors('blackout');

/** The shop is drawn on a 390 x 404 board. */
export const SHOP_BOX = { width: 390, height: 404 } as const;

export interface ShuttedShopProps {
  /** Shop sign, e.g. তামাশা স্টোর. */
  name: string;
  /** Small line under the name, e.g. the proprietor. */
  owner: string;
  /** Painted on the shutter: what is missing (coming soon, locked, offline). */
  shutter: string;
  /** The joke on the counter card, two short lines. */
  counter: readonly [string, string];
  /** Rendered width in px. */
  width?: number;
  /** Show the crow peeking over the sign. */
  crow?: boolean;
  /** Stop the bulb, for example when off screen. */
  paused?: boolean;
}

/**
 * ShuttedShop: the half-shuttered তামাশা স্টোর for coming soon, locked packs,
 * empty and offline states. Eyes peek from the dark, a bulb hangs inside, the
 * cat sleeps on the counter and the counter card carries a shop joke.
 */
export const ShuttedShop = memo(function ShuttedShop({
  name,
  owner,
  shutter,
  counter,
  width = SHOP_BOX.width,
  crow = true,
  paused = false,
}: ShuttedShopProps) {
  const bulb = useLoop(scenePeriods.bulb, !paused);
  return (
    <ArtFrame
      vbWidth={SHOP_BOX.width}
      vbHeight={SHOP_BOX.height}
      width={width}
      overlay={
        <SceneGroup y={64}>
          <SceneText x={195} y={35} anchor="middle" size={22} color={c.paperBright}>
            {name}
          </SceneText>
          <SceneText x={195} y={48} anchor="middle" size={10} font="body" color={c.paper}>
            {owner}
          </SceneText>
          <SceneText x={195} y={135} anchor="middle" size={18} color={c.paper}>
            {shutter}
          </SceneText>
          <SceneGroup x={122} y={281} rotate={-2}>
            <SceneText x={73} y={19} anchor="middle" size={14} color={c.sindoor}>
              {counter[0]}
            </SceneText>
            <SceneText x={73} y={35} anchor="middle" size={14} color={c.ink}>
              {counter[1]}
            </SceneText>
          </SceneGroup>
        </SceneGroup>
      }
    >
      <G transform="translate(0 64)">
        <Rect x={24} y={70} width={342} height={266} rx={8} fill={art.tealDark} stroke={c.ink} strokeWidth={2.5} />
        <Path d="M32 80v248M358 80v248" fill="none" stroke={art.tealLight} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        <Rect x={52} y={8} width={286} height={50} rx={10} fill={c.paper} stroke={c.ink} strokeWidth={2.5} />
        <Rect x={59} y={14} width={272} height={38} rx={6} fill={c.sindoor} stroke={c.ink} strokeWidth={1.8} />
        <Circle cx={73} cy={33} r={8} fill={c.marigold} stroke={c.ink} strokeWidth={1.8} />
        <Circle cx={317} cy={33} r={8} fill={c.marigold} stroke={c.ink} strokeWidth={1.8} />
        <Path d="M80 8V0M310 8V0" fill="none" stroke={c.paper} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" />
        <Rect x={46} y={104} width={298} height={146} rx={4} fill={art.shutterDark} stroke={c.ink} strokeWidth={2.5} />
        <Circle cx={176} cy={206} r={7} fill={c.paper} stroke={c.ink} strokeWidth={0} />
        <Circle cx={178} cy={207} r={3.5} fill={c.ink} stroke={c.ink} strokeWidth={0} />
        <Circle cx={208} cy={206} r={7} fill={c.paper} stroke={c.ink} strokeWidth={0} />
        <Circle cx={210} cy={207} r={3.5} fill={c.ink} stroke={c.ink} strokeWidth={0} />
        <Path d="M168 193l16 5M216 193l-16 5" fill="none" stroke={c.paper} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
        <Path d="M58 150l4-3 4 3 4-3 4 3 4-3 4 3 v19 l-4 3-4-3-4 3-4-3-4 3-4-3z" fill={c.sindoor} stroke={c.ink} strokeWidth={1.8} strokeLinejoin="round" strokeLinecap="round" />
        <Circle cx={70} cy={161} r={5} fill={c.paper} stroke={c.ink} strokeWidth={1.5} />
        <Path d="M58 173l4-3 4 3 4-3 4 3 4-3 4 3 v19 l-4 3-4-3-4 3-4-3-4 3-4-3z" fill={c.marigold} stroke={c.ink} strokeWidth={1.8} strokeLinejoin="round" strokeLinecap="round" />
        <Circle cx={70} cy={184} r={5} fill={c.paper} stroke={c.ink} strokeWidth={1.5} />
        <Path d="M58 196l4-3 4 3 4-3 4 3 4-3 4 3 v19 l-4 3-4-3-4 3-4-3-4 3-4-3z" fill={c.teal} stroke={c.ink} strokeWidth={1.8} strokeLinejoin="round" strokeLinecap="round" />
        <Circle cx={70} cy={207} r={5} fill={c.paper} stroke={c.ink} strokeWidth={1.5} />
        <Path d="M58 219l4-3 4 3 4-3 4 3 4-3 4 3 v19 l-4 3-4-3-4 3-4-3-4 3-4-3z" fill={c.pink} stroke={c.ink} strokeWidth={1.8} strokeLinejoin="round" strokeLinecap="round" />
        <Circle cx={70} cy={230} r={5} fill={c.paper} stroke={c.ink} strokeWidth={1.5} />
        <Path d="M322 130v18" fill="none" stroke={c.paper} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        <Path d="M322 146q-22 14 -13.2 34q-8 4-10-2q4-16 10-32z" fill={c.marigold} stroke={c.ink} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        <Path d="M322 146q-6 14 -3.5999999999999996 34q-8 4-10-2q4-16 10-32z" fill={c.marigold} stroke={c.ink} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        <Path d="M322 146q14 14 8.4 34q-8 4-10-2q4-16 10-32z" fill={c.marigold} stroke={c.ink} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        <Rect x={46} y={104} width={298} height={9} rx={0} fill={c.tin} stroke={c.ink} strokeWidth={1.5} />
        <Rect x={46} y={113} width={298} height={9} rx={0} fill={art.tinDeep} stroke={c.ink} strokeWidth={1.5} />
        <Rect x={46} y={122} width={298} height={9} rx={0} fill={c.tin} stroke={c.ink} strokeWidth={1.5} />
        <Rect x={46} y={131} width={298} height={9} rx={0} fill={art.tinDeep} stroke={c.ink} strokeWidth={1.5} />
        <Rect x={46} y={140} width={298} height={9} rx={0} fill={c.tin} stroke={c.ink} strokeWidth={1.5} />
        <Rect x={46} y={149} width={298} height={11} rx={3} fill={c.tinLight} stroke={c.ink} strokeWidth={2.5} />
        <Rect x={180} y={152} width={30} height={6} rx={3} fill={c.ink} stroke={c.ink} strokeWidth={0} />
        <Path d="M38 62h39l-7.5 34q-21 18-42 0l10.5 -34z" fill={c.sindoor} stroke={c.ink} strokeWidth={2.2} strokeLinejoin="round" strokeLinecap="round" />
        <Path d="M77 62h39l-4.5 34q-21 18-42 0l7.5 -34z" fill={c.paper} stroke={c.ink} strokeWidth={2.2} strokeLinejoin="round" strokeLinecap="round" />
        <Path d="M116 62h39l-1.5 34q-21 18-42 0l4.5 -34z" fill={c.sindoor} stroke={c.ink} strokeWidth={2.2} strokeLinejoin="round" strokeLinecap="round" />
        <Path d="M155 62h39l1.5 34q-21 18-42 0l1.5 -34z" fill={c.paper} stroke={c.ink} strokeWidth={2.2} strokeLinejoin="round" strokeLinecap="round" />
        <Path d="M194 62h39l4.5 34q-21 18-42 0l-1.5 -34z" fill={c.sindoor} stroke={c.ink} strokeWidth={2.2} strokeLinejoin="round" strokeLinecap="round" />
        <Path d="M233 62h39l7.5 34q-21 18-42 0l-4.5 -34z" fill={c.paper} stroke={c.ink} strokeWidth={2.2} strokeLinejoin="round" strokeLinecap="round" />
        <Path d="M272 62h39l10.5 34q-21 18-42 0l-7.5 -34z" fill={c.sindoor} stroke={c.ink} strokeWidth={2.2} strokeLinejoin="round" strokeLinecap="round" />
        <Path d="M311 62h39l13.5 34q-21 18-42 0l-10.5 -34z" fill={c.paper} stroke={c.ink} strokeWidth={2.2} strokeLinejoin="round" strokeLinecap="round" />
        <Rect x={30} y={252} width={330} height={18} rx={4} fill={c.wood} stroke={c.ink} strokeWidth={2.5} />
        <Rect x={84} y={210} width={36} height={42} rx={10} fill={art.glassLight} stroke={c.ink} strokeWidth={2.5} fillOpacity={0.9} />
        <Rect x={89} y={203} width={26} height={9} rx={3} fill={c.sindoor} stroke={c.ink} strokeWidth={2.5} />
        <Circle cx={93} cy={245} r={4.5} fill={c.marigold} stroke={c.ink} strokeWidth={1.5} />
        <Circle cx={102} cy={245} r={4.5} fill={c.paper} stroke={c.ink} strokeWidth={1.5} />
        <Circle cx={111} cy={245} r={4.5} fill={c.pink} stroke={c.ink} strokeWidth={1.5} />
        <Circle cx={93} cy={236} r={4.5} fill={c.paper} stroke={c.ink} strokeWidth={1.5} />
        <Circle cx={102} cy={236} r={4.5} fill={c.pink} stroke={c.ink} strokeWidth={1.5} />
        <Circle cx={111} cy={236} r={4.5} fill={c.marigold} stroke={c.ink} strokeWidth={1.5} />
        <Circle cx={93} cy={227} r={4.5} fill={c.pink} stroke={c.ink} strokeWidth={1.5} />
        <Circle cx={102} cy={227} r={4.5} fill={c.marigold} stroke={c.ink} strokeWidth={1.5} />
        <Circle cx={111} cy={227} r={4.5} fill={c.paper} stroke={c.ink} strokeWidth={1.5} />
        <Path d="M90 218v18" fill="none" stroke={c.paperBright} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
        <Rect x={132} y={210} width={36} height={42} rx={10} fill={art.glassLight} stroke={c.ink} strokeWidth={2.5} fillOpacity={0.9} />
        <Rect x={137} y={203} width={26} height={9} rx={3} fill={c.teal} stroke={c.ink} strokeWidth={2.5} />
        <Circle cx={141} cy={245} r={4.5} fill={c.pink} stroke={c.ink} strokeWidth={1.5} />
        <Circle cx={150} cy={245} r={4.5} fill={c.teal} stroke={c.ink} strokeWidth={1.5} />
        <Circle cx={159} cy={245} r={4.5} fill={c.paper} stroke={c.ink} strokeWidth={1.5} />
        <Circle cx={141} cy={236} r={4.5} fill={c.teal} stroke={c.ink} strokeWidth={1.5} />
        <Circle cx={150} cy={236} r={4.5} fill={c.paper} stroke={c.ink} strokeWidth={1.5} />
        <Circle cx={159} cy={236} r={4.5} fill={c.pink} stroke={c.ink} strokeWidth={1.5} />
        <Circle cx={141} cy={227} r={4.5} fill={c.paper} stroke={c.ink} strokeWidth={1.5} />
        <Circle cx={150} cy={227} r={4.5} fill={c.pink} stroke={c.ink} strokeWidth={1.5} />
        <Circle cx={159} cy={227} r={4.5} fill={c.teal} stroke={c.ink} strokeWidth={1.5} />
        <Path d="M138 218v18" fill="none" stroke={c.paperBright} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
        <Rect x={278} y={210} width={36} height={42} rx={10} fill={art.glassLight} stroke={c.ink} strokeWidth={2.5} fillOpacity={0.9} />
        <Rect x={283} y={203} width={26} height={9} rx={3} fill={c.marigold} stroke={c.ink} strokeWidth={2.5} />
        <Circle cx={287} cy={245} r={4.5} fill={art.copper} stroke={c.ink} strokeWidth={1.5} />
        <Circle cx={296} cy={245} r={4.5} fill={c.marigold} stroke={c.ink} strokeWidth={1.5} />
        <Circle cx={305} cy={245} r={4.5} fill={art.copper} stroke={c.ink} strokeWidth={1.5} />
        <Circle cx={287} cy={236} r={4.5} fill={c.marigold} stroke={c.ink} strokeWidth={1.5} />
        <Circle cx={296} cy={236} r={4.5} fill={art.copper} stroke={c.ink} strokeWidth={1.5} />
        <Circle cx={305} cy={236} r={4.5} fill={art.copper} stroke={c.ink} strokeWidth={1.5} />
        <Circle cx={287} cy={227} r={4.5} fill={art.copper} stroke={c.ink} strokeWidth={1.5} />
        <Circle cx={296} cy={227} r={4.5} fill={art.copper} stroke={c.ink} strokeWidth={1.5} />
        <Circle cx={305} cy={227} r={4.5} fill={c.marigold} stroke={c.ink} strokeWidth={1.5} />
        <Path d="M284 218v18" fill="none" stroke={c.paperBright} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
        <Rect x={34} y={276} width={322} height={54} rx={6} fill={c.terracotta} stroke={c.ink} strokeWidth={2.5} />
        <Path d="M66 276v54" fill="none" stroke={art.woodDark} strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round" />
        <Path d="M106 276v54" fill="none" stroke={art.woodDark} strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round" />
        <Path d="M146 276v54" fill="none" stroke={art.woodDark} strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round" />
        <Path d="M186 276v54" fill="none" stroke={art.woodDark} strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round" />
        <Path d="M226 276v54" fill="none" stroke={art.woodDark} strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round" />
        <Path d="M266 276v54" fill="none" stroke={art.woodDark} strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round" />
        <Path d="M306 276v54" fill="none" stroke={art.woodDark} strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round" />
        <Path d="M346 276v54" fill="none" stroke={art.woodDark} strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round" />
        <G transform="translate(122 281) rotate(-2)">
          <Rect x={0} y={0} width={146} height={42} rx={6} fill={c.paper} stroke={c.ink} strokeWidth={2.5} />
        </G>
        <G transform="translate(328 226) rotate(0)">
          <Path d="M2 26q-6-24 14-24q22 0 18 24z" fill={c.cat} stroke={c.ink} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
          <Path d="M-2 8V-12l10 8q6-2 12 0l10-8V8q0 14-16 14T-2 8z" fill={c.cat} stroke={c.ink} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
          <Path d="M5 6q3 3 7 0M18 6q3 3 7 0M13 13q3 3 6 0M-8 10l10 1M28 11l10-1" fill="none" stroke={c.ink} strokeWidth={1.6} strokeLinejoin="round" strokeLinecap="round" />
        </G>
        <Path d="M236 160v18" fill="none" stroke={c.paper} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        <BlinkCircle clock={bulb} cx={236} cy={188} r={11} fill={c.marigold} stroke={c.ink} strokeWidth={2.5} />
        <Rect x={230} y={175} width={12} height={6} rx={2} fill={art.paperDim} stroke={c.ink} strokeWidth={1.8} />
        <Path d="M218 188h-8M254 188h8M224 202l-5 6M248 202l5 6" fill="none" stroke={c.marigold} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
      </G>
      {crow ? (
        <G transform="translate(262 8)">
          <Path d="M0 40q4-20 22-22q2-16 20-12q12 4 10 18l18 8-20 4q-4 22-30 20l-22 14 8-18-12-4z" fill={c.ink} stroke={c.tinLight} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
          <Circle cx={42} cy={16} r={5} fill={c.paper} stroke={c.ink} strokeWidth={0} />
          <Circle cx={43} cy={17} r={2.5} fill={c.ink} stroke={c.ink} strokeWidth={0} />
          <Path d="M32 6q8-6 18-2" fill="none" stroke={c.paper} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
          <Path d="M28 56v10M40 54v12" fill="none" stroke={c.marigold} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
        </G>
      ) : null}
    </ArtFrame>
  );
});
