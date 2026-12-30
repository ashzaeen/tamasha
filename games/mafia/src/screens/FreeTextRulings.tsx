import type { Locale, PlayerId } from '@tamasha/core';
import { Key, minTap, radius, space, stroke, type } from '@tamasha/ui';
import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { freeTextTasks, WILL_MAX, type MafiaAction, type MafiaState } from '../engine';
import { s } from '../strings';
import { c } from './parts';

/**
 * Free-text powers are host tasks before the morning bulletin (spec "Custom cards"; "Host mode"):
 * for each written power used tonight, the host reads what it does and who it picked, writes what
 * happens, and applies any death or save with the Players tool. The morning waits until each is ruled.
 */
export function FreeTextRulings({ locale, game, dispatch }: { locale: Locale; game: MafiaState; dispatch: (action: MafiaAction) => void }) {
  const tasks = freeTextTasks(game);
  const [text, setText] = useState<Record<string, string>>({});
  if (tasks.length === 0) return null;
  const name = (id: PlayerId | null) => (id ? (game.players.find((p) => p.id === id)?.name ?? '') : s.nobody[locale]);
  return (
    <View style={styles.panel} accessibilityLiveRegion="polite">
      <Text accessibilityRole="header" style={[type.key, styles.warn]}>{s.rulingsTitle[locale]}</Text>
      <Text style={[type.label, styles.muted]}>{s.rulingsHint[locale]}</Text>
      {tasks.map((t) => {
        const card = game.players.find((p) => p.id === t.player)?.custom;
        const value = text[t.player] ?? '';
        return (
          <View key={t.player} style={styles.task}>
            <Text style={[type.key, styles.paper]}>{`${card?.name[locale] ?? ''} (${name(t.player)}) → ${name(t.target)}`}</Text>
            <Text style={[type.body, styles.muted]}>{t.power}</Text>
            <TextInput
              value={value}
              onChangeText={(v) => setText((m) => ({ ...m, [t.player]: v }))}
              maxLength={WILL_MAX}
              multiline
              placeholder={s.rulingPlaceholder[locale]}
              placeholderTextColor={c.textMuted}
              accessibilityLabel={`${s.rulingPlaceholder[locale]}: ${card?.name[locale] ?? ''}`}
              style={[type.body, styles.input]}
            />
            <Key label={s.saveRuling[locale]} disabled={value.trim() === ''} onPress={() => dispatch({ type: 'rule-free-text', player: t.player, ruling: value })} />
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { gap: space[3], padding: space[3], borderRadius: radius.switch, borderWidth: stroke.detail, borderColor: c.marigold },
  task: { gap: space[2] },
  input: { minHeight: minTap * 2, borderWidth: stroke.control, borderColor: c.ink, borderRadius: radius.switch, backgroundColor: c.paper, color: c.ink, paddingHorizontal: space[3], paddingVertical: space[2], textAlignVertical: 'top' },
  paper: { color: c.paper },
  muted: { color: c.textMuted },
  warn: { color: c.marigold },
});
