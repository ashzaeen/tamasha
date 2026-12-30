import type { Locale } from '@tamasha/core';
import { Chip, ChipRow, colors, Key, minTap, radius, space, stroke, type } from '@tamasha/ui';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, useWindowDimensions, View } from 'react-native';
import { copy } from '../copy';
import { MAX_CARD, normalizeAnswer, normalizePrompt } from '../flow/setup';

const c = colors('blackout');

export interface CustomCardsProps {
  locale: Locale;
  prompts: readonly string[];
  answers: readonly string[];
  onChange: (next: { prompts: string[]; answers: string[] }) => void;
}

/**
 * Spec, "Cards and decks": players add their own prompts and answers before a
 * game. Family friendly does not filter them. Sits on a paper Sheet.
 */
export function CustomCards({ locale, prompts, answers, onChange }: CustomCardsProps) {
  const L = (t: { bn: string; en: string }) => t[locale];
  const { height } = useWindowDimensions();
  const [prompt, setPrompt] = useState('');
  const [answer, setAnswer] = useState('');
  const addPrompt = () => {
    const t = normalizePrompt(prompt);
    if (t && !prompts.includes(t)) onChange({ prompts: [...prompts, t], answers: [...answers] });
    setPrompt('');
  };
  const addAnswer = () => {
    const t = normalizeAnswer(answer);
    if (t && !answers.includes(t)) onChange({ prompts: [...prompts], answers: [...answers, t] });
    setAnswer('');
  };
  return (
    <ScrollView style={{ maxHeight: height * 0.62 }} contentContainerStyle={styles.panel} keyboardShouldPersistTaps="handled">
      <Text style={styles.body}>{L(copy.customHint)}</Text>
      <Text accessibilityRole="header" style={styles.head}>
        {L(copy.customPromptsHead)}
      </Text>
      <View style={styles.addRow}>
        <TextInput
          value={prompt}
          onChangeText={setPrompt}
          onSubmitEditing={addPrompt}
          placeholder={L(copy.customPromptPlaceholder)}
          placeholderTextColor={c.tinLight}
          accessibilityLabel={L(copy.customPromptsHead)}
          maxLength={MAX_CARD}
          style={styles.input}
        />
        <Key label={L(copy.add)} variant="ready" onPress={addPrompt} disabled={!prompt.trim()} />
      </View>
      <ChipRow>
        {prompts.map((p) => (
          <Chip key={p} label={`✕ ${p}`} accessibilityLabel={L(copy.removeCard(p))} selected={false} onPress={() => onChange({ prompts: prompts.filter((x) => x !== p), answers: [...answers] })} />
        ))}
      </ChipRow>

      <Text accessibilityRole="header" style={styles.head}>
        {L(copy.customAnswersHead)}
      </Text>
      <View style={styles.addRow}>
        <TextInput
          value={answer}
          onChangeText={setAnswer}
          onSubmitEditing={addAnswer}
          placeholder={L(copy.customAnswerPlaceholder)}
          placeholderTextColor={c.tinLight}
          accessibilityLabel={L(copy.customAnswersHead)}
          maxLength={MAX_CARD}
          style={styles.input}
        />
        <Key label={L(copy.add)} variant="ready" onPress={addAnswer} disabled={!answer.trim()} />
      </View>
      <ChipRow>
        {answers.map((a) => (
          <Chip key={a} label={`✕ ${a}`} accessibilityLabel={L(copy.removeCard(a))} selected={false} onPress={() => onChange({ prompts: [...prompts], answers: answers.filter((x) => x !== a) })} />
        ))}
      </ChipRow>
      <Text style={styles.body}>{L(copy.customLocal)}</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  panel: { gap: space[3] },
  head: { ...type.title, color: c.sindoor },
  body: { ...type.body, color: c.ink },
  addRow: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  input: {
    ...type.body,
    flex: 1,
    minWidth: 0,
    minHeight: minTap + space[2],
    paddingHorizontal: space[3],
    color: c.ink,
    backgroundColor: c.paperBright,
    borderWidth: stroke.control,
    borderColor: c.ink,
    borderRadius: radius.small + 6,
  },
});
