import type { Locale } from '@tamasha/core';
import { Key, minTap, radius, space, stroke, type } from '@tamasha/ui';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { meta } from '../meta';
import {
  addName,
  isDuplicate,
  issues,
  playerCount,
  removeName,
  setCount,
  setNumbered,
  type PlayersDraft,
  type PlayersIssue,
} from '../flow/players';
import { num, numberedName, playerCountLabel, s } from '../strings';
import { c, IconTap, ToggleRow } from './parts';

const issueText: Record<PlayersIssue, typeof s.tooFew> = {
  'too-few': s.tooFew,
  'too-many': s.tooMany,
  duplicate: s.duplicate,
  'empty-name': s.emptyName,
};

export interface PlayersScreenProps {
  locale: Locale;
  draft: PlayersDraft;
  onChange: (draft: PlayersDraft) => void;
  onNext: () => void;
  onBack: () => void;
  onHowToPlay?: () => void;
}

/** Setup step 2 / Screen flows 1: add or remove names, or play with numbers only. A working screen: wall, calm. */
export function PlayersScreen({ locale, draft, onChange, onNext, onBack, onHowToPlay }: PlayersScreenProps) {
  const [typed, setTyped] = useState('');
  const problems = issues(draft);
  const clash = isDuplicate(draft, typed);
  const full = draft.names.length >= meta.players.max;
  const add = () => {
    if (clash) return;
    onChange(addName(draft, typed));
    setTyped('');
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text accessibilityRole="header" style={[type.title, styles.title]}>
        {s.playersTitle[locale]}
      </Text>

      <ToggleRow label={s.numbered[locale]} value={draft.numbered} onChange={(v) => onChange(setNumbered(draft, v))} />

      {draft.numbered ? (
        <View style={styles.stepper}>
          <IconTap glyph="−" label={s.fewer[locale]} onPress={() => onChange(setCount(draft, draft.count - 1))} disabled={draft.count <= meta.players.min} />
          <Text style={[type.headline, styles.count]} accessibilityLiveRegion="polite">
            {num(draft.count, locale)}
          </Text>
          <IconTap glyph="+" label={s.more[locale]} onPress={() => onChange(setCount(draft, draft.count + 1))} disabled={draft.count >= meta.players.max} />
        </View>
      ) : (
        <>
          <Text style={[type.body, styles.muted]}>{s.playersHint[locale]}</Text>
          <View style={styles.addRow}>
            <TextInput
              value={typed}
              onChangeText={setTyped}
              onSubmitEditing={add}
              placeholder={s.nameField[locale]}
              placeholderTextColor={c.textMuted}
              accessibilityLabel={s.nameField[locale]}
              returnKeyType="done"
              blurOnSubmit={false}
              editable={!full}
              maxLength={24}
              style={[type.body, styles.input]}
            />
            <View style={styles.addKey}>
              <Key label={s.add[locale]} variant="ready" onPress={add} disabled={!typed.trim() || clash || full} />
            </View>
          </View>
          {clash && <Text style={[type.label, styles.warn]}>{s.alreadyIn[locale]}</Text>}
          <View style={styles.list}>
            {draft.names.map((name, i) => (
              <View key={`${i}-${name}`} style={styles.row}>
                <Text style={[type.body, styles.index]}>{num(i + 1, locale)}</Text>
                <Text style={[type.body, styles.name]} numberOfLines={1}>
                  {name}
                </Text>
                <IconTap glyph="×" label={`${s.remove[locale]} ${name}`} onPress={() => onChange(removeName(draft, i))} />
              </View>
            ))}
          </View>
        </>
      )}

      {draft.numbered && <Text style={[type.body, styles.muted]}>{`${numberedName(0, locale)}, ${numberedName(1, locale)} …`}</Text>}

      <Text style={[type.body, styles.muted]}>{playerCountLabel(playerCount(draft), locale)}</Text>
      {problems.map((p) => (
        <Text key={p} style={[type.label, styles.warn]}>
          {issueText[p][locale]}
        </Text>
      ))}

      <Key label={s.next[locale]} onPress={onNext} disabled={problems.length > 0} />
      {onHowToPlay && <Key label={s.howToPlay[locale]} variant="quiet" onPress={onHowToPlay} />}
      <Key label={s.back[locale]} variant="quiet" onPress={onBack} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: c.wall },
  content: { padding: space[4], gap: space[3], paddingBottom: space[6] },
  title: { color: c.paper },
  muted: { color: c.textMuted },
  warn: { color: c.marigold },
  stepper: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space[5] },
  count: { color: c.paper, minWidth: minTap * 2, textAlign: 'center' },
  addRow: { flexDirection: 'row', gap: space[2], alignItems: 'flex-start' },
  input: {
    flex: 1,
    minHeight: minTap + space[3],
    borderWidth: stroke.control,
    borderColor: c.ink,
    borderRadius: radius.switch,
    backgroundColor: c.paper,
    color: c.ink,
    paddingHorizontal: space[3],
  },
  addKey: { minWidth: minTap * 2 },
  list: { gap: space[1] },
  row: { flexDirection: 'row', alignItems: 'center', gap: space[3], minHeight: minTap },
  index: { color: c.textMuted, minWidth: space[5] },
  name: { flex: 1, color: c.paper },
});
