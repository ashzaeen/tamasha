import type { Locale } from '@tamasha/core';
import { Key, minTap, radius, space, stroke, type } from '@tamasha/ui';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { ROLE_CATALOG } from '../engine';
import { coachText, practiceRound } from '../flow/practice';
import { num, s } from '../strings';
import { c, PaperCard } from './parts';

/**
 * Practice game (spec "Beginners": a two-minute guided round). A coach line per
 * step over a table of five sample players with their cards open. Calm working
 * screen: wall, no scenery, one primary key.
 */
export function PracticeScreen({ locale, onClose }: { locale: Locale; onClose: () => void }) {
  const steps = useMemo(() => practiceRound(locale), [locale]);
  const [at, setAt] = useState(0);
  const step = steps[at]!;
  const { title, coach } = coachText(step, locale);
  const last = at === steps.length - 1;
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.head}>
        <Text style={[type.label, styles.muted]}>{s.practice[locale]}</Text>
        <Text style={[type.label, styles.muted]}>{`${num(at + 1, locale)}/${num(steps.length, locale)}`}</Text>
      </View>
      <Text accessibilityRole="header" accessibilityLiveRegion="polite" style={[type.title, styles.paper]}>
        {title}
      </Text>
      <PaperCard>
        <Text style={[type.body, styles.ink]}>{coach}</Text>
      </PaperCard>
      <View style={styles.table}>
        {step.state.players.map((p) => {
          const lit = step.focus.includes(p.id);
          const role = ROLE_CATALOG[p.role];
          return (
            <View
              key={p.id}
              accessible
              accessibilityLabel={`${p.name}, ${role.name[locale]}${p.alive ? '' : `, ${s.out[locale]}`}`}
              style={[styles.seat, lit ? styles.lit : styles.idle, !p.alive && styles.gone]}
            >
              <Text style={[type.key, lit ? styles.ink : styles.paper]} numberOfLines={1}>
                {p.name}
              </Text>
              <Text style={[type.label, lit ? styles.ink : role.team === 'mafia' ? styles.warn : styles.muted]} numberOfLines={1}>
                {p.alive ? role.name[locale] : `${role.name[locale]} · ${s.out[locale]}`}
              </Text>
            </View>
          );
        })}
      </View>
      <Key label={last ? s.practiceDone[locale] : s.next[locale]} onPress={last ? onClose : () => setAt(at + 1)} />
      {at > 0 && !last && <Key label={s.back[locale]} variant="quiet" onPress={() => setAt(at - 1)} />}
      {!last && <Key label={s.close[locale]} variant="quiet" onPress={onClose} />}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: c.wall },
  content: { padding: space[4], gap: space[4], paddingBottom: space[6] },
  head: { flexDirection: 'row', justifyContent: 'space-between' },
  paper: { color: c.paper },
  muted: { color: c.textMuted },
  ink: { color: c.ink },
  warn: { color: c.marigold },
  table: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
  seat: { minHeight: minTap, minWidth: minTap * 2.5, paddingHorizontal: space[3], paddingVertical: space[2], borderRadius: radius.switch, borderWidth: stroke.control, gap: space[1] },
  lit: { backgroundColor: c.marigold, borderColor: c.ink },
  idle: { borderColor: c.paper },
  gone: { opacity: 0.5, borderStyle: 'dashed' },
});
