import type { Locale } from '@tamasha/core';
import { Key, space, type } from '@tamasha/ui';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { MafiaState } from '../engine';
import { replayPages } from '../flow/replay';
import { num, s } from '../strings';
import { c, PaperCard } from './parts';

/** Story replay: the host taps through each night, pausing to argue (spec "Screen flows: stage 1", End). */
export function ReplayScreen({ locale, game, familyFriendly = true, onClose }: { locale: Locale; game: MafiaState; familyFriendly?: boolean; onClose: () => void }) {
  const pages = replayPages(game, locale, familyFriendly);
  const [i, setI] = useState(0);
  const page = pages[i];
  if (!page) return null;
  const last = i === pages.length - 1;
  return (
    <View style={styles.screen}>
      <Text style={[type.label, styles.muted]}>{`${s.replay[locale]} · ${num(i + 1, locale)}/${num(pages.length, locale)}`}</Text>
      <ScrollView style={styles.fill} contentContainerStyle={styles.content}>
        <PaperCard>
          <Text accessibilityRole="header" style={[type.title, styles.ink]}>{page.title}</Text>
          {page.lines.map((line, k) => (
            <Text key={k} style={[type.body, styles.ink]}>{line}</Text>
          ))}
        </PaperCard>
      </ScrollView>
      <Key label={last ? s.close[locale] : s.replayNext[locale]} onPress={last ? onClose : () => setI(i + 1)} />
      {i > 0 && <Key label={s.replayPrev[locale]} variant="quiet" onPress={() => setI(i - 1)} />}
      {!last && <Key label={s.close[locale]} variant="quiet" onPress={onClose} />}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: c.night, padding: space[4], gap: space[3] },
  fill: { flex: 1 },
  content: { paddingVertical: space[2] },
  muted: { color: c.textMuted },
  ink: { color: c.ink },
});
