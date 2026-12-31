import type { Locale, PlayerId } from '@tamasha/core';
import { colors, imageShareSupported, Key, ScoreBoard, shareViewAsImage, SKY_SIZE, space, Stamp, type } from '@tamasha/ui';
import { useRef } from 'react';
import type { HostInstance } from 'react-native';
import { Share, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useAvatarOf } from '../ui/avatars';
import { copy, joinNames, num } from '../copy';
import { TITLES, type MurubbiView } from '../engine';
import { nameIn } from '../flow/game';
import { AnswerCard, blankFill, PromptCard } from '../ui/Cards';
import { filledLine } from '../ui/blanks';
import { ShareCard } from '../ui/ShareCard';
import { Stage } from '../ui/Stage';

const c = colors('blackout');

export interface EndStageProps {
  locale: Locale;
  table: MurubbiView;
  onChooseDare: (by: PlayerId, dare: number) => void;
  onPlayAgain: () => void;
  onExit: () => void;
  /** Own phones: only a winner's phone picks the dare; null hides the choices here. */
  darePicker?: PlayerId | null;
  /** Own phones: joined phones have no play-again or home keys. */
  keys?: boolean;
}

/**
 * Spec, "Ending and edge cases": the winner, funny titles, a replay of the
 * winning lines and the loser's dare, picked by the winner. Each part follows
 * its End screen toggle (the view leaves it null when off).
 */
export function EndStage({ locale, table, onChooseDare, onPlayAgain, onExit, darePicker, keys = true }: EndStageProps) {
  const L = (t: { bn: string; en: string }) => t[locale];
  const avatarOf = useAvatarOf();
  const shareRef = useRef<HostInstance>(null);
  const { width } = useWindowDimensions();
  // The winner's stamp hangs in the sky; everything to read starts on the wall below it.
  const skyRoom = (width * SKY_SIZE.height) / SKY_SIZE.width - space[6] - space[4];
  const end = table.end;
  if (!end) return null;
  const name = (id: PlayerId | 'aunty') => (id === 'aunty' ? L(copy.aunty) : nameIn(table, id));
  const winners = joinNames(end.winnerIds.map(name), locale);
  const shared = end.winnerIds.length > 1;
  const picker = end.winnerIds[0];
  const canPick = darePicker === undefined || (darePicker !== null && end.winnerIds.includes(darePicker));
  const dare = end.loserDare;

  return (
    <Stage
      scene
      eyebrow={L(copy.gameOver)}
      footer={
        keys ? (
        <View style={styles.keys}>
          <Key label={L(copy.home)} variant="quiet" onPress={onExit} style={styles.key} />
          <Key label={L(copy.playAgain)} variant="primary" onPress={onPlayAgain} style={styles.key} />
        </View>
        ) : undefined
      }
    >
      <View style={[styles.sky, { minHeight: skyRoom }]}>
        {/* The stamp is one line: a shared win stamps a short word and names everyone below it. */}
        {shared ? (
          <>
            <Stamp text={L(copy.sharedWin)} tone="cleared" size="large" rotate={-3} style={styles.stamp} />
            <Text style={styles.titleName}>{L(copy.winnersAre(winners))}</Text>
          </>
        ) : (
          <Stamp text={L(copy.winnerIs(winners))} tone="cleared" size={L(copy.winnerIs(winners)).length > STAMP_LARGE_CHARS ? 'normal' : 'large'} rotate={-3} style={styles.stamp} />
        )}
      </View>

      <ScoreBoard
        title={L(copy.scores)}
        rows={[...table.players]
          .filter((p) => p.status !== 'left')
          .sort((a, b) => b.score - a.score)
          .map((p) => ({ id: p.id, name: p.name, score: p.score, display: num(p.score, locale), avatar: avatarOf(p.id) }))}
        rowLabel={(r) => L(copy.scoreRow(r.name, r.score))}
      />

      {end.titles && end.titles.length > 0 ? (
        <View style={styles.block}>
          <Text accessibilityRole="header" style={styles.head}>
            {L(copy.titlesHead)}
          </Text>
          {end.titles.map((t) => (
            <View key={t.title} style={styles.title} accessible>
              <Text style={styles.titleName}>{L(TITLES[t.title].name)}</Text>
              <Text style={styles.titleWho}>{joinNames(t.playerIds.map(name), locale)}</Text>
              <Text style={styles.muted}>{L(TITLES[t.title].blurb)}</Text>
            </View>
          ))}
        </View>
      ) : null}

      {end.bestAnswers && end.bestAnswers.length > 0 ? (
        <View style={styles.block}>
          <Text accessibilityRole="header" style={styles.head}>
            {L(copy.bestHead)}
          </Text>
          {end.bestAnswers.map((b, i) => {
            const fill = blankFill(b.promptText, b.text);
            // The line reads as it was played: the answer sits inside the prompt.
            return fill.length > 0 ? (
              <View key={`${b.round}-${i}`} style={styles.best}>
                <PromptCard text={b.promptText} fill={fill} />
                <Text style={styles.by}>{name(b.writer)}</Text>
              </View>
            ) : (
              <View key={`${b.round}-${i}`} style={styles.best}>
                <Text style={styles.muted}>{b.promptText}</Text>
                <AnswerCard text={b.text} tag={name(b.writer)} tagTone="teal" enterDelay={i * 50} />
              </View>
            );
          })}
        </View>
      ) : null}

      {end.shareImage ? (
        <View style={styles.block}>
          {/* DECISIONS #34: the card goes out as a picture; the padded wall behind it keeps the drop inside the image. */}
          <View ref={shareRef} collapsable={false} style={styles.shot}>
            <ShareCard locale={locale} promptText={end.shareImage.promptText} text={end.shareImage.text} writerName={end.shareImage.writerName} />
          </View>
          {keys ? (
            <Key
              label={L(copy.shareKey)}
              variant="quiet"
              onPress={() => {
                const img = end.shareImage;
                if (!img) return;
                const by = img.writerName ? ` (${L(copy.shareBy(img.writerName))})` : '';
                const asText = () => void Share.share({ message: `${filledLine(img.promptText, img.text)}${by}\n${L(copy.shareFooter)}` }).catch(() => undefined);
                // A picture where the phone can draw one; the web (and a failed capture) shares the line as text.
                if (!imageShareSupported) return asText();
                void shareViewAsImage(shareRef, { dialogTitle: L(copy.shareHead) }).then((r) => {
                  if (r !== 'shared') asText();
                });
              }}
            />
          ) : null}
        </View>
      ) : null}

      {dare && picker && end.loserIds.length > 0 ? (
        <View style={styles.block}>
          <Text accessibilityRole="header" style={styles.head}>
            {L(copy.dareHead)}
          </Text>
          <Text style={styles.muted}>{L(copy.dareFor(joinNames(end.loserIds.map(name), locale), name(picker)))}</Text>
          {dare.chosen === null && canPick ? (
            // Polish pass: dares are whole sentences, so they sit on answer cards
            // (wrapping, readable, the same tap as picking a winner), not one-line chips.
            <View style={styles.dares}>
              {dare.options.map((d, i) => (
                <AnswerCard key={i} text={d} enterDelay={i * 60} onPress={() => onChooseDare(darePicker ?? picker, i)} />
              ))}
            </View>
          ) : dare.chosen === null ? null : (
            <>
              <Text style={styles.muted}>{L(copy.dareChosen)}</Text>
              <PromptCard text={dare.options[dare.chosen] ?? ''} />
            </>
          )}
        </View>
      ) : null}
    </Stage>
  );
}

/** Past this many characters a large stamp runs off a phone, so it stamps at the normal size. */
const STAMP_LARGE_CHARS = 14;

const styles = StyleSheet.create({
  sky: { justifyContent: 'flex-start' },
  stamp: { marginVertical: space[4] },
  block: { gap: space[3] },
  shot: { backgroundColor: c.wall, padding: space[3] },
  head: { ...type.title, color: c.marigold },
  title: { gap: space[1] },
  titleName: { ...type.title, color: c.paper },
  titleWho: { ...type.body, color: c.paper },
  muted: { ...type.body, color: c.textMuted },
  best: { gap: space[1] },
  by: { ...type.body, color: c.textMuted, alignSelf: 'flex-end' },
  dares: { gap: space[2] },
  keys: { flexDirection: 'row', gap: space[3] },
  key: { flex: 1 },
});
