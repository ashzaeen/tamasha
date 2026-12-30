import { colors, drop, IconKey, radius, space, SpeechBubble, stroke, SwitchPlate, type, Wall } from '@tamasha/ui';
import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
// Gesture-handler scroll view: a drag that starts on a key scrolls instead of being swallowed.
import { ScrollView } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LangSwitch } from '../home/Header';
import { eventLines } from '../home/strings';
import { setFamilyFriendly, setLocale, useSettings } from '../state/settings';
import { settingsText as s } from './strings';

const c = colors('blackout');

/**
 * Settings (design system: wall scene, Controls). Mirrors the Family friendly
 * switch that lives on home (DECISIONS.md #3): both read and write the same
 * remembered setting, so a change here shows on home and back.
 */
export function SettingsScreen() {
  const { locale, familyFriendly } = useSettings();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [line, setLine] = useState<{ text: typeof eventLines.familyOn; n: number } | null>(null);

  const toggleFamily = (next: boolean) => {
    setFamilyFriendly(next);
    setLine((l) => ({ text: next ? eventLines.familyOn : eventLines.familyOff, n: (l?.n ?? 0) + 1 }));
  };
  const back = () => (router.canGoBack() ? router.back() : router.replace('/'));

  return (
    <View style={styles.screen}>
      <View style={StyleSheet.absoluteFill} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Wall width={width} height={height} />
      </View>
      <ScrollView contentContainerStyle={[styles.body, { paddingTop: insets.top + space[4], paddingBottom: insets.bottom + space[6] }]}>
        <View style={styles.top}>
          <IconKey icon="back" accessibilityLabel={s.back[locale]} onPress={back} />
          <Text accessibilityRole="header" style={styles.title}>
            {s.title[locale]}
          </Text>
        </View>

        <Card title={s.familyTitle[locale]}>
          <View style={styles.row}>
            <SwitchPlate
              value={familyFriendly}
              onValueChange={toggleFamily}
              labelOn={s.familyOn[locale]}
              labelOff={s.familyOff[locale]}
              accessibilityLabel={s.familyTitle[locale]}
            />
            <View style={styles.help}>
              <Text style={styles.helpText}>{s.familyHelp[locale]}</Text>
              <Text style={styles.helpMuted}>{s.familyHome[locale]}</Text>
            </View>
          </View>
        </Card>

        <Card title={s.languageTitle[locale]}>
          <View style={styles.row}>
            <LangSwitch locale={locale} onChange={setLocale} />
            <Text style={[styles.helpText, styles.help]}>{s.languageHelp[locale]}</Text>
          </View>
        </Card>

        {line ? (
          <SpeechBubble key={line.n} text={line.text[locale]} tail="top-left" live style={styles.bubble} />
        ) : null}
      </ScrollView>
    </View>
  );
}

/** A cream paper panel with an ink outline and a hard drop. */
function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.cardWrap}>
      <View style={styles.cardDrop} />
      <View style={styles.card}>
        <Text style={styles.cardTitle}>{title}</Text>
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: c.wall },
  body: { paddingHorizontal: space[4], gap: space[5] },
  top: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  title: { ...type.headline, color: c.paper },
  cardWrap: { paddingBottom: drop.paste },
  cardDrop: { position: 'absolute', left: 0, right: 0, top: drop.paste, bottom: 0, borderRadius: radius.card, backgroundColor: c.ink },
  card: {
    backgroundColor: c.paper,
    borderRadius: radius.card,
    borderWidth: stroke.control,
    borderColor: c.ink,
    padding: space[4],
    gap: space[3],
  },
  cardTitle: { ...type.title, color: c.ink },
  row: { flexDirection: 'row', alignItems: 'center', gap: space[4] },
  help: { flex: 1, gap: space[1] },
  helpText: { ...type.body, color: c.ink },
  helpMuted: { ...type.label, color: c.ink, opacity: 0.75 },
  bubble: { alignSelf: 'flex-start' },
});
