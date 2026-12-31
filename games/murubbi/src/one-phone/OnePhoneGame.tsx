import type { Locale } from '@tamasha/core';
import { colors, IconKey, Key, Sheet, space, SpeechBubble, type } from '@tamasha/ui';
import { useEffect, useState, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { copy, roundLabel } from '../copy';
import { mergeSettings, TWISTS, type DeepPartial, type MurubbiSettings, type MurubbiView, type TwistId } from '../engine';
import { AvatarsFromView, SelfiesProvider } from '../ui/avatars';
import { playedCards, playerView, viewFor, type HostGame } from '../flow/game';
import { SettingsPanel } from '../screens/SettingsPanel';
import { useHostGame } from '../flow/useHostGame';
import { Stage } from '../ui/Stage';
import { TwistEntrance } from '../ui/TwistEntrance';
import { useCues } from '../ui/useCues';
import { EndStage } from './EndStage';
import { GameMasterPanel } from './GameMasterPanel';
import { JudgeStage } from './JudgeStage';
import { NalishStage } from './NalishStage';
import { ResultStage } from './ResultStage';
import { TurnStage } from './TurnStage';
import { VoteStage } from './VoteStage';

const c = colors('blackout');
const NO_SELFIES: Readonly<Record<string, string>> = {};

export interface OnePhoneGameProps {
  locale: Locale;
  initial: HostGame;
  onPlayAgain: () => void;
  onExit: () => void;
  /** Twists already explained on this phone. */
  twistsSeen: readonly TwistId[];
  onTwistSeen: (id: TwistId) => void;
  /** This phone's selfies by player id (DECISIONS #35); drawn in place of avatars, never sent anywhere. */
  selfies?: Readonly<Record<string, string>>;
}

/** What the table should know about this round's twist while turns are going. */
function twistNotice(table: MurubbiView, locale: Locale): string | null {
  const t = table.twist;
  if (!t) return null;
  const name = (id: string) => table.players.find((p) => p.id === id)?.name ?? '';
  switch (t.id) {
    case 'choto-bhai':
      return t.exposed ? copy.chotoBhaiShow(name(t.exposed.playerId), t.exposed.text)[locale] : null;
    case 'mehman-ashche':
      return copy.mehmanNotice[locale];
    case 'bua':
      return copy.buaNotice[locale];
    case 'pasher-basar-aunty':
      return copy.auntyNotice[locale];
    case 'current-gese':
      return copy.geseNotice[locale];
    default:
      return null;
  }
}

/**
 * Spec, "Screen flow (one phone)": one phone passed around the room. The
 * phone holds the full state; each screen shows only what the person holding
 * it may see: the turn player's own view while they pick, the Murubbi's view
 * while judging, the public view otherwise.
 */
export function OnePhoneGame({ locale, initial, onPlayAgain, onExit, twistsSeen, onTwistSeen, selfies = NO_SELFIES }: OnePhoneGameProps) {
  const L = (t: { bn: string; en: string }) => t[locale];
  const { game, dispatch, dispatchAll, error, clearError, now } = useHostGame(initial);
  const [menu, setMenu] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [gmOpen, setGmOpen] = useState(false);
  const [entranceDone, setEntranceDone] = useState<string | null>(null);
  const [nalishHold, setNalishHold] = useState(false);
  const table = viewFor(game, { kind: 'host' });
  // DECISIONS #36: the one phone is the table, so it plays every sound.
  useCues(table, 'table');
  // Skipping a prompt or restarting a round starts the round's screens afresh.
  const epoch = game.log.filter((e) => e.action.type === 'skipPrompt' || e.action.type === 'restartRound').length;
  const round = `${table.roundNumber}.${epoch}`;

  // Errors fade on their own after a few seconds.
  useEffect(() => {
    if (!error) return;
    const id = setTimeout(clearError, 3500);
    return () => clearTimeout(id);
  }, [error, clearError]);

  // Spec, "Twist entrance": the takeover plays once when a round's twist arrives.
  const twistKey = table.twist && table.phase === 'submitting' ? `${round}:${table.twist.id}` : null;
  const showEntrance = twistKey !== null && entranceDone !== twistKey && !table.paused;
  const twistInfo = table.twist ? TWISTS[table.twist.id] : null;

  const corner = <IconKey icon="settings" accessibilityLabel={L(copy.menu)} onPress={() => setMenu(true)} tone="dark" />;

  let body: ReactNode;
  if (table.paused && !nalishHold) {
    body = (
      <Stage
        eyebrow={roundLabel(table, locale)}
        corner={corner}
        footer={
          table.paused === 'host' ? <Key label={L(copy.resume)} variant="primary" size="wide" onPress={() => dispatch({ type: 'resume' })} /> : undefined
        }
      >
        <Text accessibilityRole="header" style={styles.big}>
          {L(table.paused === 'host' ? copy.paused : copy.pausedFew)}
        </Text>
      </Stage>
    );
  } else if (table.phase === 'submitting' || table.phase === 'ashche') {
    const turn = table.turn;
    body = turn ? (
      <TurnStage
        key={`${round}-${turn}`}
        locale={locale}
        table={table}
        mine={playerView(game, turn)}
        turn={turn}
        now={now}
        totalSeconds={game.state.settings.answerTimer}
        corner={corner}
        notice={twistNotice(table, locale)}
        onSubmit={(plays) => dispatch({ type: 'submit', playerId: turn, plays })}
        onOpenBlank={() => {
          if (!game.state.round?.blankOpenedBy.includes(turn)) dispatch({ type: 'openBlank', playerId: turn });
        }}
        onSwap={(cardIds) => dispatch({ type: 'swap', playerId: turn, cardIds })}
        onGhush={() => dispatch({ type: 'ghush', playerId: turn })}
      />
    ) : null;
  } else if (table.phase === 'reveal' || table.phase === 'pick') {
    const judge = table.murubbiId;
    body = (
      <JudgeStage
        key={`${round}-judge`}
        locale={locale}
        judge={judge ? playerView(game, judge) : table}
        now={now}
        corner={corner}
        onRevealNext={() => dispatch(judge ? { type: 'revealNext', by: judge } : { type: 'revealNext' })}
        onPick={(answerId) => {
          if (!judge) return;
          dispatch({ type: 'pick', playerId: judge, answerId });
        }}
      />
    );
  } else if (table.phase === 'vote') {
    body = (
      <VoteStage
        key={`${round}-vote`}
        locale={locale}
        table={table}
        voters={game.state.round?.participants.filter((id) => table.players.some((p) => p.id === id && p.status === 'active')) ?? []}
        corner={corner}
        onVote={(playerId, answerId) => dispatch({ type: 'vote', playerId, answerId })}
        onClose={() => dispatch({ type: 'closeVoting' })}
      />
    );
  } else if (table.phase === 'nalish') {
    body = (
      <NalishStage
        key={`${round}-nalish`}
        locale={locale}
        table={table}
        now={now}
        corner={corner}
        onShout={() => {
          // Freeze the 5 seconds while the phone changes hands.
          if (dispatch({ type: 'pause' })) setNalishHold(true);
        }}
        onCancel={() => {
          setNalishHold(false);
          dispatch({ type: 'resume' });
        }}
        onAccuse={(by, accused) => {
          if (dispatchAll([{ type: 'resume' }, { type: 'nalish', playerId: by, accused }])) setNalishHold(false);
        }}
      />
    );
  } else if (table.phase === 'result' || table.phase === 'rishta') {
    body = (
      <ResultStage
        locale={locale}
        table={table}
        corner={corner}
        onRishtaVote={(playerId, vote) => dispatch({ type: 'rishtaVote', playerId, vote })}
        onNext={() => {
          dispatch(table.upcomingMurubbiId ? { type: 'nextRound', by: table.upcomingMurubbiId } : { type: 'nextRound' });
        }}
      />
    );
  } else if (table.phase === 'over') {
    body = (
      <EndStage
        locale={locale}
        table={table}
        onChooseDare={(by, dare) => dispatch({ type: 'chooseDare', playerId: by, dare })}
        onPlayAgain={onPlayAgain}
        onExit={onExit}
      />
    );
  }

  return (
    <View style={styles.fill}>
      <SelfiesProvider value={selfies}>
        <AvatarsFromView players={table.players}>{body}</AvatarsFromView>
      </SelfiesProvider>
      {error ? (
        <View style={styles.toast} pointerEvents="none">
          <SpeechBubble text={L(copy.oops)} tail="top-right" live />
        </View>
      ) : null}
      <Sheet
        visible={menu}
        onClose={() => {
          setMenu(false);
          setLeaving(false);
        }}
        title={L(copy.menu)}
        closeLabel={L(copy.close)}
      >
        {table.phase !== 'over' && !nalishHold ? (
          table.paused === 'host' ? (
            <Key
              label={L(copy.resume)}
              variant="primary"
              onPress={() => {
                dispatch({ type: 'resume' });
                setMenu(false);
              }}
            />
          ) : table.paused === null ? (
            <Key
              label={L(copy.pause)}
              variant="primary"
              onPress={() => {
                dispatch({ type: 'pause' });
                setMenu(false);
              }}
            />
          ) : null
        ) : null}
        {table.phase !== 'over' && !nalishHold ? (
          <Key
            label={L(copy.gmHead)}
            variant="primary"
            onPress={() => {
              setMenu(false);
              setGmOpen(true);
            }}
          />
        ) : null}
        {table.phase !== 'over' ? (
          <Key
            label={L(copy.settingsNextRound)}
            variant="ready"
            onPress={() => {
              setMenu(false);
              setSettingsOpen(true);
            }}
          />
        ) : null}
        {leaving ? (
          <>
            <Text style={styles.sheetText}>{L(copy.leaveSure)}</Text>
            <Key label={L(copy.leaveYes)} variant="start" onPress={onExit} />
          </>
        ) : (
          <Key label={L(copy.leave)} variant="ready" onPress={() => setLeaving(true)} />
        )}
      </Sheet>
      {twistInfo ? (
        <TwistEntrance
          visible={showEntrance}
          kicker={L(copy.twistIncoming)}
          name={L(twistInfo.name)}
          summary={L(twistInfo.summary)}
          explain={!twistsSeen.includes(twistInfo.id)}
          gotIt={L(copy.gotIt)}
          onDone={() => {
            setEntranceDone(twistKey);
            onTwistSeen(twistInfo.id);
          }}
        />
      ) : null}
      <Sheet visible={gmOpen} onClose={() => setGmOpen(false)} closeLabel={L(copy.close)}>
        <GameMasterPanel locale={locale} table={table} dispatch={dispatch} onDone={() => setGmOpen(false)} promptId={game.state.round?.prompt.id ?? null} answerCards={gmOpen ? playedCards(game.state) : []} />
      </Sheet>
      <Sheet visible={settingsOpen} onClose={() => setSettingsOpen(false)} title={L(copy.settingsNextRound)} closeLabel={L(copy.done)}>
        <SettingsPanel
          locale={locale}
          midGame
          settings={mergeSettings(game.state.settings, (game.state.pendingSettings ?? {}) as DeepPartial<MurubbiSettings>)}
          onChange={(patch) => dispatch({ type: 'updateSettings', changes: patch })}
          onPreset={(id) => dispatch({ type: 'preset', id })}
        />
        <Key label={L(copy.done)} variant="primary" onPress={() => setSettingsOpen(false)} />
      </Sheet>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  big: { ...type.title, color: c.paper },
  toast: { position: 'absolute', top: space[6] + space[5], right: space[4], left: space[6] },
  sheetText: { ...type.body, color: c.ink },
});
