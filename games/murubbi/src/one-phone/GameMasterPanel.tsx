import type { Locale, PlayerId } from '@tamasha/core';
import { Chip, colors, Key, space, type } from '@tamasha/ui';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { copy, num } from '../copy';
import { TWIST_IDS, TWISTS, type MurubbiAction, type MurubbiView } from '../engine';

const c = colors('blackout');

export interface GameMasterPanelProps {
  locale: Locale;
  table: MurubbiView;
  /** Returns whether the engine took it. */
  dispatch: (action: MurubbiAction) => boolean;
  onDone: () => void;
  /** One phone: the current prompt's card id, so it can be removed for good. */
  promptId?: string | null;
  /** Host side: deck cards played this round, face up (see playedCards). */
  answerCards?: readonly { id: string; text: string }[];
}

const EXTEND_MS = 30_000;

/**
 * Spec, "Play modes and round flow": the game master can skip prompts, extend
 * the timer, restart a round, adjust scores and end the game. Sits on a paper Sheet.
 */
export function GameMasterPanel({ locale, table, dispatch, onDone, promptId, answerCards = [] }: GameMasterPanelProps) {
  const L = (t: { bn: string; en: string }) => t[locale];
  const [ending, setEnding] = useState(false);
  const [removed, setRemoved] = useState<readonly string[]>([]);
  const inRound = table.phase !== 'result' && table.phase !== 'rishta' && table.phase !== 'over';
  const act = (a: MurubbiAction) => {
    if (dispatch(a)) onDone();
  };
  return (
    <View style={styles.panel}>
      <Text accessibilityRole="header" style={styles.head}>
        {L(copy.gmHead)}
      </Text>
      <View style={styles.keys}>
        {inRound ? <Key label={L(copy.skipPrompt)} variant="primary" onPress={() => act({ type: 'skipPrompt' })} style={styles.key} /> : null}
        {table.deadline !== null ? (
          <Key label={L(copy.extendTimer)} variant="primary" onPress={() => act({ type: 'extendTimer', ms: EXTEND_MS })} style={styles.key} />
        ) : null}
        {inRound ? <Key label={L(copy.restartRound)} variant="primary" onPress={() => act({ type: 'restartRound' })} style={styles.key} /> : null}
        {inRound && promptId ? (
          <Key
            label={L(copy.removePrompt)}
            variant="primary"
            onPress={() => {
              // Spec, "Cards and decks": the host can remove any card. Skip first, so the old prompt sits in the discard pile when it is removed.
              if (dispatch({ type: 'skipPrompt' })) act({ type: 'removeCard', cardId: promptId });
            }}
            style={styles.key}
          />
        ) : null}
      </View>

      {table.phase === 'submitting' && !table.twist && table.suddenDeath === null && table.players.every((p) => !p.answered) ? (
        <>
          <Text accessibilityRole="header" style={styles.head}>
            {L(copy.fireTwist)}
          </Text>
          <Text style={styles.body}>{L(copy.fireTwistHint)}</Text>
          <View style={styles.keys}>
            {TWIST_IDS.filter((id) => (table.mode === 'one-phone' ? TWISTS[id].onePhone : true) && (table.murubbiId !== null || TWISTS[id].groupVote)).map((id) => (
              <Chip key={id} label={L(TWISTS[id].name)} selected={false} onPress={() => act({ type: 'fireTwist', twist: id })} />
            ))}
          </View>
        </>
      ) : null}

      {answerCards.length > 0 ? (
        <>
          <Text accessibilityRole="header" style={styles.head}>
            {L(copy.removeAnswersHead)}
          </Text>
          <Text style={styles.body}>{L(copy.removeAnswersHint)}</Text>
          <View style={styles.keys}>
            {answerCards.map((card) => {
              const gone = removed.includes(card.id);
              return (
                <Chip
                  key={card.id}
                  label={gone ? `${card.text} · ${L(copy.removed)}` : card.text}
                  accessibilityLabel={L(copy.removeCard(card.text))}
                  selected={gone}
                  disabled={gone}
                  onPress={() => {
                    if (dispatch({ type: 'removeCard', cardId: card.id })) setRemoved((r) => [...r, card.id]);
                  }}
                />
              );
            })}
          </View>
        </>
      ) : null}

      <Text accessibilityRole="header" style={styles.head}>
        {L(copy.adjustHead)}
      </Text>
      {table.players
        .filter((p) => p.status !== 'left')
        .map((p) => (
          <View key={p.id} style={styles.row}>
            <Text style={styles.name} numberOfLines={1}>
              {p.name}
            </Text>
            <Chip label="−" accessibilityLabel={L(copy.minusOne(p.name))} selected={false} onPress={() => dispatch({ type: 'adjustScore', playerId: p.id as PlayerId, delta: -1 })} />
            <Text style={styles.score}>{num(p.score, locale)}</Text>
            <Chip label="+" accessibilityLabel={L(copy.plusOne(p.name))} selected onPress={() => dispatch({ type: 'adjustScore', playerId: p.id as PlayerId, delta: 1 })} />
          </View>
        ))}

      {ending ? (
        <>
          <Text style={styles.body}>{L(copy.endGameSure)}</Text>
          <Key label={L(copy.endGameYes)} variant="start" onPress={() => act({ type: 'endGame' })} />
        </>
      ) : (
        <Key label={L(copy.endGame)} variant="start" onPress={() => setEnding(true)} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { gap: space[3] },
  head: { ...type.title, color: c.sindoor },
  keys: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
  key: { flexGrow: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  name: { ...type.title, color: c.ink, flex: 1 },
  score: { ...type.title, color: c.ink, minWidth: space[5], textAlign: 'center' },
  body: { ...type.body, color: c.ink },
});
