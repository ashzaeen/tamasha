import type { Locale, PlayerId } from '@tamasha/core';
import { Chip, ChipRow, colors, Key, ScoreBoard, space, Stamp, type } from '@tamasha/ui';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useAvatarOf } from '../ui/avatars';
import { copy, joinNames, num, signed, roundLabel } from '../copy';
import type { MurubbiView } from '../engine';
import { nameIn } from '../flow/game';
import { AnswerCard, PromptCard } from '../ui/Cards';
import { Stage } from '../ui/Stage';

const c = colors('blackout');

export interface ResultStageProps {
  locale: Locale;
  table: MurubbiView;
  corner: ReactNode;
  onNext: () => void;
  onRishtaVote: (playerId: PlayerId, vote: 'up' | 'down') => void;
  /** Own phones: only the next Murubbi starts the round. */
  canNext?: boolean;
  /** Own phones: only this phone's player votes on Rishta Uncle. */
  rishtaVoters?: readonly PlayerId[];
}

/**
 * Spec, "Each round" step 5 and "Screen flow (one phone)" step 8: the writer
 * is revealed and scores, then the next Murubbi taps to start.
 */
export function ResultStage({ locale, table, corner, onNext, onRishtaVote, canNext = true, rishtaVoters }: ResultStageProps) {
  const L = (t: { bn: string; en: string }) => t[locale];
  const avatarOf = useAvatarOf();
  const result = table.result;
  const prompt = table.prompt;
  if (!result || !prompt) return null;
  const name = (id: Parameters<typeof nameIn>[1]) => (id === 'aunty' ? L(copy.aunty) : nameIn(table, id));
  const next = table.upcomingMurubbiId;
  const waitingOnRishta = table.phase === 'rishta';
  const changes = Object.entries(result.deltas).filter(([, d]) => d !== 0);

  return (
    <Stage
      eyebrow={roundLabel(table, locale)}
      corner={corner}
      footer={
        <>
          {next && !waitingOnRishta ? <Text style={styles.muted}>{L(copy.nextMurubbi(nameIn(table, next)))}</Text> : null}
          {canNext ? (
            <Key
              label={next ? L(copy.nextRound(nameIn(table, next))) : L(copy.nextRoundPlain)}
              variant="start"
              size="wide"
              disabled={waitingOnRishta}
              onPress={onNext}
            />
          ) : null}
        </>
      }
    >
      {result.winners.length === 0 ? <Text style={styles.big}>{L(copy.noWinner)}</Text> : null}
      {result.winners.map((w, i) => {
        const answer = table.answers.find((a) => a.id === w.answerId);
        const parts = answer?.parts ?? [w.text];
        return (
          <View key={w.answerId} style={styles.winner}>
            <PromptCard text={prompt.text} fill={parts} />
            {/* Group vote: the winner's count too, so the room sees by how much it won. */}
            {table.murubbiId === null && answer?.votes !== undefined ? <Text style={styles.muted}>{L(copy.votesTag(answer.votes))}</Text> : null}
            <View style={styles.stampRow}>
              {w.writer !== 'aunty' ? avatarOf(w.writer, 48) : null}
              <Stamp
                text={w.writer === 'aunty' ? L(copy.aunty) : L(copy.wroteIt(name(w.writer)))}
                tone={w.writer === 'aunty' ? 'caught' : 'suspect'}
                rotate={i % 2 === 0 ? -4 : 3}
                delay={250 + i * 200}
              />
            </View>
          </View>
        );
      })}

      {table.suddenDeath ? <Text style={styles.big}>{L(copy.suddenDeath(joinNames(table.suddenDeath.map(name), locale)))}</Text> : null}
      {result.auntyWon ? <Text style={styles.line}>{L(copy.auntyWon)}</Text> : null}
      {result.nalish ? (
        <Text style={styles.line}>
          {result.nalish.correct ? L(copy.nalishRight(name(result.nalish.by))) : L(copy.nalishWrong(name(result.nalish.by)))}
        </Text>
      ) : null}
      {result.missed.length > 0 ? <Text style={styles.muted}>{L(copy.missed(joinNames(result.missed.map(name), locale)))}</Text> : null}
      {result.shamed.length > 0 ? <Text style={styles.line}>{L(copy.shamedLine(joinNames(result.shamed.map(name), locale)))}</Text> : null}

      {changes.length > 0 ? (
        <View style={styles.deltas}>
          {changes.map(([id, d]) => (
            <Text key={id} style={[styles.delta, { color: d > 0 ? c.teal : c.sindoor }]}>
              {name(id as Parameters<typeof nameIn>[1])} {signed(d, locale)}
            </Text>
          ))}
        </View>
      ) : null}

      {table.murubbiId === null
        ? [...table.answers]
            .filter((a) => a.votes !== undefined && !a.winner)
            .sort((a, b) => (b.votes ?? 0) - (a.votes ?? 0))
            .map((a) => (
              <AnswerCard
                key={a.id}
                text={a.parts.join(' / ')}
                tag={`${name(a.writer)} · ${L(copy.votesTag(a.votes ?? 0))}`}
                tagTone="teal"
              />
            ))
        : null}

      {waitingOnRishta && table.twist?.rishta ? (
        <View style={styles.rishta}>
          <Text accessibilityRole="header" style={styles.rishtaHead}>
            {L(copy.rishtaTitle)}
          </Text>
          <Text style={styles.line}>{L(copy.rishtaAsk(nameIn(table, table.twist.rishta.target)))}</Text>
          <PromptCard text={table.twist.rishta.question ?? '…'} />
          {table.players
            .filter((p) => p.status === 'active' && p.id !== table.twist?.rishta?.target && !table.twist?.rishta?.voted.includes(p.id))
            .filter((p) => !rishtaVoters || rishtaVoters.includes(p.id))
            .map((p) => (
              <View key={p.id} style={styles.voteRow}>
                <Text style={styles.voter}>{L(copy.rishtaVoteFor(p.name))}</Text>
                <ChipRow>
                  <Chip label={L(copy.thumbsUp)} selected onPress={() => onRishtaVote(p.id, 'up')} />
                  <Chip label={L(copy.thumbsDown)} selected={false} onPress={() => onRishtaVote(p.id, 'down')} />
                </ChipRow>
              </View>
            ))}
        </View>
      ) : null}

      <ScoreBoard
        title={L(copy.scores)}
        rows={table.players
          .filter((p) => p.status !== 'left')
          .map((p) => ({ id: p.id, name: p.name, score: p.score, display: num(p.score, locale), avatar: avatarOf(p.id) }))}
        rowLabel={(r) => L(copy.scoreRow(r.name, r.score))}
      />
    </Stage>
  );
}

const styles = StyleSheet.create({
  big: { ...type.title, color: c.paper },
  line: { ...type.key, color: c.paper },
  muted: { ...type.body, color: c.textMuted },
  winner: { gap: space[2] },
  stampRow: { flexDirection: 'row', alignItems: 'center', gap: space[2], marginTop: -space[4] },
  deltas: { flexDirection: 'row', flexWrap: 'wrap', gap: space[3] },
  delta: { ...type.title },
  rishta: { gap: space[3] },
  rishtaHead: { ...type.title, color: c.marigold },
  voteRow: { gap: space[1] },
  voter: { ...type.body, color: c.paper },
});
