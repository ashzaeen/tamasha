import { MurubbiArt } from '@tamasha/ui';
import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';

/** Seconds for one slow nod: calm enough for a working screen. */
const NOD_MS = 1800;

/**
 * Spec, "Screen flow (own phones)": the TV always shows an animated Murubbi.
 * The uncle nods slowly, leaning in harder while answers are being judged
 * ("listening"). Still under reduced motion.
 */
export function TvMurubbi({ listening = false }: { listening?: boolean }) {
  const reduced = useReducedMotion();
  const t = useSharedValue(0);
  useEffect(() => {
    if (reduced) {
      t.value = 0;
      return;
    }
    t.value = 0;
    t.value = withRepeat(withTiming(1, { duration: listening ? NOD_MS / 2 : NOD_MS, easing: Easing.inOut(Easing.sin) }), -1, true);
  }, [reduced, listening, t]);
  const anim = useAnimatedStyle(() => ({
    transform: [{ translateY: -t.value * (listening ? 6 : 3) }, { rotate: `${(t.value - 0.5) * (listening ? 6 : 3)}deg` }],
  }));
  return (
    <Animated.View style={[styles.wrap, anim]} accessible={false} importantForAccessibility="no-hide-descendants">
      <MurubbiArt width={138} height={111} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignSelf: 'center' },
});
