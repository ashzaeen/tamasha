import type { Locale, PlayerId } from '@tamasha/core';
import { colors, Key, type } from '@tamasha/ui';
import type { ReactNode } from 'react';
import { StyleSheet, Text } from 'react-native';
import { copy, roundLabel } from '../copy';
import type { MurubbiView } from '../engine';
import { nameIn } from '../flow/game';
import { AnswerCard, PromptCard } from '../ui/Cards';
import { Stage } from '../ui/Stage';

const c = colors('blackout');

export interface VoteStageProps {
  locale: Locale;
  table: MurubbiView;
  /** Players who still have to vote, in table order. */
  voters: readonly PlayerId[];
  corner: ReactNode;
  onVote: (playerId: PlayerId, answerId: string) => void;
  onClose: () => void;
}

/**
 * Spec, "Judging, scoring and winning" (group vote) and "Turn rules": on one
 * phone everyone points at an answer on the count of three and the host taps
 * the result, one player at a time. Nobody votes for their own card; voting
 * closes by itself once everyone is in.
 */
export function VoteStage({ locale, table, voters, corner, onVote, onClose }: VoteStageProps) {
  const L = (t: { bn: string; en: string }) => t[locale];
  const prompt = table.prompt;
  const next = voters.find((id) => !table.voted.includes(id));
  if (!prompt) return null;
  return (
    <Stage
      eyebrow={`${roundLabel(table, locale)} · ${L(copy.groupJudge)}`}
      corner={corner}
      footer={<Key label={L(copy.voteClose)} variant="quiet" onPress={onClose} />}
    >
      <Text style={styles.muted}>{L(copy.voteCount)}</Text>
      <Text accessibilityRole="header" style={styles.big} accessibilityLiveRegion="polite">
        {next ? L(copy.voteFor(nameIn(table, next))) : ''}
      </Text>
      <Text style={styles.muted}>{L(copy.voteDone(table.voted.length, voters.length))}</Text>
      <PromptCard text={prompt.text} />
      {table.answers.map((a, i) => (
        <AnswerCard
          key={a.id}
          text={a.parts.join(' / ')}
          onPress={next ? () => onVote(next, a.id) : undefined}
          enterDelay={i * 50}
        />
      ))}
    </Stage>
  );
}

const styles = StyleSheet.create({
  big: { ...type.title, color: c.paper },
  muted: { ...type.body, color: c.textMuted },
});
