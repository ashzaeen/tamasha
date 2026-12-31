import type { Locale, PlayerId } from '@tamasha/core';
import { CoilTimer, colors, HoldKey, Key, minTap, radius, Sheet, space, SpeechBubble, stroke, type } from '@tamasha/ui';
import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { copy, num, roundLabel } from '../copy';
import type { MurubbiView, Play } from '../engine';
import { nameIn } from '../flow/game';
import { secondsLeft } from '../flow/useHostGame';
import { AnswerCard, PromptCard } from '../ui/Cards';
import { Stage } from '../ui/Stage';

const c = colors('blackout');
const MAX_OWN = 140;
const SWAP_MAX = 3;

export interface TurnStageProps {
  locale: Locale;
  /** The host's view (public facts: prompt, Murubbi, whose turn). */
  table: MurubbiView;
  /** The turn player's own view: their hand and moves. */
  mine: MurubbiView;
  turn: PlayerId;
  now: number;
  totalSeconds: number | null;
  corner: React.ReactNode;
  /** Own phones: the hand is always visible, no hold key. */
  holdToSee?: boolean;
  /** Replaces the look-away line (own phones, Murubbi Ashche!). */
  headline?: string;
  /** Label for the play key (Murubbi Ashche! swap). */
  playLabel?: string;
  /** A twist's notice for the table this round. */
  notice?: string | null;
  onSubmit: (plays: Play[]) => void;
  onOpenBlank?: () => void;
  onSwap: (cardIds: string[]) => void;
  onGhush: () => void;
}

/**
 * Spec, "Screen flow (one phone)" steps 2-5: the prompt in large text, the
 * player's name on the hold key, hold to see the hand, tap and confirm.
 * Cards hide on release; the next player's name then shows on the key.
 * Mount with a key per turn so nothing carries over between players.
 */
export function TurnStage({ locale, table, mine, turn, now, totalSeconds, corner, notice, holdToSee = true, headline, playLabel, onSubmit, onOpenBlank, onSwap, onGhush }: TurnStageProps) {
  const L = (t: { bn: string; en: string }) => t[locale];
  const [held, setOpen] = useState(false);
  const open = held || !holdToSee;
  const [plays, setPlays] = useState<Play[]>([]);
  const [blankOpen, setBlankOpen] = useState(false);
  const [ownText, setOwnText] = useState('');
  const [swapOpen, setSwapOpen] = useState(false);
  const [swapPick, setSwapPick] = useState<string[]>([]);
  const you = mine.you;
  const prompt = table.prompt;
  if (!you || !prompt) return null;

  const name = nameIn(table, turn);
  const murubbi = nameIn(table, table.murubbiId);
  // Group vote (spec, "Settings and defaults", Judging): there is no Murubbi.
  const group = table.murubbiId === null;
  const blanks = prompt.blanks;
  const full = plays.length >= blanks;
  const left = secondsLeft(table.deadline, now);
  const ownLeft = you.ownLeft;
  const ownUsedHere = plays.some((p) => 'own' in p);
  const canWrite = (ownLeft === null || ownLeft > 0) && !ownUsedHere;

  const orderOf = (id: string) => {
    const i = plays.findIndex((p) => 'card' in p && p.card === id);
    return i >= 0 ? i : null;
  };
  const toggle = (id: string) => {
    const i = orderOf(id);
    if (i !== null) setPlays(plays.filter((_, j) => j !== i));
    else if (!full) setPlays([...plays, { card: id }]);
    else if (blanks === 1) setPlays([{ card: id }]);
  };
  const openBlank = () => {
    if (!canWrite) return;
    setBlankOpen(true);
    // One phone: opening the blank card adds 30 seconds, once a turn (spec, step 5).
    onOpenBlank?.();
  };
  const useOwn = () => {
    const text = ownText.replace(/\s+/g, ' ').trim();
    if (!text) return;
    setPlays(full ? [...plays.slice(0, blanks - 1), { own: text }] : [...plays, { own: text }]);
    setBlankOpen(false);
  };

  return (
    <Stage
      eyebrow={`${roundLabel(table, locale)} · ${group ? L(copy.groupJudge) : L(copy.murubbiIs(murubbi))}`}
      corner={corner}
      footer={
        <>
          {full ? (
            <Key
              label={playLabel ?? L(blanks === 2 ? copy.playThem : copy.playIt)}
              variant="ready"
              size="wide"
              onPress={() => onSubmit(plays)}
            />
          ) : null}
          {holdToSee ? (
            <HoldKey
              label={L(copy.holdToSee(name))}
              heldLabel={L(copy.heldLabel)}
              accessibilityHint={L(copy.holdHint)}
              onReveal={() => setOpen(true)}
              onHide={() => setOpen(false)}
            />
          ) : null}
        </>
      }
    >
      <View style={styles.topRow}>
        <Text style={styles.look} accessibilityLiveRegion="polite">
          {headline ?? (group ? L(copy.groupPlay) : L(copy.lookAway(murubbi)))}
        </Text>
        {left !== null && totalSeconds ? (
          <CoilTimer
            seconds={left}
            total={Math.max(totalSeconds, left)}
            display={num(left, locale)}
            accessibilityLabel={L(copy.timeLeft(left))}
            size={76}
            paused={table.paused !== null}
          />
        ) : null}
      </View>

      {notice ? <SpeechBubble text={notice} tail="bottom-left" style={styles.notice} /> : null}
      <PromptCard text={prompt.text} />
      {blanks === 2 ? <Text style={styles.hint}>{L(copy.twoBlanks)}</Text> : null}

      <View style={styles.hand}>
        {open ? (
          <>
            {you.hand.map((card, i) => {
              const at = orderOf(card.id);
              return (
                <AnswerCard
                  key={card.id}
                  text={card.text}
                  selected={at !== null}
                  {...(at !== null && blanks === 2 ? { order: num(at + 1, locale) } : {})}
                  onPress={() => toggle(card.id)}
                  enterDelay={i * 40}
                />
              );
            })}
            {plays
              .filter((p): p is { own: string } => 'own' in p)
              .map((p) => (
                <AnswerCard key="own" text={p.own} selected tag={L(copy.blankCard)} tagTone="teal" onPress={() => setPlays(plays.filter((x) => x !== p))} />
              ))}
          </>
        ) : (
          <View style={styles.closed} accessible accessibilityLabel={L(copy.holdHint)}>
            <Text style={styles.closedText}>{L(copy.holdHint)}</Text>
            {plays.length > 0 ? <Text style={styles.picked}>{L(copy.pickedCount(plays.length, blanks))}</Text> : null}
          </View>
        )}
      </View>

      <View style={styles.moves}>
        <Key
          label={canWrite ? `${L(copy.blankCard)} · ${L(copy.blankLeft(ownLeft))}` : L(copy.blankNone)}
          variant="quiet"
          onPress={openBlank}
          disabled={!canWrite}
          style={styles.move}
        />
        {you.canSwap ? <Key label={L(copy.swap)} variant="quiet" onPress={() => setSwapOpen(true)} style={styles.move} /> : null}
        {you.canGhush ? (
          <Key label={L(copy.ghush)} variant="quiet" accessibilityHint={L(copy.ghushHint)} onPress={onGhush} style={styles.move} />
        ) : null}
        {you.bribed ? <Text style={styles.hint}>{L(copy.ghushPaid)}</Text> : null}
      </View>

      <Sheet visible={blankOpen} onClose={() => setBlankOpen(false)} title={L(copy.blankTitle)} closeLabel={L(copy.cancel)}>
        <Text style={styles.sheetHint}>{L(copy.blankBonus)}</Text>
        <TextInput
          value={ownText}
          onChangeText={setOwnText}
          placeholder={L(copy.blankPlaceholder)}
          placeholderTextColor={c.brick}
          accessibilityLabel={L(copy.blankTitle)}
          maxLength={MAX_OWN}
          multiline
          autoFocus
          style={styles.input}
        />
        <Key label={L(copy.blankUse)} variant="ready" onPress={useOwn} disabled={!ownText.trim()} />
      </Sheet>

      <Sheet visible={swapOpen} onClose={() => setSwapOpen(false)} title={L(copy.swapTitle)} closeLabel={L(copy.cancel)}>
        <Text style={styles.sheetHint}>{L(copy.swapOnce)}</Text>
        {you.hand.map((card) => {
          const on = swapPick.includes(card.id);
          return (
            <AnswerCard
              key={card.id}
              text={card.text}
              selected={on}
              disabled={!on && swapPick.length >= SWAP_MAX}
              onPress={() => setSwapPick(on ? swapPick.filter((x) => x !== card.id) : [...swapPick, card.id])}
            />
          );
        })}
        <Key
          label={L(copy.swapDo(swapPick.length))}
          variant="ready"
          disabled={swapPick.length === 0}
          onPress={() => {
            onSwap(swapPick);
            setPlays([]);
            setSwapPick([]);
            setSwapOpen(false);
          }}
        />
      </Sheet>
    </Stage>
  );
}

const styles = StyleSheet.create({
  topRow: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  look: { ...type.title, color: c.paper, flex: 1 },
  hint: { ...type.body, color: c.textMuted },
  notice: { maxWidth: '100%' },
  hand: { gap: space[3] },
  closed: {
    minHeight: 160,
    borderWidth: stroke.detail,
    borderStyle: 'dashed',
    borderColor: c.textMuted,
    borderRadius: radius.card,
    alignItems: 'center',
    justifyContent: 'center',
    padding: space[4],
    gap: space[2],
  },
  closedText: { ...type.body, color: c.textMuted, textAlign: 'center' },
  picked: { ...type.title, color: c.marigold },
  moves: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
  move: { flexGrow: 1 },
  sheetHint: { ...type.body, color: c.ink },
  input: {
    ...type.title,
    minHeight: minTap * 2,
    padding: space[3],
    color: c.ink,
    backgroundColor: c.paperBright,
    borderWidth: stroke.control,
    borderColor: c.ink,
    borderRadius: radius.small,
    textAlignVertical: 'top',
  },
});
