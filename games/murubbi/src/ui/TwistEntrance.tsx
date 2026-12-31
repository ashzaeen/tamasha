import { colors, fireHaptic, Key, playSound, type SoundId, radius, space, spring, stroke, timing, type } from '@tamasha/ui';
import { useEffect, useRef } from 'react';
import { Modal, Pressable, StyleSheet, Text } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';

const c = colors('blackout');
/** Spec, "Twist entrance": a 2-second takeover. */
export const ENTRANCE_MS = 2000;

export interface TwistEntranceProps {
  visible: boolean;
  kicker: string;
  name: string;
  summary: string;
  /** The first time a twist appears it is explained and waits for a tap. */
  explain: boolean;
  gotIt: string;
  onDone: () => void;
  /** The arrival sound; null when another cue already plays one (the Murubbi Ashche! cough). */
  sound?: SoundId | null;
  /** How long it stays when it does not explain. Murubbi Ashche! is shorter: its swap window is only 5 seconds. */
  durationMs?: number;
}

/**
 * Spec, "Tutorial and twist entrances": the twist bursts in over the screen
 * for 2 seconds with a sting and a firm buzz (neither is the only signal). The first time,
 * it stays until tapped so the table can read what it does.
 */
export function TwistEntrance({ visible, kicker, name, summary, explain, gotIt, onDone, sound = 'sting', durationMs = ENTRANCE_MS }: TwistEntranceProps) {
  const reduced = useReducedMotion();
  const t = useSharedValue(0);
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    if (!visible) return;
    fireHaptic('warn');
    // Spec, "Twist entrance": the character bursts in with a sound (DECISIONS #36).
    if (sound) playSound(sound);
    t.value = 0;
    t.value = reduced ? withTiming(1, timing.fade) : withSequence(withSpring(1.08, spring.stamp), withSpring(1, spring.popIn));
    if (explain) return;
    const id = setTimeout(() => done.current(), durationMs);
    return () => clearTimeout(id);
    // Runs once per arrival; the latest onDone is read through the ref.
  }, [visible, explain, reduced, t, sound, durationMs]);
  const burst = useAnimatedStyle(() => ({
    opacity: Math.min(1, t.value * 1.5),
    transform: reduced ? [] : [{ scale: 0.6 + t.value * 0.4 }, { rotate: `${(1 - t.value) * -8 - 2}deg` }],
  }));
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onDone} statusBarTranslucent>
      {/* A tap clears a timed entrance early, so nobody loses play time to it. */}
      <Pressable
        style={styles.scrim}
        accessibilityViewIsModal
        accessibilityLiveRegion="assertive"
        accessible={false}
        {...(explain ? {} : { onPress: onDone })}
      >
        <Animated.View style={[styles.card, burst]}>
          <Text style={styles.kicker}>{kicker}</Text>
          <Text accessibilityRole="header" style={styles.name}>
            {name}
          </Text>
          <Text style={styles.summary}>{summary}</Text>
        </Animated.View>
        {explain ? <Key label={gotIt} variant="primary" size="wide" onPress={onDone} style={styles.key} /> : null}
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: { flex: 1, backgroundColor: c.night, alignItems: 'center', justifyContent: 'center', padding: space[5], gap: space[6] },
  card: {
    alignSelf: 'stretch',
    backgroundColor: c.sindoor,
    borderWidth: stroke.control,
    borderColor: c.ink,
    borderRadius: radius.card,
    padding: space[5],
    gap: space[3],
  },
  kicker: { ...type.title, color: c.marigold },
  name: { ...type.headline, color: c.paperBright },
  summary: { ...type.title, color: c.paperBright },
  key: { alignSelf: 'stretch' },
});
