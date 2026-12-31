import type { Locale } from '@tamasha/core';
import { colors, Key, space, SpeechBubble, type } from '@tamasha/ui';
import { useState, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { copy, num, roundLabel } from '../copy';
import type { MurubbiView } from '../engine';
import { nameIn } from '../flow/game';
import { AnswerCard, PromptCard } from '../ui/Cards';
import { Stage } from '../ui/Stage';

const c = colors('blackout');

export interface JudgeStageProps {
  locale: Locale;
  /** The Murubbi's own view: answers so far and the bribe tags (never who paid). */
  judge: MurubbiView;
  now: number;
  corner: ReactNode;
  onRevealNext: () => void;
  onPick: (answerId: string) => void;
  /** Own phones: everyone else watches the Murubbi's phone. */
  readOnly?: boolean;
  /** Own phones: anything under the answers for a waiting player (the heckle keys). */
  extra?: ReactNode;
  /** Own phones: the Murubbi has their own phone, so nobody hands one back. */
  ownPhones?: boolean;
}

/**
 * Spec, "Screen flow (one phone)" step 6 and "Each round" step 4: the phone
 * goes back to the Murubbi, who taps through the answers one by one, then
 * picks a winner. After 30 seconds a heckle plays; the pick is never forced.
 */
export function JudgeStage({ locale, judge, now, corner, onRevealNext, onPick, readOnly = false, extra, ownPhones = false }: JudgeStageProps) {
  const L = (t: { bn: string; en: string }) => t[locale];
  const [chosen, setChosen] = useState<string | null>(null);
  const group = judge.murubbiId === null;
  const murubbi = nameIn(judge, judge.murubbiId);
  const prompt = judge.prompt;
  if (!prompt) return null;
  const eyebrow = `${roundLabel(judge, locale)} · ${group ? L(copy.groupJudge) : L(copy.murubbiIs(murubbi))}`;

  if (judge.phase === 'reveal') {
    const shown = judge.answers.length;
    const current = judge.answers[shown - 1];
    return (
      <Stage
        eyebrow={eyebrow}
        corner={corner}
        footer={readOnly ? undefined : <Key label={L(shown === 0 ? copy.showFirst : copy.showNext)} variant="primary" size="wide" onPress={onRevealNext} />}
      >
        {shown === 0 ? (
          // The last player hands the phone back before anything shows.
          <>
            <Text accessibilityRole="header" style={styles.big}>
              {group ? L(copy.groupGather) : !ownPhones ? L(copy.handBack(murubbi)) : readOnly ? L(copy.allInWait(murubbi)) : L(copy.allInYou)}
            </Text>
            <Text style={styles.muted}>{L(copy.answersIn(judge.answerCount))}</Text>
          </>
        ) : (
          // Polish pass: the read-aloud cue is the instruction on this screen, so it
          // reads at key size; the count stays a quiet line under it.
          <View accessible accessibilityLiveRegion="polite" style={styles.cue}>
            <Text style={styles.line}>{group ? L(copy.groupRead) : L(copy.readAloud(murubbi))}</Text>
            <Text style={styles.muted}>{L(copy.answerOf(shown, judge.answerCount))}</Text>
          </View>
        )}
        <PromptCard key={current?.id ?? 'none'} text={prompt.text} {...(current ? { fill: current.parts } : {})} size="big" />
        {current?.bribed ? <Text style={styles.bribe}>{L(copy.bribeTag)}</Text> : null}
        {judge.twist?.blackout ? <Text style={styles.muted}>{L(copy.geseNotice)}</Text> : null}
        {extra}
      </Stage>
    );
  }

  // Pick.
  const heckling = judge.heckleAt !== null && now >= judge.heckleAt;
  const heckle = copy.heckles[judge.roundNumber % copy.heckles.length] as { bn: string; en: string };
  const blackout = judge.twist?.blackout ?? false;
  return (
    <Stage
      eyebrow={eyebrow}
      corner={corner}
      footer={
        readOnly ? undefined : (
          <Key label={L(copy.pickConfirm)} variant="ready" size="wide" disabled={chosen === null} onPress={() => chosen && onPick(chosen)} />
        )
      }
    >
      <Text accessibilityRole="header" style={styles.big}>
        {L(copy.pickTitle)}
      </Text>
      {blackout ? <Text style={styles.muted}>{L(copy.geseDark)}</Text> : null}
      <PromptCard text={prompt.text} {...(chosen ? { fill: judge.answers.find((a) => a.id === chosen)?.parts ?? [] } : {})} />
      {heckling ? <SpeechBubble text={L(heckle)} tail="bottom-left" live style={styles.heckle} /> : null}
      {judge.answers.map((a, i) => (
        <AnswerCard
          key={a.id}
          text={blackout ? `? ${num(i + 1, locale)}` : a.parts.join(' / ')}
          blank={blackout}
          accessibilityLabel={blackout ? L(copy.answerOf(i + 1, judge.answers.length)) : a.parts.join(', ')}
          selected={chosen === a.id}
          {...(a.bribed ? { tag: L(copy.bribeTag), tagTone: 'marigold' as const } : {})}
          {...(readOnly ? {} : { onPress: () => setChosen(a.id) })}
          enterDelay={i * 60}
        />
      ))}
      {extra}
    </Stage>
  );
}

const styles = StyleSheet.create({
  big: { ...type.title, color: c.paper },
  muted: { ...type.body, color: c.textMuted },
  line: { ...type.key, color: c.paper },
  cue: { gap: space[1] },
  bribe: { ...type.title, color: c.marigold, textAlign: 'right' },
  heckle: { alignSelf: 'flex-end' },
});
