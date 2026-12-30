import type { Locale } from '@tamasha/core';
import { Key, space, type } from '@tamasha/ui';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { RoleId } from '../engine';
import { HOW_TO_PLAY } from '../lines/howToPlay';
import { s } from '../strings';
import { c } from './parts';
import { RoleCard } from './RoleCard';

/** Role help (spec "Beginners"): every card in this game, each with its full description. */
export function RoleHelpScreen({ locale, roles, onClose }: { locale: Locale; roles: readonly RoleId[]; onClose: () => void }) {
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text accessibilityRole="header" style={[type.title, styles.paper]}>{s.roleHelp[locale]}</Text>
      <Text style={[type.body, styles.muted]}>{s.roleHelpHint[locale]}</Text>
      {roles.map((r) => (
        <RoleCard key={r} role={r} locale={locale} />
      ))}
      <Key label={s.close[locale]} onPress={onClose} />
    </ScrollView>
  );
}

/** How to play, for a table that has never played Mafia. */
export function HowToPlayScreen({ locale, onClose }: { locale: Locale; onClose: () => void }) {
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text accessibilityRole="header" style={[type.title, styles.paper]}>{s.howToPlay[locale]}</Text>
      {HOW_TO_PLAY.map((sec) => (
        <View key={sec.title.en} style={styles.section}>
          <Text style={[type.key, styles.marigold]}>{sec.title[locale]}</Text>
          <Text style={[type.body, styles.paper]}>{sec.body[locale]}</Text>
        </View>
      ))}
      <Key label={s.close[locale]} onPress={onClose} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: c.wall },
  content: { padding: space[4], gap: space[4], paddingBottom: space[6] },
  paper: { color: c.paper },
  muted: { color: c.textMuted },
  marigold: { color: c.marigold },
  section: { gap: space[1] },
});
