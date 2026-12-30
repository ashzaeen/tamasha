import type { Locale, PlayerId } from '@tamasha/core';
import { Key, minTap, radius, space, stroke, type } from '@tamasha/ui';
import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { NOTE_MAX, ROLE_CATALOG, TEAM_NAMES, type MafiaState, type PowerMode } from '../engine';
import { act } from '../flow/game';
import { canBlackout } from '../flow/loadShedding';
import { actTurn, beginTurn, endTurn, holder, MIN_TURN_MS, startNarratedNight, startResults, tonightsResults, type NarratedNight } from '../flow/narrator';
import { dawn } from '../flow/night';
import type { NarratedPlace } from '../flow/place';
import { DECOY_QUESTIONS, NARRATOR } from '../lines/narrator';
import { num, s } from '../strings';
import { resultText } from './NightScreen';
import { c, ToggleRow } from './parts';

export interface NarratedNightScreenProps {
  locale: Locale;
  game: MafiaState;
  /** One seed for the whole night, as with a human host. */
  seed: number;
  onGame: (game: MafiaState) => void;
  /** The night resolved and everyone has seen their results: show the morning. */
  onDawn: (resolved: MafiaState) => void;
  /** Where the phone was when the app closed (Saving and reconnecting). */
  resume?: NarratedPlace | null;
  /** Called after every move, so the save can follow. */
  onPlace?: (place: NarratedPlace) => void;
}

type Stage = { kind: NarratedPlace['stage'] };

/**
 * One phone, app narrator (spec "Night": each living player takes a private
 * turn; players without powers answer a decoy question). The phone goes round
 * twice: once to act, once to see what each player learned. A working screen:
 * wall, calm, and every turn looks and lasts the same.
 */
export function NarratedNightScreen({ locale, game, seed, onGame, onDawn, resume, onPlace }: NarratedNightScreenProps) {
  const [night, setNight] = useState<NarratedNight>(() => resume?.narrated ?? startNarratedNight(game));
  const [stage, setStage] = useState<Stage>(() => ({ kind: resume?.stage ?? 'intro' }));
  // The resolved game, held back until the results round is over. The save keeps the night unresolved,
  // so a resume past dawn works it out again from the same seed.
  const [resolved, setResolved] = useState<MafiaState | null>(() =>
    resume && (resume.narrated.round === 'results' || resume.stage === 'morning') ? dawn(game, seed, Date.now()) : null,
  );
  const nightNo = game.phase.kind === 'night' ? game.phase.night : game.nightCount;
  const placeRef = useRef(onPlace);
  placeRef.current = onPlace;
  useEffect(() => {
    placeRef.current?.({ kind: 'narrated', night: nightNo, stage: stage.kind, narrated: night });
  }, [night, stage, nightNo]);
  const shown = resolved ?? game;
  const name = (id: PlayerId) => shown.players.find((p) => p.id === id)?.name ?? '';
  const header = <Text style={[type.label, styles.muted]}>{`${s.night[locale]} ${num(nightNo, locale)}`}</Text>;

  const finishTurn = () => {
    const r = endTurn(night);
    if (!r.done) return setNight(r.night);
    if (night.round === 'act') setStage({ kind: 'put-down' });
    else setStage({ kind: 'morning' });
  };

  if (stage.kind !== 'round') {
    const text = { intro: NARRATOR.nightFalls, 'put-down': NARRATOR.putDown, morning: NARRATOR.morning }[stage.kind];
    const next = () => {
      if (stage.kind === 'intro') {
        // Load-shedding with no host: the trigger is always the random roll (Table rulings: load-shedding trigger).
        if (canBlackout(game)) {
          const out = act(game, { type: 'trigger-blackout', random: true }, seed + 1, Date.now());
          if (out !== game) onGame(out);
        }
        return setStage({ kind: 'round' });
      }
      if (stage.kind === 'put-down') {
        setResolved(dawn(game, seed, Date.now()));
        setNight(startResults(night));
        return setStage({ kind: 'round' });
      }
      onDawn(resolved ?? game);
    };
    return (
      <View style={styles.screen}>
        {header}
        <View style={styles.middle}>
          <Text accessibilityRole="header" style={[type.headline, styles.paper]}>
            {text[locale]}
          </Text>
          {stage.kind === 'put-down' && <Text style={[type.body, styles.muted]}>{NARRATOR.resultsRound[locale]}</Text>}
        </View>
        <Key label={s.next[locale]} variant={stage.kind === 'morning' ? 'start' : 'primary'} onPress={next} />
      </View>
    );
  }

  const who = holder(night);
  if (!who) return null;

  if (night.stage === 'pass') {
    // Same screen for everyone: just the name. Nothing on it tells a role.
    return (
      <View style={styles.screen}>
        {header}
        <View style={styles.middle}>
          <Text style={[type.body, styles.muted]}>{s.passTo[locale]}</Text>
          <Text accessibilityRole="header" style={[type.headline, styles.paper]} numberOfLines={1} adjustsFontSizeToFit>
            {name(who)}
          </Text>
        </View>
        <Key label={`${s.itsMe[locale]}: ${name(who)}`} onPress={() => setNight(beginTurn(night))} />
      </View>
    );
  }

  return night.round === 'act' ? (
    <ActTurnView key={`act-${who}`} locale={locale} game={game} who={who} night={nightNo} header={header} name={name} onGame={onGame} onDone={finishTurn} />
  ) : (
    <ResultsTurnView key={`res-${who}`} locale={locale} game={shown} narrated={night} who={who} header={header} name={name} onDone={finishTurn} />
  );
}

/** Keys unlock only after the minimum turn time, so a quick turn gives nothing away. */
function useMinTurn(): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setReady(true), MIN_TURN_MS);
    return () => clearTimeout(t);
  }, []);
  return ready;
}

function ActTurnView({
  locale,
  game,
  who,
  night,
  header,
  name,
  onGame,
  onDone,
}: {
  locale: Locale;
  game: MafiaState;
  who: PlayerId;
  night: number;
  header: React.ReactNode;
  name: (id: PlayerId) => string;
  onGame: (g: MafiaState) => void;
  onDone: () => void;
}) {
  const turn = actTurn(game, who);
  const timeUp = useMinTurn();
  const [pick, setPick] = useState<PlayerId | null | undefined>(undefined);
  const [second, setSecond] = useState<PlayerId | undefined>(undefined);
  const [mode, setMode] = useState<PowerMode | undefined>(turn.power?.modes[0]);
  const [execute, setExecute] = useState(false);
  const [note, setNote] = useState('');
  const [teamPick, setTeamPick] = useState<PlayerId | null | undefined>(turn.mafia?.myPick);
  const [error, setError] = useState(false);
  const power = turn.power;
  const real = power?.kind === 'act';
  const card = ROLE_CATALOG[turn.role];
  const seatIndex = game.players.findIndex((p) => p.id === who);
  const decoy = DECOY_QUESTIONS[(night + seatIndex) % DECOY_QUESTIONS.length]!;

  const igniting = real && power.canExecute && turn.role === 'arsonist' && execute;
  const powerReady =
    !power ||
    (power.text === 'note' ? true : igniting || pick === null || (pick !== undefined && (!power.needsSecond || second !== undefined)));
  const ready = timeUp && powerReady && (!turn.mafia || teamPick !== undefined);

  const submit = () => {
    let next = game;
    try {
      if (real) {
        const target = power.text === 'note' || igniting ? null : (pick ?? null);
        next = act(
          next,
          {
            type: 'phone-night-action',
            from: who,
            target,
            second: target === null ? undefined : second,
            execute: execute || undefined,
            mode: target === null ? undefined : mode,
            text: power.text === 'note' ? note : undefined,
          },
          0,
          Date.now(),
        );
      }
      if (turn.mafia && teamPick !== undefined) next = act(next, { type: 'phone-mafia-pick', from: who, target: teamPick }, 0, Date.now());
    } catch {
      // An illegal pair (say, a second target the power refuses): ask again.
      setError(true);
      return;
    }
    if (next !== game) onGame(next);
    onDone();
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
                {power.modes.map((m) => (
                  <Chip key={m} label={s[`mode_${m}`][locale]} picked={mode === m} onPress={() => setMode(m)} />
                ))}
              </View>
            )}
            {real && power.canExecute && (
              <ToggleRow label={(turn.role === 'arsonist' ? s.igniteAll : s.executePrisoner)[locale]} value={execute} onChange={setExecute} />
            )}
            {real && power.text === 'note' && (
              <TextInput
                value={note}
                onChangeText={setNote}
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
                    picked={pick === id || second === id}
                    onPress={() => {
                      setError(false);
                      if (!power.needsSecond || pick === undefined || pick === null || pick === id) {
                        setPick(id);
                        setSecond(undefined);
                      } else setSecond(id);
                    }}
                  />
                ))}
                {real && <Chip label={s.nobody[locale]} dashed picked={pick === null} onPress={() => (setPick(null), setSecond(undefined))} />}
              </View>
            )}
          </>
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
                <Chip key={id} label={name(id)} picked={teamPick === id} onPress={() => setTeamPick(id)} />
              ))}
              <Chip label={s.nobody[locale]} dashed picked={teamPick === null} onPress={() => setTeamPick(null)} />
            </View>
          </>
        )}
        {error && <Text style={[type.label, styles.warn]}>{s.pickAgain[locale]}</Text>}
      </ScrollView>
      <Key label={timeUp ? s.done[locale] : s.waitALittle[locale]} onPress={submit} disabled={!ready} />
    </View>
  );
}

function ResultsTurnView({
  locale,
  game,
  narrated,
  who,
  header,
  name,
  onDone,
}: {
  locale: Locale;
  game: MafiaState;
  narrated: NarratedNight;
  who: PlayerId;
  header: React.ReactNode;
  name: (id: PlayerId) => string;
  onDone: () => void;
}) {
  const timeUp = useMinTurn();
  const results = tonightsResults(game, narrated, who);
  return (
    <View style={styles.screen}>
      {header}
      <View style={styles.middle}>
        {results.length ? (
          results.map((r, i) => (
            <Text key={i} accessibilityRole="header" style={[type.title, styles.paper]}>
              {resultText(r, locale, name)}
            </Text>
          ))
        ) : (
          <Text accessibilityRole="header" style={[type.title, styles.paper]}>
            {NARRATOR.nothing[locale]}
          </Text>
        )}
      </View>
      <Key label={timeUp ? s.done[locale] : s.waitALittle[locale]} onPress={onDone} disabled={!timeUp} />
    </View>
  );
}

function Chip({ label, picked, onPress, dashed }: { label: string; picked: boolean; onPress: () => void; dashed?: boolean }) {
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
  middle: { flex: 1, justifyContent: 'center', gap: space[3] },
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
