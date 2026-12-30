import type { Locale, PlayerId } from '@tamasha/core';
import { Chip, ChipRow, CoilTimer, colors, Key, space, type } from '@tamasha/ui';
import { useState, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { copy, num, roundLabel } from '../copy';
import type { MurubbiView } from '../engine';
import { NALISH_SECONDS, nalishSuspects } from '../flow/rules';
import { nameIn } from '../flow/game';
import { secondsLeft } from '../flow/useHostGame';
import { PromptCard } from '../ui/Cards';
import { Stage } from '../ui/Stage';

const c = colors('blackout');

export interface NalishStageProps {
  locale: Locale;
  table: MurubbiView;
  now: number;
  corner: ReactNode;
  /** Someone shouted: freeze the window while the phone changes hands. */
  onShout: () => void;
  /** Nobody after all: unfreeze. */
  onCancel: () => void;
  onAccuse: (by: PlayerId, accused: PlayerId | 'aunty') => void;
  /** Own phones: this phone's player calls for themselves, with no pause. Absent on one phone. */
  self?: PlayerId;
}

/**
 * Spec, "Screen flow (one phone)" step 7 and "Player moves": a 5-second
 * window after the pick. The first to shout gets the phone and opens the name
 * picker. The window freezes while the phone changes hands, so the 5 seconds
 * are for shouting, not for passing.
 */
export function NalishStage({ locale, table, now, corner, onShout, onCancel, onAccuse, self }: NalishStageProps) {
  const L = (t: { bn: string; en: string }) => t[locale];
  const [step, setStep] = useState<'window' | 'who' | 'accuse'>('window');
  const [by, setBy] = useState<PlayerId | null>(null);
  const prompt = table.prompt;
  if (!prompt || !table.nalish) return null;
  const callers = table.nalish.callers;
  // Everyone but the Murubbi is offered, writer included: leaving the writer out would name them.
  const shouters = table.players.filter((p) => p.status === 'active' && p.id !== table.murubbiId).map((p) => p.id);
  const left = secondsLeft(table.deadline, now) ?? 0;
  const winning = table.answers.filter((a) => table.picked?.includes(a.id));
  const eyebrow = roundLabel(table, locale);

  if (step === 'window') {
    return (
      <Stage
        eyebrow={eyebrow}
        corner={corner}
        footer={
          self && !(callers.includes(self) && table.you?.canNalish) ? undefined : (
            <Key
              label={L(copy.nalishShout)}
              variant="start"
              size="wide"
              onPress={() => {
                if (self) {
                  setBy(self);
                  setStep('accuse');
                  return;
                }
                onShout();
                setStep('who');
              }}
            />
          )
        }
      >
        <View style={styles.row}>
          <Text accessibilityRole="header" style={styles.big}>
            {L(copy.nalishTitle)}
          </Text>
          <CoilTimer seconds={left} total={NALISH_SECONDS} display={num(left, locale)} accessibilityLabel={L(copy.timeLeft(left))} size={76} urgentAt={3} />
        </View>
        <Text style={styles.muted}>{L(copy.nalishHint)}</Text>
        {winning.map((a) => (
          <PromptCard key={a.id} text={prompt.text} fill={a.parts} size="big" />
        ))}
      </Stage>
    );
  }

  const cancel = () => {
    if (!self) onCancel();
    setStep('window');
    setBy(null);
  };

  if (step === 'who' || by === null) {
    return (
      <Stage eyebrow={eyebrow} corner={corner} footer={<Key label={L(copy.nalishNone)} variant="quiet" onPress={cancel} />}>
        <Text accessibilityRole="header" style={styles.big}>
          {L(copy.nalishWho)}
        </Text>
        <ChipRow>
          {shouters.map((id) => (
            <Chip
              key={id}
              label={nameIn(table, id)}
              selected={false}
              onPress={() => {
                setBy(id);
                setStep('accuse');
              }}
            />
          ))}
        </ChipRow>
      </Stage>
    );
  }

  const suspects = nalishSuspects(table, by);
  return (
    <Stage eyebrow={eyebrow} corner={corner} footer={<Key label={L(copy.nalishNone)} variant="quiet" onPress={cancel} />}>
      <Text accessibilityRole="header" style={styles.big}>
        {L(copy.nalishAccuse(nameIn(table, by)))}
      </Text>
      <ChipRow>
        {suspects.map((id) => (
          <Chip key={id} label={id === 'aunty' ? L(copy.aunty) : nameIn(table, id)} selected={false} onPress={() => onAccuse(by, id)} />
        ))}
      </ChipRow>
    </Stage>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  big: { ...type.title, color: c.paper, flex: 1 },
  muted: { ...type.body, color: c.textMuted },
});
