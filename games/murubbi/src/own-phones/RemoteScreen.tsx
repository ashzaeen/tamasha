import type { RemoteScreenProps } from '@tamasha/core';
import { CoilTimer, colors, ScoreBoard, space, type } from '@tamasha/ui';
import { useState, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AvatarsFromView, useAvatarOf } from '../ui/avatars';
import { copy, joinNames, num, roundLabel } from '../copy';
import type { MurubbiAction, MurubbiView } from '../engine';
import { nameIn } from '../flow/game';
import { AnswerCard, PromptCard } from '../ui/Cards';
import { Stage } from '../ui/Stage';
import { EndStage } from '../one-phone/EndStage';
import { HeckleFeed } from '../ui/Heckles';
import { RoundTwist } from '../ui/RoundTwist';
import { useCues } from '../ui/useCues';
import { TvMurubbi } from '../ui/TvMurubbi';
import { PlayerPhone, useNow, useTotalSeconds } from './PlayerPhone';

const c = colors('blackout');

/**
 * What a joined browser shows (GameModule.RemoteScreen): a player's own
 * phone, or the TV with the public view (spec, "Screen flow (own phones)", TV column).
 */
export function MurubbiRemoteScreen({ locale, viewer, view, you, send, invite }: RemoteScreenProps) {
  const v = view as MurubbiView;
  if (viewer === 'player' && you) {
    return <PlayerPhone locale={locale} view={v} me={you.playerId} send={(a: MurubbiAction) => send(a)} />;
  }
  return <TvRoot locale={locale} view={v} {...(invite ? { invite } : {})} />;
}

/** The TV: the table's sounds and every twist's entrance (spec, "Twist entrance": "on the TV and phones"). */
function TvRoot({ locale, view: v, invite }: { locale: RemoteScreenProps['locale']; view: MurubbiView; invite?: RemoteScreenProps['invite'] }) {
  useCues(v, 'table');
  return (
    <View style={styles.fill}>
      <AvatarsFromView players={v.players}>
        {v.phase === 'over' ? (
          // Spec, "Ending and edge cases": the TV shows the end screen too (winner, titles, best answers, the dare once picked).
          <EndStage locale={locale} table={v} darePicker={null} keys={false} onChooseDare={() => {}} onPlayAgain={() => {}} onExit={() => {}} />
        ) : (
          <TvScreen locale={locale} view={v} {...(invite ? { invite } : {})} />
        )}
      </AvatarsFromView>
      <HeckleFeed locale={locale} view={v} />
      <RoundTwist locale={locale} view={v} />
    </View>
  );
}

/** Spec, TV column: the prompt, one answer at a time, the winner, and a scoreboard strip always on. */
export function TvScreen({
  locale,
  view,
  invite,
  corner,
}: {
  locale: RemoteScreenProps['locale'];
  view: MurubbiView;
  invite?: RemoteScreenProps['invite'];
  /** A host-only game master's menu key (spec, "Play modes"). */
  corner?: ReactNode;
}) {
  const L = (t: { bn: string; en: string }) => t[locale];
  const avatarOf = useAvatarOf();
  const latest = view.answers[view.answers.length - 1];
  const winners = view.answers.filter((a) => view.picked?.includes(a.id));
  const now = useNow();
  // The answer timer, and the 5-second Nalish window (spec, "Nalish"), so the room sees it run out.
  const deadline = view.phase === 'submitting' || view.phase === 'nalish' ? view.deadline : null;
  const total = useTotalSeconds(deadline, now);
  const left = deadline === null ? null : Math.max(0, Math.ceil((deadline - now) / 1000));
  const [width, setWidth] = useState(0);
  const twoColumns = width >= TWO_COLUMNS_AT;
  const wrote = view.result?.winners.map((w) => (
    <Text key={w.answerId} style={styles.big}>
      {w.writer === 'aunty' ? L(copy.auntyWon) : L(copy.wroteIt(nameIn(view, w.writer)))}
    </Text>
  ));
  const main = (
    <>
      <TvMurubbi listening={view.phase === 'reveal' || view.phase === 'pick' || view.phase === 'vote'} />
      {view.murubbiId ? <Text style={styles.big}>{L(copy.murubbiIs(nameIn(view, view.murubbiId)))}</Text> : null}
      {view.prompt ? (
        <PromptCard
          text={view.prompt.text}
          {...(winners[0] ? { fill: winners[0].parts } : view.phase === 'reveal' && latest ? { fill: latest.parts } : {})}
          size="big"
        />
      ) : null}
      {view.phase === 'pick' || view.phase === 'vote'
        ? view.answers.map((a) => <AnswerCard key={a.id} text={view.twist?.blackout ? '?' : a.parts.join(' / ')} />)
        : null}
      {twoColumns ? null : wrote}
    </>
  );
  const side = (
    <>
      {twoColumns ? wrote : null}
      {view.phase === 'nalish' && view.nalish?.open ? <Text style={styles.big}>{L(copy.nalishTitle)}</Text> : null}
      {left !== null && total ? (
        <View style={styles.coil}>
          <CoilTimer
            seconds={left}
            total={Math.max(total, left)}
            display={num(left, locale)}
            accessibilityLabel={L(copy.timeLeft(left))}
            size={96}
            paused={view.paused !== null}
          />
        </View>
      ) : null}
      {view.phase === 'submitting' && view.pending.length > 0 ? (
        <Text style={styles.muted}>
          {L(copy.stillChoosing)} {joinNames(view.pending.map((id) => nameIn(view, id)), locale)}
        </Text>
      ) : null}
      <ScoreBoard
        title={L(copy.scores)}
        rows={view.players.filter((p) => p.status !== 'left').map((p) => ({ id: p.id, name: p.name, score: p.score, display: num(p.score, locale), avatar: avatarOf(p.id) }))}
        rowLabel={(r) => L(copy.scoreRow(r.name, r.score))}
        style={styles.strip}
      />
      {/* Spec, TV: "a small QR code for late joiners" (DECISIONS #30). */}
      {invite && view.phase !== 'over' ? (
        <View style={styles.invite}>
          <Text style={styles.muted}>{L(copy.lateScan)}</Text>
          <invite.QrCode link={invite.link} code={invite.code} size={96} locale={locale} />
        </View>
      ) : null}
    </>
  );
  // Polish walk (dev test room): a TV is wide, so the scoreboard ("always on") and the writer's
  // reveal sit beside the prompt instead of below the fold. A narrow screen keeps one column.
  return (
    <View style={styles.fill} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      <Stage eyebrow={`${L(copy.tvTitle)} · ${roundLabel(view, locale)}`} corner={corner} wide={twoColumns}>
        {twoColumns ? (
          <View style={styles.columns}>
            <View style={styles.main}>{main}</View>
            <View style={styles.side}>{side}</View>
          </View>
        ) : (
          <>
            {main}
            {side}
          </>
        )}
      </Stage>
    </View>
  );
}

/** Wide enough for the prompt and the scoreboard side by side. */
const TWO_COLUMNS_AT = 720;

const styles = StyleSheet.create({
  fill: { flex: 1 },
  big: { ...type.title, color: c.paper },
  muted: { ...type.body, color: c.textMuted },
  strip: { marginTop: space[4] },
  columns: { flexDirection: 'row', gap: space[6], alignItems: 'flex-start' },
  main: { flex: 3, gap: space[4] },
  side: { flex: 2, gap: space[4] },
  coil: { alignItems: 'center' },
  invite: { alignItems: 'center', gap: space[2], marginTop: space[3] },
});
