import type { ReactNode } from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg from 'react-native-svg';
import { fonts } from '../tokens';

export interface ArtFrameProps {
  /** Drawing size in art units (the SVG viewBox). */
  vbWidth: number;
  vbHeight: number;
  /** viewBox origin, when the drawing does not start at 0,0. */
  vbX?: number;
  vbY?: number;
  /** Rendered width in px. Height follows the drawing's aspect. Defaults to the art size. */
  width?: number;
  /** SVG children: the drawing. */
  children?: ReactNode;
  /** Real text laid over the drawing, in art units (see SceneText). */
  overlay?: ReactNode;
  style?: StyleProp<ViewStyle>;
}

/**
 * One piece of drawn art: an SVG plus a text layer in the same coordinates.
 * Words go in the text layer as real Text so Bangla shapes correctly on every
 * platform (SVG text breaks conjuncts on some Android versions) and screen
 * readers and font scaling still see it.
 */
export function ArtFrame({ vbWidth, vbHeight, vbX = 0, vbY = 0, width = vbWidth, children, overlay, style }: ArtFrameProps) {
  const k = width / vbWidth;
  const height = vbHeight * k;
  return (
    <View style={[{ width, height }, style]} pointerEvents="box-none">
      <Svg width={width} height={height} viewBox={`${vbX} ${vbY} ${vbWidth} ${vbHeight}`} style={styles.fill}>
        {children}
      </Svg>
      {overlay ? (
        <View
          pointerEvents="none"
          style={[
            styles.layer,
            { width: vbWidth, height: vbHeight, left: -vbX * k, top: -vbY * k, transform: [{ scale: k }] },
          ]}
        >
          {overlay}
        </View>
      ) : null}
    </View>
  );
}

/** How far above the baseline a line box starts, as a share of font size. Tuned against the mock. */
const ASCENT = { display: 1.02, body: 0.98 } as const;
const LINE = { display: 1.45, body: 1.45 } as const;
const BOX = 600;

export interface SceneTextProps {
  /** Baseline position in art units, like SVG text. */
  x: number;
  y: number;
  anchor?: 'start' | 'middle' | 'end';
  size: number;
  font?: 'display' | 'body';
  color: string;
  /** Rotation in degrees about the text's anchor point. */
  rotate?: number;
  children: string;
}

/** A line of text placed like SVG <text>: by baseline and anchor. */
export function SceneText({ x, y, anchor = 'start', size, font = 'display', color, rotate = 0, children }: SceneTextProps) {
  const lineHeight = size * LINE[font];
  const top = -size * ASCENT[font] - (lineHeight - size * 1.25) / 2;
  const left = anchor === 'start' ? 0 : anchor === 'middle' ? -BOX / 2 : -BOX;
  return (
    <View style={[styles.anchor, { left: x, top: y, transform: rotate ? [{ rotate: `${rotate}deg` }] : undefined }]}>
      <View style={{ position: 'absolute', left, top, width: BOX }}>
        <Text
          allowFontScaling={false}
          numberOfLines={1}
          style={{
            fontFamily: fonts[font],
            fontSize: size,
            lineHeight,
            color,
            textAlign: anchor === 'start' ? 'left' : anchor === 'middle' ? 'center' : 'right',
            includeFontPadding: false,
          }}
        >
          {children}
        </Text>
      </View>
    </View>
  );
}

/** A group transform for overlay text: SVG `translate(x y) rotate(r)`. */
export function SceneGroup({ x = 0, y = 0, rotate = 0, children }: { x?: number; y?: number; rotate?: number; children: ReactNode }) {
  return (
    <View
      style={[
        styles.anchor,
        { left: 0, top: 0, transform: [{ translateX: x }, { translateY: y }, ...(rotate ? [{ rotate: `${rotate}deg` }] : [])] },
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { position: 'absolute', left: 0, top: 0 },
  layer: { position: 'absolute', transformOrigin: 'top left' },
  anchor: { position: 'absolute', width: 0, height: 0, overflow: 'visible', transformOrigin: 'top left' },
});
