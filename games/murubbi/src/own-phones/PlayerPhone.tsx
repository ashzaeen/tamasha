import type { Locale, PlayerId } from '@tamasha/core';
import { AvatarButton, colors, space, SpeechBubble, type } from '@tamasha/ui';
import { isAvatarId } from '@tamasha/ui/src/lib/avatar';
import { useEffect, useState, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { copy, joinNames, num, roundLabel } from '../copy';
import { ASHCHE_MS, type MurubbiAction, type MurubbiView } from '../engine';
import { nameIn } from '../flow/game';
import { cycleAvatar } from '../flow/memory';
import { canHeckle, canReveal, canStartNext } from '../flow/own-phones';
import { EndStage } from '../one-phone/EndStage';
import { JudgeStage } from '../one-phone/JudgeStage';
import { NalishStage } from '../one-phone/NalishStage';
import { ResultStage } from '../one-phone/ResultStage';
import { TurnStage } from '../one-phone/TurnStage';
import { AvatarsFromView } from '../ui/avatars';
import { AnswerCard, PromptCard } from '../ui/Cards';
import { HeckleFeed, HeckleKeys } from '../ui/Heckles';
import { RoundTwist } from '../ui/RoundTwist';
import { useCues } from '../ui/useCues';
import { Stage } from '../ui/Stage';

const c = colors('blackout');

/** A clock for countdowns on a phone that does not run the game. */
export function useNow(): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  return now;
}

/** The full length of a countdown, taken from the first time this phone saw its deadline. */
export function useTotalSeconds(deadline: number | null, now: number): number | null {
  const [seen, setSeen] = useState<{ deadline: number | null; total: number | null }>({ deadline: null, total: null });
  useEffect(() => {
    if (deadline !== seen.deadline) setSeen({ deadline, total: deadline === null ? null : Math.max(1, Math.ceil((deadline - now) / 1000)) });
  }, [deadline, now, seen.deadline]);
  return deadline === seen.deadline ? seen.total : null;
}

export interface PlayerPhoneProps {
  locale: Locale;
  /** This player's own view: engine.view(state, { kind: 'player', playerId: me }). */
  view: MurubbiView;
  me: PlayerId;
  /** Resolves when sent. */
  send: (action: MurubbiAction) => Promise<unknown> | void;
  corner?: ReactNode;
  /** Host phone only: the end screen's keys. */
  endKeys?: { onPlayAgain: () => void; onExit: () => void };
  /** Plays this phone's own sounds (default). The host phone turns it off while it plays the table's. */
  sounds?: boolean;
}

/**
 * Spec, "Screen flow (own phones)": one player's own phone, the same on the
 * host phone and in a joined browser. It only ever sees this player's view.
 */
export function PlayerPhone({ locale, view, me, send, corner: extra, endKeys, sounds = true }: PlayerPhoneProps) {
  const L = (t: { bn: string; en: string }) => t[locale];
  // DECISIONS #36: a player's own phone coughs for Murubbi Ashche!; the table's sounds come from the TV or the host phone.
  useCues(sounds ? view : null, 'player');
  const now = useNow();
  const [error, setError] = useState<string | null>(null);
  const [choice, setChoice] = useState<string | null>(null);
  useEffect(() => {
    if (!error) return;
    const id = setTimeout(() => setError(null), 3500);
    return () => clearTimeout(id);
  }, [error]);
  const go = (a: MurubbiAction) => {
    Promise.resolve(send(a)).catch(() => setError(L(copy.sendFailed)));
  };
  const self = view.players.find((p) => p.id === me);
  const mine = isAvatarId(self?.avatar) ? self.avatar : null;
  // Spec, "Screen flow (own phones)", Lobby: an optional avatar. Tap to change it any time.
  const corner = (
    <View style={styles.corner}>
      <AvatarButton
        id={mine}
        accessibilityLabel={L(copy.avatarKey(self?.name ?? '', mine ? copy.avatars[mine] : null))}
        onPress={() => {
          const others = view.players.filter((p) => p.id !== me && p.status !== 'left').map((p) => (isAvatarId(p.avatar) ? p.avatar : null));
          go({ type: 'setAvatar', playerId: me, avatar: cycleAvatar(mine, others) });
        }}
      />
      {extra}
    </View>
  );
  const answerTotal = useTotalSeconds(view.phase === 'submitting' ? view.deadline : null, now);
  // Murubbi Ashche!: the 5-second innocent swap runs on the same coil.
  const total = view.phase === 'ashche' ? ASHCHE_MS / 1000 : answerTotal;
  const you = view.you;
  const eyebrow = roundLabel(view, locale);
  const key = `${view.roundNumber}`;
  const heckleKeys = canHeckle(view, me) ? <HeckleKeys locale={locale} onHeckle={(id) => go({ type: 'heckle', playerId: me, heckle: id })} /> : null;

  let body: ReactNode;
  if (view.paused) {
    body = (
      <Stage eyebrow={eyebrow} corner={corner}>
        <Text style={styles.big}>{L(view.paused === 'host' ? copy.paused : copy.pausedFew)}</Text>
      </Stage>
    );
  } else if (view.phase === 'submitting' || view.phase === 'ashche') {
    const innocent = view.phase === 'ashche';
    // DECISIONS #30: someone who joined mid-round sits this one out and gets a hand next round.
    const sittingOut = !innocent && !!you && !you.isMurubbi && !you.answer && you.hand.length === 0 && !view.pending.includes(me);
    if (!you || you.isMurubbi || sittingOut || (you.answer && !innocent) || (innocent && !you.answer)) {
      body = (
        <Stage eyebrow={eyebrow} corner={corner}>
          <Text style={styles.big}>
            {you?.isMurubbi ? L(copy.youAreMurubbi) : you?.answer ? L(copy.answerIn) : sittingOut ? L(copy.lateJoined) : view.murubbiId ? L(copy.murubbiIs(nameIn(view, view.murubbiId))) : L(copy.groupJudge)}
          </Text>
          {view.prompt ? <PromptCard text={view.prompt.text} {...(you?.answer ? { fill: you.answer } : {})} size="big" /> : null}
          {view.pending.length > 0 ? (
            <Text style={styles.muted} accessibilityLiveRegion="polite">
              {L(copy.stillChoosing)} {joinNames(view.pending.map((id) => nameIn(view, id)), locale)}
            </Text>
          ) : null}
          {heckleKeys}
        </Stage>
      );
    } else {
      body = (
        <TurnStage
          key={`${key}-${view.phase}`}
          locale={locale}
          table={view}
          mine={view}
          turn={me}
          now={now}
          totalSeconds={total}
          corner={corner}
          holdToSee={false}
          {...(innocent ? { headline: L(copy.ashcheTitle), playLabel: L(copy.ashcheSwap) } : {})}
          onSubmit={(plays) => go(innocent ? { type: 'innocentSwap', playerId: me, plays } : { type: 'submit', playerId: me, plays })}
          onSwap={(cardIds) => go({ type: 'swap', playerId: me, cardIds })}
          onGhush={() => go({ type: 'ghush', playerId: me })}
        />
      );
    }
  } else if (view.phase === 'reveal' || view.phase === 'pick') {
    body = (
      <JudgeStage
        key={`${key}-judge`}
        locale={locale}
        judge={view}
        now={now}
        corner={corner}
        readOnly={view.phase === 'reveal' ? !canReveal(view, me) : view.murubbiId !== me}
        ownPhones
        extra={heckleKeys}
        onRevealNext={() => go({ type: 'revealNext', by: me })}
        onPick={(answerId) => go({ type: 'pick', playerId: me, answerId })}
      />
    );
  } else if (view.phase === 'vote') {
    const voted = view.voted.includes(me);
    const mine = you?.answer?.join('\u0000');
    body = (
      <Stage eyebrow={`${eyebrow} · ${L(copy.groupJudge)}`} corner={corner}>
        <Text style={styles.big}>{voted ? L(copy.voted) : L(copy.yourVote)}</Text>
        {view.prompt ? <PromptCard text={view.prompt.text} /> : null}
        {view.answers
          // Not for your own card (spec, "Judging"). This phone is private, so leaving it out reveals nothing.
          .filter((a) => a.parts.join('\u0000') !== mine)
          .map((a, i) => (
            <AnswerCard
              key={a.id}
              text={view.twist?.blackout ? `? ${num(i + 1, locale)}` : a.parts.join(' / ')}
              blank={!!view.twist?.blackout}
              selected={choice === a.id}
              onPress={() => {
                setChoice(a.id);
                go({ type: 'vote', playerId: me, answerId: a.id });
              }}
              enterDelay={i * 50}
            />
          ))}
        {heckleKeys}
      </Stage>
    );
  } else if (view.phase === 'nalish') {
    body = (
      <NalishStage
        key={`${key}-nalish`}
        locale={locale}
        table={view}
        now={now}
        corner={corner}
        self={me}
        onShout={() => {}}
        onCancel={() => {}}
        onAccuse={(by, accused) => go({ type: 'nalish', playerId: by, accused })}
      />
    );
  } else if (view.phase === 'result' || view.phase === 'rishta') {
    body = (
      <ResultStage
        locale={locale}
        table={view}
        corner={corner}
        canNext={canStartNext(view, me)}
        rishtaVoters={[me]}
        onRishtaVote={(playerId, vote) => go({ type: 'rishtaVote', playerId, vote })}
        onNext={() => go({ type: 'nextRound', by: me })}
      />
    );
  } else {
    body = (
      <EndStage
        locale={locale}
        table={view}
        darePicker={me}
        keys={!!endKeys}
        onChooseDare={(by, dare) => go({ type: 'chooseDare', playerId: by, dare })}
        onPlayAgain={endKeys?.onPlayAgain ?? (() => {})}
        onExit={endKeys?.onExit ?? (() => {})}
      />
    );
  }

  return (
    <View style={styles.fill}>
      <AvatarsFromView players={view.players}>{body}</AvatarsFromView>
      <HeckleFeed locale={locale} view={view} me={me} />
      <RoundTwist locale={locale} view={view} />
      {error ? (
        <View style={styles.toast} pointerEvents="none">
          <SpeechBubble text={error} tail="top-right" live />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  corner: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  big: { ...type.title, color: c.paper },
  muted: { ...type.body, color: c.textMuted },
  toast: { position: 'absolute', top: space[6] + space[5], right: space[4], left: space[6] },
});
