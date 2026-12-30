import { memo } from 'react';
import { Image, StyleSheet } from 'react-native';
import grain from '../../../assets/paper-grain.png';

/**
 * The mock's paper grain (an feTurbulence noise at 16% over the whole screen).
 * react-native-svg has no feTurbulence, so a 128px tileable noise image is
 * repeated instead, inside the scroll content so it moves with the wall: one static, non-interactive layer the GPU composites
 * once, with no blend mode and no animation, so it costs no frames.
 * Light and dark speckles carry their own alpha, so plain compositing
 * stands in for the mock's overlay blend.
 */
export const PaperGrain = memo(function PaperGrain() {
  return (
    <Image
      source={grain}
      resizeMode="repeat"
      style={styles.grain}
      pointerEvents="none"
      aria-hidden
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      accessibilityIgnoresInvertColors
    />
  );
});

/**
 * The mock sets .16 with an overlay blend, which barely lifts dark tones; plain
 * compositing shows more, so .10 reads the same over the night wall.
 */
const GRAIN_OPACITY = 0.1;

const styles = StyleSheet.create({
  grain: { position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', opacity: GRAIN_OPACITY },
});
