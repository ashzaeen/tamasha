import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Circle, Path, Rect } from 'react-native-svg';
import { colors } from '../tokens';
import { art } from './art';
import { ArtFrame } from './frame';

const c = colors('blackout');

/** The shelf is drawn on a 390 x 180 board; the plank sits at y 132. */
export const SHELF_BOX = { width: 390, height: 180 } as const;

/** Where objects stand on the board (left edge, in art units). Two or three at a time, with space between. */
export const SHELF_SPOTS = { left: 20, middle: 140, right: 246 } as const;

export interface ShelfProps {
  /** Rendered width in px. */
  width?: number;
  /** Objects to stand on the shelf, each in a ShelfSpot. */
  children?: ReactNode;
}

/**
 * Shelf: a wooden plank with brackets and a crochet trim. Holds two or three
 * nostalgia objects; the screen swaps them on tap.
 */
export function Shelf({ width = SHELF_BOX.width, children }: ShelfProps) {
  const k = width / SHELF_BOX.width;
  return (
    <View style={{ width, height: SHELF_BOX.height * k }} pointerEvents="box-none">
      <ArtFrame vbWidth={SHELF_BOX.width} vbHeight={SHELF_BOX.height} width={width} style={StyleSheet.absoluteFill}>
      <Rect x={8} y={132} width={374} height={14} rx={4} fill={c.wood} stroke={c.ink} strokeWidth={2.5} />
      <Path d="M20 139h60M150 137h90M280 141h70" fill="none" stroke={art.rust} strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round" />
      <Path d="M40 146v26q4-20 24-26zM350 146v26q-4-20-24-26z" fill={art.woodDark} stroke={c.ink} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
      <Path d="M72 146q12 16 24 0z" fill={c.paper} stroke={c.ink} strokeWidth={1.8} strokeLinejoin="round" strokeLinecap="round" />
      <Circle cx={84} cy={150} r={2} fill={c.sindoor} stroke={c.ink} strokeWidth={0} />
      <Path d="M96 146q12 16 24 0z" fill={c.paper} stroke={c.ink} strokeWidth={1.8} strokeLinejoin="round" strokeLinecap="round" />
      <Circle cx={108} cy={150} r={2} fill={c.sindoor} stroke={c.ink} strokeWidth={0} />
      <Path d="M120 146q12 16 24 0z" fill={c.paper} stroke={c.ink} strokeWidth={1.8} strokeLinejoin="round" strokeLinecap="round" />
      <Circle cx={132} cy={150} r={2} fill={c.sindoor} stroke={c.ink} strokeWidth={0} />
      <Path d="M144 146q12 16 24 0z" fill={c.paper} stroke={c.ink} strokeWidth={1.8} strokeLinejoin="round" strokeLinecap="round" />
      <Circle cx={156} cy={150} r={2} fill={c.sindoor} stroke={c.ink} strokeWidth={0} />
      <Path d="M168 146q12 16 24 0z" fill={c.paper} stroke={c.ink} strokeWidth={1.8} strokeLinejoin="round" strokeLinecap="round" />
      <Circle cx={180} cy={150} r={2} fill={c.sindoor} stroke={c.ink} strokeWidth={0} />
      <Path d="M192 146q12 16 24 0z" fill={c.paper} stroke={c.ink} strokeWidth={1.8} strokeLinejoin="round" strokeLinecap="round" />
      <Circle cx={204} cy={150} r={2} fill={c.sindoor} stroke={c.ink} strokeWidth={0} />
      <Path d="M216 146q12 16 24 0z" fill={c.paper} stroke={c.ink} strokeWidth={1.8} strokeLinejoin="round" strokeLinecap="round" />
      <Circle cx={228} cy={150} r={2} fill={c.sindoor} stroke={c.ink} strokeWidth={0} />
      <Path d="M240 146q12 16 24 0z" fill={c.paper} stroke={c.ink} strokeWidth={1.8} strokeLinejoin="round" strokeLinecap="round" />
      <Circle cx={252} cy={150} r={2} fill={c.sindoor} stroke={c.ink} strokeWidth={0} />
      <Path d="M264 146q12 16 24 0z" fill={c.paper} stroke={c.ink} strokeWidth={1.8} strokeLinejoin="round" strokeLinecap="round" />
      <Circle cx={276} cy={150} r={2} fill={c.sindoor} stroke={c.ink} strokeWidth={0} />
      <Path d="M288 146q12 16 24 0z" fill={c.paper} stroke={c.ink} strokeWidth={1.8} strokeLinejoin="round" strokeLinecap="round" />
      <Circle cx={300} cy={150} r={2} fill={c.sindoor} stroke={c.ink} strokeWidth={0} />
      </ArtFrame>
      <View style={[styles.board, { transform: [{ scale: k }] }]} pointerEvents="box-none">
        {children}
      </View>
    </View>
  );
}

/** One standing place on the shelf, in shelf art units. Children are drawn 120 units wide. */
export function ShelfSpot({ x, children }: { x: number; children: ReactNode }) {
  return <View style={[styles.spot, { left: x }]}>{children}</View>;
}

const styles = StyleSheet.create({
  board: { position: 'absolute', left: 0, top: 0, width: SHELF_BOX.width, height: SHELF_BOX.height, transformOrigin: 'top left' },
  spot: { position: 'absolute', top: -4, width: 120 },
});
