import type { Locale, LocalizedText } from '@tamasha/core';
import { Key, minTap, radius, space, stroke, type } from '@tamasha/ui';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { isBuilt, type ModeChoice } from '../flow/mode';
import { s } from '../strings';
import { c } from './parts';

/** Setup step 1 (spec "Modes"): one phone or everyone's phones, then human host or app narrator. */
export function ModeScreen({
  locale,
  mode,
  onMode,
  onNext,
  onBack,
  onHowToPlay,
  onSameTable,
  sameTableNote,
  onPractice,
  canJoin = false,
}: {
  locale: Locale;
  mode: ModeChoice;
  onMode: (m: ModeChoice) => void;
  onNext: () => void;
  onBack: () => void;
  onHowToPlay?: () => void;
  /** Shown when the last game's setup can be dealt as it stands (Done when: deal within two minutes). */
  onSameTable?: () => void;
  /** What "Same table again" would deal, for example "10 players · Party". */
  sameTableNote?: string;
  /** Opens the two-minute practice round (spec "Beginners"). */
  onPractice?: () => void;
  /** The app can open a room for everyone's phones (GameScreenProps.rooms). */
  canJoin?: boolean;
}) {
  const built = isBuilt(mode, canJoin);
  const option = (label: LocalizedText, hint: LocalizedText, picked: boolean, soon: boolean, onPress: () => void) => (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: picked }}
      accessibilityLabel={`${label[locale]}. ${hint[locale]}${soon ? `. ${s.comingSoon[locale]}` : ''}`}
      onPress={onPress}
      style={[styles.choice, picked ? styles.picked : styles.idle]}
    >
      <Text style={[type.key, { color: picked ? c.ink : c.paper }]}>{label[locale]}</Text>
      <Text style={[type.label, { color: picked ? c.ink : c.textMuted }]}>{hint[locale]}</Text>
      {soon && <Text style={[type.label, { color: picked ? c.ink : c.marigold }]}>{s.comingSoon[locale]}</Text>}
    </Pressable>
  );
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text accessibilityRole="header" style={[type.title, styles.paper]}>
        {s.modeTitle[locale]}
      </Text>
      <View style={styles.row} accessibilityRole="radiogroup">
        {option(s.onePhone, s.onePhoneHint, mode.phones === 'one-phone', false, () => onMode({ ...mode, phones: 'one-phone' }))}
        {option(s.ownPhones, s.ownPhonesHint, mode.phones === 'own-phones', !canJoin, () => onMode({ ...mode, phones: 'own-phones' }))}
      </View>
      <View style={styles.row} accessibilityRole="radiogroup">
        {option(s.humanHost, s.humanHostHint, mode.narrator === 'host', !isBuilt({ ...mode, narrator: 'host' }, canJoin), () => onMode({ ...mode, narrator: 'host' }))}
        {option(s.appNarrator, s.appNarratorHint, mode.narrator === 'app', !isBuilt({ ...mode, narrator: 'app' }, canJoin), () => onMode({ ...mode, narrator: 'app' }))}
      </View>
      <Key label={built ? s.next[locale] : s.comingSoon[locale]} onPress={onNext} disabled={!built} />
      {built && mode.phones === 'one-phone' && onSameTable && (
        <View style={styles.same}>
          <Key label={s.sameTable[locale]} variant="ready" onPress={onSameTable} />
          <Text style={[type.label, styles.muted]}>{`${sameTableNote ? `${sameTableNote}. ` : ''}${s.sameTableHint[locale]}`}</Text>
        </View>
      )}
      {onHowToPlay && <Key label={s.howToPlay[locale]} variant="quiet" onPress={onHowToPlay} />}
      {onPractice && <Key label={s.practice[locale]} variant="quiet" onPress={onPractice} />}
      <Key label={s.back[locale]} variant="quiet" onPress={onBack} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: c.wall },
  content: { padding: space[4], gap: space[4], paddingBottom: space[6] },
  paper: { color: c.paper },
  muted: { color: c.textMuted },
  same: { gap: space[1] },
  row: { flexDirection: 'row', gap: space[3] },
  choice: { flex: 1, minHeight: minTap * 2, borderRadius: radius.switch, borderWidth: stroke.control, padding: space[3], gap: space[1] },
  picked: { backgroundColor: c.marigold, borderColor: c.ink },
  idle: { borderColor: c.paper, borderStyle: 'dashed' },
});
