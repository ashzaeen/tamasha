import type { GameScreenProps } from '@tamasha/core';
import { colors, Key, space, type } from '@tamasha/ui';
import { StyleSheet, Text, View } from 'react-native';
import { meta } from './meta';

const c = colors('blackout');

/** Murubbi Shune Felbe root screen. Placeholder until the game is built. */
export function MurubbiScreen({ locale, onExit }: GameScreenProps) {
  return (
    <View style={styles.screen}>
      <Text style={[type.headline, styles.title]}>{meta.name[locale]}</Text>
      <Text style={[type.body, styles.muted]}>{locale === 'bn' ? 'দোকান এখনো খুলে নাই।' : 'Shutter down. Bhai is napping.'}</Text>
      <Key label={locale === 'bn' ? 'ফিরে যাও' : 'Back'} variant="quiet" onPress={onExit} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: c.wall, padding: space[4], gap: space[5], justifyContent: 'center' },
  title: { color: c.paper },
  muted: { color: c.textMuted },
});
