import type { Locale, LocalizedText, PlayerId } from '@tamasha/core';
import { Key, minTap, radius, space, stroke, type } from '@tamasha/ui';
import { useEffect, useState, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { NOTE_MAX, ROLE_CATALOG, WILL_MAX, TEAM_NAMES, type MafiaAction, type PowerMode } from '../engine';
import { MIN_TURN_MS, turnActions, turnReady, type ActTurn, type TurnChoice } from '../flow/narrator';
import { DECOY_QUESTIONS, NARRATOR } from '../lines/narrator';
import { num, s } from '../strings';
import { c, ToggleRow } from './parts';

/** The decoy question for a seat on a night: fixed, so a resumed turn asks the same. */
export function decoyFor(night: number, seat: number): LocalizedText {
  return DECOY_QUESTIONS[(Math.max(0, night) + Math.max(0, seat)) % DECOY_QUESTIONS.length]!;
}

/** Keys unlock only after the minimum turn time, so a quick turn gives nothing away. */
export function useMinTurn(): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setReady(true), MIN_TURN_MS);
    return () => clearTimeout(t);
  }, []);
  return ready;
}

/**
 * One player's night turn (spec "Player screens": Night; "Night": decoy
 * question). The same layout for every card: the holder's card tag, a question,
 * a list of names. Built from the holder's own view only. `onSubmit` returns
 * false when the engine refused the pick, so the player can pick again.
 */
export function TurnForm({
  locale,
  who,
  turn,
  decoy,
  header,
  name,
  onSubmit,
}: {
  locale: Locale;
  /** The player holding the phone: every action is sent as theirs. */
  who: PlayerId;
  turn: ActTurn;
  decoy: LocalizedText;
  header?: ReactNode;
  name: (id: PlayerId) => string;
  onSubmit: (actions: MafiaAction[]) => boolean | Promise<boolean>;
}) {
  const timeUp = useMinTurn();
  const power = turn.power;
  const real = power?.kind === 'act';
  const [choice, setChoice] = useState<TurnChoice>({ mode: power?.modes[0], teamPick: turn.mafia?.myPick });
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  const set = (patch: Partial<TurnChoice>) => {
    setError(false);
    setChoice((c0) => ({ ...c0, ...patch }));
  };
  const card = ROLE_CATALOG[turn.role];
  const igniting = real && turn.role === 'arsonist' && power.canExecute && !!choice.execute;
  const ready = timeUp && !busy && turnReady(turn, choice);
  const submit = async () => {
    setBusy(true);
    const ok = await onSubmit(turnActions(who, turn, choice));
    setBusy(false);
    if (!ok) setError(true);
  };

  return (
    <View style={styles.screen}>
      {header}
      <View style={styles.cardTag}>
        <Text style={[type.key, styles.ink]}>{card.name[locale]}</Text>
        <Text style={[type.label, styles.ink]}>{TEAM_NAMES[card.team][locale]}</Text>
      </View>
      {turn.teammates.length > 0 && <Text style={[type.label, styles.muted]}>{`${s.teammates[locale]}: ${turn.teammates.map(name).join(', ')}`}</Text>}
      <ScrollView style={styles.list} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {power && (
          <>
            <Text accessibilityRole="header" style={[type.title, styles.paper]}>
              {(real ? NARRATOR.yourPower : decoy)[locale]}
            </Text>
            {real && power.modes.length > 1 && (
              <View style={styles.grid} accessibilityRole="radiogroup" accessibilityLabel={s.whichPower[locale]}>
                {power.modes.map((m: PowerMode) => (
                  <Chip key={m} label={s[`mode_${m}`][locale]} picked={choice.mode === m} onPress={() => set({ mode: m })} />
                ))}
              </View>
            )}
            {real && power.canExecute && (
              <ToggleRow label={(turn.role === 'arsonist' ? s.igniteAll : s.executePrisoner)[locale]} value={!!choice.execute} onChange={(v) => set({ execute: v })} />
            )}
            {real && power.text === 'note' && (
              <TextInput
                value={choice.note ?? ''}
                onChangeText={(note) => set({ note })}
                maxLength={NOTE_MAX}
                multiline
                placeholder={s.notePlaceholder[locale]}
                placeholderTextColor={c.textMuted}
                accessibilityLabel={s.notePlaceholder[locale]}
                style={[type.body, styles.note]}
              />
            )}
            {!igniting && power.text !== 'note' && (
              <View style={styles.grid}>
                {power.targets.map((id) => (
                  <Chip
                    key={id}
                    label={name(id)}
                    picked={choice.pick === id || choice.second === id}
                    onPress={() => {
                      if (!power.needsSecond || choice.pick == null || choice.pick === id) set({ pick: id, second: undefined });
                      else set({ second: id });
                    }}
                  />
                ))}
                {real && <Chip label={s.nobody[locale]} dashed picked={choice.pick === null} onPress={() => set({ pick: null, second: undefined })} />}
              </View>
            )}
          </>
        )}
        {real && power?.text === 'will' && choice.pick != null && (
          // Mafia table, Forger: the will that will be shown for this player if they die tonight.
          <TextInput
            value={choice.note ?? ''}
            onChangeText={(note) => set({ note })}
            maxLength={WILL_MAX}
            multiline
            placeholder={s.forgedWill[locale]}
            placeholderTextColor={c.textMuted}
            accessibilityLabel={s.forgedWill[locale]}
            style={[type.body, styles.note]}
          />
        )}
        {turn.mafia && (
          <>
            <Text style={[type.key, styles.warn]}>{NARRATOR.teamPick[locale]}</Text>
            {turn.livePicks.length > 0 && (
              <Text style={[type.label, styles.muted]}>
                {`${NARRATOR.teamSoFar[locale]}: ${turn.livePicks.map((l) => `${name(l.target)} (${num(l.votes, locale)})`).join(', ')}`}
              </Text>
            )}
            <View style={styles.grid}>
              {turn.mafia.targets.map((id) => (
                <Chip key={id} label={name(id)} picked={choice.teamPick === id} onPress={() => set({ teamPick: id })} />
              ))}
              <Chip label={s.nobody[locale]} dashed picked={choice.teamPick === null} onPress={() => set({ teamPick: null })} />
            </View>
          </>
        )}
        {error && <Text style={[type.label, styles.warn]}>{s.pickAgain[locale]}</Text>}
      </ScrollView>
      <Key label={timeUp ? s.done[locale] : s.waitALittle[locale]} onPress={submit} disabled={!ready} />
    </View>
  );
}

export function Chip({ label, picked, onPress, dashed }: { label: string; picked: boolean; onPress: () => void; dashed?: boolean }) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: picked }}
      accessibilityLabel={label}
      onPress={onPress}
      style={[styles.chip, picked ? styles.chipOn : styles.chipOff, dashed && !picked ? styles.dashed : null]}
    >
      <Text style={[type.body, { color: picked ? c.ink : c.paper }]} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: c.wall, padding: space[4], gap: space[3] },
  list: { flex: 1 },
  content: { gap: space[3], paddingVertical: space[2] },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
  paper: { color: c.paper },
  muted: { color: c.textMuted },
  warn: { color: c.marigold },
  ink: { color: c.ink },
  cardTag: {
    alignSelf: 'flex-start',
    backgroundColor: c.paper,
    borderColor: c.ink,
    borderWidth: stroke.control,
    borderRadius: radius.small,
    paddingHorizontal: space[3],
    paddingVertical: space[1],
  },
  chip: {
    minHeight: minTap,
    minWidth: minTap * 2,
    paddingHorizontal: space[4],
    borderRadius: radius.switch,
    borderWidth: stroke.control,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chipOn: { backgroundColor: c.marigold, borderColor: c.ink },
  chipOff: { borderColor: c.paper },
  dashed: { borderStyle: 'dashed' },
  note: {
    width: '100%',
    minHeight: minTap * 2,
    borderWidth: stroke.control,
    borderColor: c.ink,
    borderRadius: radius.switch,
    backgroundColor: c.paper,
    color: c.ink,
    padding: space[3],
    textAlignVertical: 'top',
  },
});
