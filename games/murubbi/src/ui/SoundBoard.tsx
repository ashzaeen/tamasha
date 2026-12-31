import type { Locale } from '@tamasha/core';
import { colors, Key, playSound, space, type, type SoundId } from '@tamasha/ui';
import { StyleSheet, Text, View } from 'react-native';
import { copy } from '../copy';

const c = colors('blackout');

/** The board's sounds, in the order a game master reaches for them. */
export const BOARD = ['cough', 'drumroll', 'sting', 'clap', 'laugh', 'gasp', 'boo', 'crow'] as const satisfies readonly (SoundId & keyof typeof copy.sounds)[];

/**
 * Spec, "Overview": a host-only game master can "use a sound board"
 * (DECISIONS #36, through the shared `playSound`). Sits on the paper Sheet.
 */
export function SoundBoard({ locale }: { locale: Locale }) {
  return (
    <View style={styles.board}>
      <Text accessibilityRole="header" style={styles.head}>
        {copy.soundsHead[locale]}
      </Text>
      <View style={styles.keys}>
        {BOARD.map((id) => (
          <Key key={id} label={copy.sounds[id][locale]} variant="quiet" onPress={() => playSound(id)} style={styles.key} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  board: { gap: space[3] },
  head: { ...type.title, color: c.sindoor },
  keys: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
  key: { flexGrow: 1 },
});
