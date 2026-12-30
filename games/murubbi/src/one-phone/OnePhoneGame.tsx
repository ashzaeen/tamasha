import type { Locale } from '@tamasha/core';
import { colors, IconKey, Key, Sheet, space, SpeechBubble, type } from '@tamasha/ui';
import { useEffect, useState, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { copy } from '../copy';
import { playerView, viewFor, type HostGame } from '../flow/game';
import { useHostGame } from '../flow/useHostGame';
import { Stage } from '../ui/Stage';
import { EndStage } from './EndStage';
import { JudgeStage } from './JudgeStage';
import { NalishStage } from './NalishStage';
import { ResultStage } from './ResultStage';
import { TurnStage } from './TurnStage';

const c = colors('blackout');

export interface OnePhoneGameProps {
  locale: Locale;
  initial: HostGame;
  onPlayAgain: () => void;
  onExit: () => void;
}

/**
 * Spec, "Screen flow (one phone)": one phone passed around the room. The
 * phone holds the full state; each screen shows only what the person holding
 * it may see: the turn player's own view while they pick, the Murubbi's view
 * while judging, the public view otherwise.
 */
export function OnePhoneGame({ locale, initial, onPlayAgain, onExit }: OnePhoneGameProps) {
  const L = (t: { bn: string; en: string }) => t[locale];
  const { game, dispatch, dispatchAll, error, clearError, now } = useHostGame(initial);
  const [menu, setMenu] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [nalishHold, setNalishHold] = useState(false);
  const table = viewFor(game, { kind: 'host' });
  const round = table.roundNumber;

  // Errors fade on their own after a few seconds.
  useEffect(() => {
    if (!error) return;
    const id = setTimeout(clearError, 3500);
    return () => clearTimeout(id);
  }, [error, clearError]);

  const corner = <IconKey icon="settings" accessibilityLabel={L(copy.menu)} onPress={() => setMenu(true)} tone="dark" />;

  let body: ReactNode;
  if (table.paused && !nalishHold) {
    body = (
      <Stage
        eyebrow={L(copy.round(round))}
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
        onSubmit={(plays) => dispatch({ type: 'submit', playerId: turn, plays })}
        onOpenBlank={() => {
          if (!game.state.round?.blankOpenedBy.includes(turn)) dispatch({ type: 'openBlank', playerId: turn });
        }}
        onSwap={(cardIds) => dispatch({ type: 'swap', playerId: turn, cardIds })}
        onGhush={() => dispatch({ type: 'ghush', playerId: turn })}
      />
    ) : null;
  } else if ((table.phase === 'reveal' || table.phase === 'pick') && table.murubbiId) {
    const judge = table.murubbiId;
    body = (
      <JudgeStage
        key={`${round}-judge`}
        locale={locale}
        judge={playerView(game, judge)}
        now={now}
        corner={corner}
        onRevealNext={() => dispatch({ type: 'revealNext', by: judge })}
        onPick={(answerId) => {
          setPickedId(answerId);
          dispatch({ type: 'pick', playerId: judge, answerId });
        }}
      />
    );
  } else if (table.phase === 'nalish') {
    body = (
      <NalishStage
        key={`${round}-nalish`}
        locale={locale}
        table={table}
        pickedId={pickedId}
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
        onNext={() => {
          setPickedId(null);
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
  } else {
    // Group vote on one phone lands in Phase 2 of the backlog; until then the host closes voting.
    body = (
      <Stage
        eyebrow={L(copy.round(round))}
        corner={corner}
        footer={<Key label={L(copy.nextRoundPlain)} variant="primary" size="wide" onPress={() => dispatch({ type: 'closeVoting' })} />}
      >
        <Text style={styles.big}>{L(copy.answersIn(table.answerCount))}</Text>
      </Stage>
    );
  }

  return (
    <View style={styles.fill}>
      {body}
      {error ? (
        <View style={styles.toast} pointerEvents="none">
          <SpeechBubble text={`${L(copy.oops)} ${error}`} tail="top-right" live />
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
        {leaving ? (
          <>
            <Text style={styles.sheetText}>{L(copy.leaveSure)}</Text>
            <Key label={L(copy.leaveYes)} variant="start" onPress={onExit} />
          </>
        ) : (
          <Key label={L(copy.leave)} variant="ready" onPress={() => setLeaving(true)} />
        )}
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
