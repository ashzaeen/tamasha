import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';
import { colors, type Theme } from '../tokens';
import { scenePeriods, useLoop } from './ambient';
import { art } from './art';
import { BlinkCircle } from './Blink';

/** The sky is drawn on a 390 x 320 board and scaled to the width it is given. */
export const SKY_SIZE = { width: 390, height: 320 } as const;

/** Fixed (theme-free) colours for the cab bodies. */
const base = colors('blackout');

const CABS = [
  { x: 322, y: 120, fill: base.pink },
  { x: 371, y: 141, fill: base.marigold },
  { x: 392, y: 190, fill: base.teal },
  { x: 252, y: 190, fill: base.pink },
  { x: 273, y: 141, fill: base.marigold },
  { x: 273, y: 239, fill: base.teal },
  { x: 371, y: 239, fill: base.pink },
  { x: 322, y: 260, fill: base.marigold },
] as const;

export interface SkyProps {
  /** Rendered width in px. Height is width x 320 / 390. */
  width?: number;
  theme?: Theme;
  /** Pause the wheel and bulbs, for example when the screen is not visible. */
  paused?: boolean;
}

/**
 * Backgrounds, sky: stars, moon, the ferris wheel (40s a turn), two rows of
 * rooftops with lit windows, and sagging wires with bulbs (2.3s blink).
 * All motion runs on the UI thread and stops under reduced motion.
 */
export const Sky = memo(function Sky({ width = SKY_SIZE.width, theme = 'blackout', paused = false }: SkyProps) {
  const c = colors(theme);
  const k = width / SKY_SIZE.width;
  const wheel = useLoop(scenePeriods.wheel, !paused);
  const bulb = useLoop(scenePeriods.bulb, !paused);
  return (
    <View style={{ width, height: SKY_SIZE.height * k, overflow: 'hidden' }} pointerEvents="none">
      <View style={[styles.board, { transform: [{ scale: k }] }]}>
        <Svg width={SKY_SIZE.width} height={SKY_SIZE.height} style={StyleSheet.absoluteFill}>
          <Rect x={0} y={0} width={SKY_SIZE.width} height={SKY_SIZE.height} fill={c.night} />
             <Circle cx={169} cy={42} r={1} fill={c.paper} opacity={0.8} />
             <Circle cx={28} cy={22} r={1.4} fill={c.paper} opacity={0.3} />
             <Circle cx={191} cy={153} r={0.7} fill={c.paper} opacity={0.8} />
             <Circle cx={113} cy={13} r={0.7} fill={c.paper} opacity={0.5} />
             <Circle cx={218} cy={21} r={0.7} fill={c.paper} opacity={0.3} />
             <Circle cx={286} cy={112} r={0.7} fill={c.paper} opacity={0.8} />
             <Circle cx={67} cy={61} r={1.4} fill={c.paper} opacity={0.8} />
             <Circle cx={302} cy={19} r={1.4} fill={c.paper} opacity={0.8} />
             <Circle cx={207} cy={16} r={0.7} fill={c.paper} opacity={0.3} />
             <Circle cx={289} cy={38} r={1} fill={c.paper} opacity={0.5} />
             <Circle cx={77} cy={142} r={0.7} fill={c.paper} opacity={0.8} />
             <Circle cx={161} cy={147} r={1.4} fill={c.paper} opacity={0.3} />
             <Circle cx={56} cy={152} r={1.4} fill={c.paper} opacity={0.8} />
             <Circle cx={100} cy={99} r={0.7} fill={c.paper} opacity={0.8} />
             <Circle cx={368} cy={20} r={1.4} fill={c.paper} opacity={0.3} />
             <Circle cx={320} cy={56} r={1} fill={c.paper} opacity={0.8} />
             <Circle cx={276} cy={113} r={1} fill={c.paper} opacity={0.5} />
             <Circle cx={303} cy={120} r={1} fill={c.paper} opacity={0.5} />
             <Circle cx={131} cy={50} r={1.4} fill={c.paper} opacity={0.3} />
             <Circle cx={45} cy={151} r={1} fill={c.paper} opacity={0.8} />
             <Circle cx={257} cy={91} r={1.4} fill={c.paper} opacity={0.5} />
             <Circle cx={151} cy={159} r={0.7} fill={c.paper} opacity={0.3} />
             <Circle cx={266} cy={111} r={0.7} fill={c.paper} opacity={0.5} />
             <Circle cx={81} cy={129} r={1} fill={c.paper} opacity={0.3} />
             <Circle cx={346} cy={23} r={1.4} fill={c.paper} opacity={0.8} />
             <Circle cx={164} cy={91} r={1.4} fill={c.paper} opacity={0.5} />
             <Circle cx={308} cy={131} r={1.4} fill={c.paper} opacity={0.5} />
             <Circle cx={39} cy={27} r={1} fill={c.paper} opacity={0.5} />
             <Circle cx={360} cy={20} r={0.7} fill={c.paper} opacity={0.8} />
             <Circle cx={363} cy={83} r={1.4} fill={c.paper} opacity={0.8} />
             <Circle cx={352} cy={118} r={1} fill={c.paper} opacity={0.8} />
             <Circle cx={201} cy={92} r={0.7} fill={c.paper} opacity={0.5} />
             <Circle cx={185} cy={47} r={1.4} fill={c.paper} opacity={0.3} />
             <Circle cx={256} cy={19} r={0.7} fill={c.paper} opacity={0.5} />
             <Circle cx={70} cy={67} r={1} fill={c.paper} opacity={0.5} />
             <Circle cx={258} cy={24} r={0.7} fill={c.paper} opacity={0.5} />
             <Circle cx={209} cy={144} r={1} fill={c.paper} opacity={0.3} />
             <Circle cx={224} cy={144} r={1} fill={c.paper} opacity={0.8} />
             <Circle cx={216} cy={95} r={1.4} fill={c.paper} opacity={0.5} />
             <Circle cx={122} cy={42} r={0.7} fill={c.paper} opacity={0.3} />
             <Circle cx={81} cy={63} r={1.4} fill={c.paper} opacity={0.3} />
             <Circle cx={10} cy={128} r={1.4} fill={c.paper} opacity={0.3} />
             <Circle cx={138} cy={76} r={0.7} fill={c.paper} opacity={0.3} />
             <Circle cx={218} cy={140} r={1} fill={c.paper} opacity={0.8} />
             <Circle cx={293} cy={85} r={0.7} fill={c.paper} opacity={0.8} />
             <Circle cx={267} cy={162} r={1.4} fill={c.paper} opacity={0.8} />
             <Circle cx={382} cy={17} r={1} fill={c.paper} opacity={0.8} />
             <Circle cx={290} cy={104} r={1} fill={c.paper} opacity={0.5} />
             <Circle cx={205} cy={30} r={1} fill={c.paper} opacity={0.8} />
             <Circle cx={209} cy={19} r={0.7} fill={c.paper} opacity={0.3} />
             <Circle cx={110} cy={116} r={0.7} fill={c.paper} opacity={0.3} />
             <Circle cx={178} cy={157} r={0.7} fill={c.paper} opacity={0.3} />
             <Circle cx={4} cy={149} r={0.7} fill={c.paper} opacity={0.8} />
             <Circle cx={55} cy={97} r={1.4} fill={c.paper} opacity={0.3} />
             <Circle cx={40} cy={57} r={1.4} fill={c.paper} opacity={0.5} />
             <Circle cx={256} cy={96} r={19} fill={c.paper} />
             <Circle cx={264} cy={90} r={17} fill={c.night} />
          <Path d="M322 190L292 300M322 190L352 300" stroke={art.wheel} strokeWidth={2.5} fill="none" />
        </Svg>
        <Wheel clock={wheel} />
        <Svg width={SKY_SIZE.width} height={SKY_SIZE.height} style={StyleSheet.absoluteFill}>
             <Rect x={-6} y={215} width={32} height={145} rx={0} fill={c.skyFar} />
             <Rect x={-1} y={202} width={15} height={11} rx={3} fill={c.skyFar} />
             <Rect x={0} y={212} width={2} height={4} rx={0} fill={c.skyFar} />
             <Rect x={11} y={212} width={2} height={4} rx={0} fill={c.skyFar} />
             <Rect x={24} y={217} width={39} height={143} rx={0} fill={c.skyFar} />
             <Rect x={29} y={204} width={15} height={11} rx={3} fill={c.skyFar} />
             <Rect x={30} y={214} width={2} height={4} rx={0} fill={c.skyFar} />
             <Rect x={41} y={214} width={2} height={4} rx={0} fill={c.skyFar} />
             <Rect x={61} y={248} width={31} height={112} rx={0} fill={c.skyFar} />
             <Rect x={90} y={225} width={42} height={135} rx={0} fill={c.skyFar} />
             <Rect x={95} y={212} width={15} height={11} rx={3} fill={c.skyFar} />
             <Rect x={96} y={222} width={2} height={4} rx={0} fill={c.skyFar} />
             <Rect x={107} y={222} width={2} height={4} rx={0} fill={c.skyFar} />
             <Rect x={130} y={246} width={30} height={114} rx={0} fill={c.skyFar} />
             <Rect x={135} y={233} width={15} height={11} rx={3} fill={c.skyFar} />
             <Rect x={136} y={243} width={2} height={4} rx={0} fill={c.skyFar} />
             <Rect x={147} y={243} width={2} height={4} rx={0} fill={c.skyFar} />
             <Rect x={158} y={208} width={38} height={152} rx={0} fill={c.skyFar} />
             <Rect x={163} y={195} width={15} height={11} rx={3} fill={c.skyFar} />
             <Rect x={164} y={205} width={2} height={4} rx={0} fill={c.skyFar} />
             <Rect x={175} y={205} width={2} height={4} rx={0} fill={c.skyFar} />
             <Rect x={194} y={245} width={50} height={115} rx={0} fill={c.skyFar} />
             <Rect x={199} y={232} width={15} height={11} rx={3} fill={c.skyFar} />
             <Rect x={200} y={242} width={2} height={4} rx={0} fill={c.skyFar} />
             <Rect x={211} y={242} width={2} height={4} rx={0} fill={c.skyFar} />
             <Rect x={242} y={222} width={34} height={138} rx={0} fill={c.skyFar} />
             <Rect x={247} y={209} width={15} height={11} rx={3} fill={c.skyFar} />
             <Rect x={248} y={219} width={2} height={4} rx={0} fill={c.skyFar} />
             <Rect x={259} y={219} width={2} height={4} rx={0} fill={c.skyFar} />
             <Rect x={274} y={221} width={50} height={139} rx={0} fill={c.skyFar} />
             <Rect x={322} y={214} width={37} height={146} rx={0} fill={c.skyFar} />
             <Rect x={357} y={222} width={36} height={138} rx={0} fill={c.skyFar} />
             <Rect x={362} y={209} width={15} height={11} rx={3} fill={c.skyFar} />
             <Rect x={363} y={219} width={2} height={4} rx={0} fill={c.skyFar} />
             <Rect x={374} y={219} width={2} height={4} rx={0} fill={c.skyFar} />
             <Rect x={391} y={233} width={33} height={127} rx={0} fill={c.skyFar} />
             <Path d="M416 233v-18M410 219h12" stroke={c.skyFar} strokeWidth={2} />
             <Rect x={-6} y={274} width={52} height={112} rx={0} fill={c.skyNear} />
             <Rect x={-1} y={261} width={15} height={11} rx={3} fill={c.skyNear} />
             <Rect x={0} y={271} width={2} height={4} rx={0} fill={c.skyNear} />
             <Rect x={11} y={271} width={2} height={4} rx={0} fill={c.skyNear} />
             <Rect x={33} y={298} width={5} height={7} rx={1} fill={c.marigold} opacity={0.9} />
             <Rect x={33} y={313} width={5} height={7} rx={1} fill={c.marigold} opacity={0.9} />
             <Rect x={44} y={276} width={36} height={110} rx={0} fill={c.skyNear} />
             <Rect x={49} y={263} width={15} height={11} rx={3} fill={c.skyNear} />
             <Rect x={50} y={273} width={2} height={4} rx={0} fill={c.skyNear} />
             <Rect x={61} y={273} width={2} height={4} rx={0} fill={c.skyNear} />
             <Rect x={78} y={301} width={39} height={85} rx={0} fill={c.skyNear} />
             <Rect x={83} y={288} width={15} height={11} rx={3} fill={c.skyNear} />
             <Rect x={84} y={298} width={2} height={4} rx={0} fill={c.skyNear} />
             <Rect x={95} y={298} width={2} height={4} rx={0} fill={c.skyNear} />
             <Rect x={115} y={267} width={47} height={119} rx={0} fill={c.skyNear} />
             <Path d="M154 267v-18M148 253h12" stroke={c.skyNear} strokeWidth={2} />
             <Rect x={121} y={306} width={5} height={7} rx={1} fill={c.marigold} opacity={0.9} />
             <Rect x={160} y={285} width={48} height={101} rx={0} fill={c.skyNear} />
             <Rect x={165} y={272} width={15} height={11} rx={3} fill={c.skyNear} />
             <Rect x={166} y={282} width={2} height={4} rx={0} fill={c.skyNear} />
             <Rect x={177} y={282} width={2} height={4} rx={0} fill={c.skyNear} />
             <Rect x={188} y={294} width={5} height={7} rx={1} fill={c.marigold} opacity={0.9} />
             <Rect x={199} y={309} width={5} height={7} rx={1} fill={c.marigold} opacity={0.9} />
             <Rect x={206} y={277} width={46} height={109} rx={0} fill={c.skyNear} />
             <Path d="M244 277v-18M238 263h12" stroke={c.skyNear} strokeWidth={2} />
             <Rect x={234} y={286} width={5} height={7} rx={1} fill={c.marigold} opacity={0.9} />
             <Rect x={250} y={298} width={44} height={88} rx={0} fill={c.skyNear} />
             <Rect x={255} y={285} width={15} height={11} rx={3} fill={c.skyNear} />
             <Rect x={256} y={295} width={2} height={4} rx={0} fill={c.skyNear} />
             <Rect x={267} y={295} width={2} height={4} rx={0} fill={c.skyNear} />
             <Rect x={292} y={293} width={36} height={93} rx={0} fill={c.skyNear} />
             <Rect x={297} y={280} width={15} height={11} rx={3} fill={c.skyNear} />
             <Rect x={298} y={290} width={2} height={4} rx={0} fill={c.skyNear} />
             <Rect x={309} y={290} width={2} height={4} rx={0} fill={c.skyNear} />
             <Rect x={326} y={303} width={32} height={83} rx={0} fill={c.skyNear} />
             <Path d="M350 303v-18M344 289h12" stroke={c.skyNear} strokeWidth={2} />
             <Rect x={356} y={280} width={44} height={106} rx={0} fill={c.skyNear} />
             <G fill="none" stroke={art.soot} strokeWidth={2}>
               <Path d="M-5 150Q190 214 395 138" />
               <Path d="M-5 168Q200 232 395 160" />
               <Path d="M-5 132Q150 222 395 196" strokeWidth={1.2} />
               <Path d="M60 178q10 22 26 6t-4 -12" strokeWidth={1.4} />
             </G>
             <Circle cx={12} cy={182} r={9} fill={c.marigold} opacity={0.18} />
             <Path d="M12 173v5" stroke={art.soot} strokeWidth={3} />
             <BlinkCircle clock={bulb} offset={0.37} cx={12} cy={182} r={4} fill={c.marigold} />
             <Circle cx={45} cy={191} r={9} fill={c.pink} opacity={0.18} />
             <Path d="M45 182v5" stroke={art.soot} strokeWidth={3} />
             <BlinkCircle clock={bulb} offset={0.74} cx={45} cy={191} r={4} fill={c.pink} />
             <Circle cx={78} cy={198} r={9} fill={c.teal} opacity={0.18} />
             <Path d="M78 189v5" stroke={art.soot} strokeWidth={3} />
             <BlinkCircle clock={bulb} offset={1.11} cx={78} cy={198} r={4} fill={c.teal} />
             <Circle cx={112} cy={203} r={9} fill={c.paper} opacity={0.18} />
             <Path d="M112 194v5" stroke={art.soot} strokeWidth={3} />
             <BlinkCircle clock={bulb} offset={1.48} cx={112} cy={203} r={4} fill={c.paper} />
             <Circle cx={145} cy={206} r={9} fill={c.marigold} opacity={0.18} />
             <Path d="M145 197v5" stroke={art.soot} strokeWidth={3} />
             <BlinkCircle clock={bulb} offset={1.85} cx={145} cy={206} r={4} fill={c.marigold} />
             <Circle cx={178} cy={207} r={9} fill={c.pink} opacity={0.18} />
             <Path d="M178 198v5" stroke={art.soot} strokeWidth={3} />
             <BlinkCircle clock={bulb} offset={2.22} cx={178} cy={207} r={4} fill={c.pink} />
             <Circle cx={212} cy={206} r={9} fill={c.teal} opacity={0.18} />
             <Path d="M212 197v5" stroke={art.soot} strokeWidth={3} />
             <BlinkCircle clock={bulb} offset={2.59} cx={212} cy={206} r={4} fill={c.teal} />
             <Circle cx={245} cy={204} r={9} fill={c.paper} opacity={0.18} />
             <Path d="M245 195v5" stroke={art.soot} strokeWidth={3} />
             <BlinkCircle clock={bulb} offset={2.96} cx={245} cy={204} r={4} fill={c.paper} />
             <Circle cx={278} cy={199} r={9} fill={c.marigold} opacity={0.18} />
             <Path d="M278 190v5" stroke={art.soot} strokeWidth={3} />
             <BlinkCircle clock={bulb} offset={3.33} cx={278} cy={199} r={4} fill={c.marigold} />
             <Circle cx={312} cy={193} r={9} fill={c.pink} opacity={0.18} />
             <Path d="M312 184v5" stroke={art.soot} strokeWidth={3} />
             <BlinkCircle clock={bulb} offset={3.7} cx={312} cy={193} r={4} fill={c.pink} />
             <Circle cx={345} cy={185} r={9} fill={c.teal} opacity={0.18} />
             <Path d="M345 176v5" stroke={art.soot} strokeWidth={3} />
             <BlinkCircle clock={bulb} offset={4.07} cx={345} cy={185} r={4} fill={c.teal} />
             <Circle cx={378} cy={175} r={9} fill={c.paper} opacity={0.18} />
             <Path d="M378 166v5" stroke={art.soot} strokeWidth={3} />
             <BlinkCircle clock={bulb} offset={4.44} cx={378} cy={175} r={4} fill={c.paper} />
        </Svg>
      </View>
    </View>
  );
});

/** The ferris wheel turns; each cab counter-turns so it always hangs upright. */
function Wheel({ clock }: { clock: SharedValue<number> }) {
  const c = colors('blackout');
  const turn = useAnimatedStyle(() => ({ transform: [{ rotate: `${clock.value * 360}deg` }] }));
  return (
    <Animated.View style={[styles.wheel, turn]}>
      <Svg width={SKY_SIZE.width} height={SKY_SIZE.height} style={StyleSheet.absoluteFill}>
           <G stroke={art.wheel} strokeWidth={2.5} fill="none">
             <Circle cx={322} cy={190} r={70} />
             <Circle cx={322} cy={190} r={58} />
             <Path d="M322 120V260M252 190H392M272 140L372 240M372 140L272 240" />
           </G>
      </Svg>
      {CABS.map((cab) => (
        <Cab key={`${cab.x}-${cab.y}`} x={cab.x} y={cab.y} fill={cab.fill} roof={c.paper} clock={clock} />
      ))}
    </Animated.View>
  );
}

function Cab({ x, y, fill, roof, clock }: { x: number; y: number; fill: string; roof: string; clock: SharedValue<number> }) {
  const upright = useAnimatedStyle(() => ({ transform: [{ rotate: `${-clock.value * 360}deg` }] }));
  return (
    <Animated.View style={[styles.cab, { left: x - 15, top: y - 15 }, upright]}>
      <Svg width={30} height={30} viewBox="-15 -15 30 30">
        <Path d="M-9 0H9L6 10H-6Z" fill={fill} />
        <Path d="M-11 0Q0 -13 11 0Z" fill={roof} />
      </Svg>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  board: { position: 'absolute', left: 0, top: 0, width: SKY_SIZE.width, height: SKY_SIZE.height, transformOrigin: 'top left' },
  wheel: { position: 'absolute', left: 0, top: 0, width: SKY_SIZE.width, height: SKY_SIZE.height, transformOrigin: [322, 190, 0] },
  cab: { position: 'absolute', width: 30, height: 30 },
});
