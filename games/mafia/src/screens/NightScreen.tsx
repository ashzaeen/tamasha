import type { Locale, PlayerId } from '@tamasha/core';
import { Key, minTap, radius, space, stroke, type } from '@tamasha/ui';
import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { freeTextTasks, ROLE_CATALOG, WILL_MAX, TEAM_NAMES, type MafiaState, type NightResult, type PowerMode } from '../engine';
import {
  callShape,
  canExecute,
  FAKE_PAUSE_MS,
  informResult,
  legalTargets,
  modesLeft,
  needsTwo,
  nightCalls,
  NOTE_MAX,
  recordCall,
  type NightCall,
} from '../flow/night';
import { act } from '../flow/game';
import { callCut, canBlackout, failedPower, loadSheddingOn } from '../flow/loadShedding';
import type { NightAt, NightPlace } from '../flow/place';
import { CLOSE_EYES, DAWN, GO_BACK_TO_SLEEP, WAKE_LINES, WHO_DEFAULT } from '../lines/night';
import { num, s } from '../strings';
import { FreeTextRulings } from './FreeTextRulings';
import { c, ToggleRow } from './parts';
import { useNightAmbient } from './Sounds';

export interface NightScreenProps {
  locale: Locale;
  game: MafiaState;
  /** One seed for the whole night: the dry run for results and the dawn resolution use it. */
  seed: number;
  onGame: (game: MafiaState) => void;
  onDawn: () => void;
  /** Opens the host's Players tool (between calls only). */
  onHostTools?: () => void;
  /** Where the host was when the app closed (Saving and reconnecting). */
  resume?: NightPlace | null;
  /** Called whenever the host moves to another call, so the save can follow. */
  onPlace?: (place: NightPlace) => void;
}

type Stage = { kind: 'intro' } | { kind: 'call'; index: number } | { kind: 'result'; index: number; result: NightResult } | { kind: 'dawn' };

/** Back to where the host was: a result is worked out again from the recorded pick and the night's seed. */
function resumeStage(at: NightAt | undefined, calls: readonly NightCall[], game: MafiaState, seed: number): Stage {
  if (!at) return { kind: 'intro' };
  if (!('index' in at)) return { kind: at.kind };
  if (at.kind === 'call') return { kind: 'call', index: at.index };
  const call = calls[at.index];
  const result = call ? informResult(game, call, seed) : null;
  if (result) return { kind: 'result', index: at.index, result };
  return at.index + 1 < calls.length ? { kind: 'call', index: at.index + 1 } : { kind: 'dawn' };
}

/**
 * The host's night (spec "Screen flows: stage 1" step 5): one role per screen,
 * a large script line, tap a target, Next. A working screen: wall, calm.
 */
export function NightScreen({ locale, game, seed, onGame, onDawn, onHostTools, resume, onPlace }: NightScreenProps) {
  // Spec "Table rulings": an ambient track covers the noise of people moving.
  useNightAmbient();
  const [calls] = useState<readonly NightCall[]>(() => resume?.calls ?? nightCalls(game));
  const [stage, setStage] = useState<Stage>(() => resumeStage(resume?.at, calls, game, seed));
  const [pick, setPick] = useState<PlayerId | null | undefined>(undefined);
  // Second player for two-target roles (Transporter, Mafia Driver, Witch).
  const [second, setSecond] = useState<PlayerId | undefined>(undefined);
  const [fakeReady, setFakeReady] = useState(false);
  // Extras some calls need: a power (Jack of All Trades/Scums, Witch potions), execute or ignite, the Announcer's note.
  const [mode, setMode] = useState<PowerMode | undefined>(undefined);
  const [execute, setExecute] = useState(false);
  const [note, setNote] = useState('');
  // A random load-shedding roll that came up empty: the host sees "lights stay on" for this night.
  const [rolled, setRolled] = useState(false);
  const nightNo = game.phase.kind === 'night' ? game.phase.night : game.nightCount;
  const name = (id: PlayerId) => game.players.find((p) => p.id === id)?.name ?? '';

  const call = stage.kind === 'call' ? calls[stage.index] : undefined;
  // Save where the host is after every move (onPlace is a fresh closure each render, so it is not a dependency).
  const nightNumber = game.phase.kind === 'night' ? game.phase.night : -1;
  const placeRef = useRef(onPlace);
  placeRef.current = onPlace;
  useEffect(() => {
    const at: NightAt = stage.kind === 'intro' || stage.kind === 'dawn' ? { kind: stage.kind } : { kind: stage.kind, index: stage.index };
    placeRef.current?.({ kind: 'night', night: nightNumber, calls, at });
  }, [stage, calls, nightNumber]);
  useEffect(() => {
    if (call?.kind !== 'fake') return;
    setFakeReady(false);
    const t = setTimeout(() => setFakeReady(true), FAKE_PAUSE_MS);
    return () => clearTimeout(t);
  }, [call]);

  const goTo = (index: number) => {
    setPick(undefined);
    setSecond(undefined);
    setMode(undefined);
    setExecute(false);
    setNote('');
    setStage(index < calls.length ? { kind: 'call', index } : { kind: 'dawn' });
  };

  const record = (index: number, c0: NightCall) => {
    let next = game;
    const shape = callShape(c0);
    const target = shape === 'note' || (shape === 'arson' && execute) ? null : (pick ?? null);
    if (c0.kind === 'act' && (pick !== undefined || shape === 'note' || execute)) {
      try {
        next = recordCall(
          game,
          c0,
          {
            target,
            second: target === null ? undefined : second,
            execute: execute && (shape === 'arson' || target !== null),
            mode: target === null ? undefined : (mode ?? modesLeft(game, c0)[0]),
            text: shape === 'note' || (shape === 'forge' && target !== null) ? note : undefined,
          },
          seed,
        );
        onGame(next);
      } catch {
        // The actor left mid-night (host tools): nothing to record.
      }
    }
    const result = target ? informResult(next, c0, seed) : null;
    if (result) {
      setPick(undefined);
      setStage({ kind: 'result', index, result });
    } else goTo(index + 1);
  };

  const header = <Text style={[type.label, styles.muted]}>{`${s.night[locale]} ${num(nightNo, locale)}`}</Text>;

  if (stage.kind === 'intro' || stage.kind === 'dawn') {
    const intro = stage.kind === 'intro';
    return (
      <View style={styles.screen}>
        {header}
        <View style={styles.middle}>
          <Text accessibilityRole="header" style={[type.headline, styles.paper]}>
            {(intro ? CLOSE_EYES : DAWN)[locale]}
          </Text>
          {!intro && <Text style={[type.body, styles.muted]}>{s.sureDawn[locale]}</Text>}
        </View>
        {intro && loadSheddingOn(game) && <Blackout locale={locale} game={game} rolled={rolled} onGame={onGame} onRolled={() => setRolled(true)} seed={seed} />}
        {!intro && freeTextTasks(game).length > 0 && (
          <ScrollView style={styles.rulings} keyboardShouldPersistTaps="handled">
          <FreeTextRulings
            locale={locale}
            game={game}
            dispatch={(a) => {
              try {
                onGame(act(game, a, seed + 2, Date.now()));
              } catch {
                // An empty ruling is refused; the key stays off until there is text.
              }
            }}
          />
          </ScrollView>
        )}
        <Key
          label={intro ? s.next[locale] : s.toDawn[locale]}
          variant={intro ? 'primary' : 'start'}
          onPress={intro ? () => goTo(0) : onDawn}
          disabled={!intro && freeTextTasks(game).length > 0}
        />
        {onHostTools && <Key label={s.hostPlayers[locale]} variant="quiet" onPress={onHostTools} />}
      </View>
    );
  }

  if (stage.kind === 'result') {
    return (
      <View style={styles.screen}>
        {header}
        <View style={styles.middle}>
          <Text style={[type.body, styles.muted]}>{s.signalSilently[locale]}</Text>
          <Text accessibilityRole="header" accessibilityLiveRegion="polite" style={[type.title, styles.paper]}>
            {resultText(stage.result, locale, name)}
          </Text>
          <Text style={[type.body, styles.muted]}>{GO_BACK_TO_SLEEP[locale]}</Text>
        </View>
        <Key label={s.next[locale]} onPress={() => goTo(stage.index + 1)} />
      </View>
    );
  }

  if (!call) return null;
  const roleName = call.custom ? call.custom.name : call.role === 'mafia' ? TEAM_NAMES.mafia : ROLE_CATALOG[call.role].name;
  // A free-text card wakes by its own name (spec "Custom cards").
  const line = call.custom
    ? { bn: s.customWake.bn.replace('{name}', call.custom.name.bn), en: s.customWake.en.replace('{name}', call.custom.name.en) }
    : (WAKE_LINES[call.role] ?? WHO_DEFAULT);
  const two = needsTwo(call);
  const shape = callShape(call);
  const modes = modesLeft(game, call);
  const useMode = mode ?? modes[0];
  const igniting = shape === 'arson' && execute;
  const targets = call.kind === 'act' && !igniting ? legalTargets(game, call, { mode: useMode }) : [];
  const seconds = two && pick ? legalTargets(game, call, { first: pick }) : [];
  const ready = shape === 'note' || igniting || pick === null || (pick !== undefined && (!two || second !== undefined) && (shape !== 'forge' || note.trim() !== ''));

  return (
    <View style={styles.screen}>
      {header}
      <View style={styles.roleTag}>
        <Text style={[type.key, styles.ink]}>{roleName[locale]}</Text>
        {call.kind === 'act' && call.actor && <Text style={[type.label, styles.ink]}>{name(call.actor)}</Text>}
      </View>
      <Text accessibilityRole="header" style={[type.title, styles.paper]}>
        {line[locale]}
      </Text>
      {callCut(game, call) && <Text style={[type.label, styles.warn]}>{s.powerCut[locale]}</Text>}
      {call.custom && <Text style={[type.label, styles.muted]}>{`${s.cardHostOnly[locale]}: ${call.custom.power}`}</Text>}

      {call.kind === 'fake' ? (
        <View style={styles.middle}>
          <Text style={[type.body, styles.muted]}>{s.fakeHint[locale]}</Text>
        </View>
      ) : (
        <ScrollView style={styles.list} contentContainerStyle={styles.grid} keyboardShouldPersistTaps="handled">
          {shape === 'note' && (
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
          {shape === 'modal' && (
            <View style={[styles.grid, styles.full]} accessibilityRole="radiogroup" accessibilityLabel={s.whichPower[locale]}>
              {modes.map((m) => (
                <Chip
                  key={m}
                  label={s[`mode_${m}`][locale]}
                  picked={useMode === m}
                  onPress={() => {
                    setMode(m);
                    setPick(undefined);
                  }}
                />
              ))}
            </View>
          )}
          {shape === 'jail' && canExecute(game, call) && (
            <View style={styles.full}>
              <ToggleRow label={s.executePrisoner[locale]} value={execute} onChange={setExecute} />
            </View>
          )}
          {shape === 'arson' && (
            <View style={styles.full}>
              <ToggleRow
                label={s.igniteAll[locale]}
                value={execute}
                onChange={(v) => {
                  setExecute(v);
                  setPick(undefined);
                }}
              />
            </View>
          )}
          {targets.map((id) => (
            <Chip
              key={id}
              label={name(id)}
              picked={pick === id || second === id}
              onPress={() => {
                if (!two || pick === undefined || pick === null) {
                  setPick(id);
                  setSecond(undefined);
                } else if (id === pick) {
                  setPick(second);
                  setSecond(undefined);
                } else if (seconds.includes(id)) setSecond(id);
              }}
            />
          ))}
          {shape !== 'note' && !igniting && (
            <Chip
              label={s.nobody[locale]}
              picked={pick === null}
              onPress={() => {
                setPick(null);
                setSecond(undefined);
              }}
              dashed
            />
          )}
          {two && <Text style={[type.label, styles.muted, styles.full]}>{s.pickTwo[locale]}</Text>}
          {shape === 'forge' && pick != null && (
            <TextInput
              value={note}
              onChangeText={setNote}
              maxLength={WILL_MAX}
              multiline
              placeholder={s.forgedWill[locale]}
              placeholderTextColor={c.textMuted}
              accessibilityLabel={s.forgedWill[locale]}
              style={[type.body, styles.note]}
            />
          )}
        </ScrollView>
      )}

      {call.kind === 'fake' ? (
        <Key label={fakeReady ? s.next[locale] : s.waitALittle[locale]} onPress={() => goTo(stage.index + 1)} disabled={!fakeReady} />
      ) : (
        <Key label={s.recordPick[locale]} onPress={() => record(stage.index, call)} disabled={!ready} />
      )}
    </View>
  );
}

export function resultText(r: NightResult, locale: Locale, name: (id: PlayerId) => string): string {
  const list = (ids: readonly PlayerId[]) => (ids.length ? ids.map(name).join(', ') : s.noOne[locale]);
  switch (r.kind) {
    case 'detective':
      return `${name(r.target)}: ${(r.reads === 'town' ? s.signalTown : s.signalAntiTown)[locale]}`;
    case 'lookout':
      return `${name(r.target)}. ${s.visitors[locale]} ${list(r.visitors)}`;
    case 'tracker':
      return `${name(r.target)}. ${s.visited[locale]} ${list(r.visited)}`;
    case 'consigliere':
      return `${name(r.target)}. ${s.theirRole[locale]} ${ROLE_CATALOG[r.role].name[locale]}`;
    case 'recruited':
      return locale === 'bn' ? 'তুমি দলে ভিড়ে গেছ।' : 'You joined the cult.';
    case 'jailed':
      return locale === 'bn' ? 'কাল রাতে তোমাকে জেলে রাখা হয়েছিল।' : 'You were locked up tonight.';
  }
}

/**
 * Load-shedding at nightfall (spec "Drama"; Table rulings: random or a host
 * button). Host only: the failed power shows here and on its call, and the
 * host tells the table just "the lights went out".
 */
function Blackout({
  locale,
  game,
  rolled,
  seed,
  onGame,
  onRolled,
}: {
  locale: Locale;
  game: MafiaState;
  rolled: boolean;
  seed: number;
  onGame: (g: MafiaState) => void;
  onRolled: () => void;
}) {
  const failed = failedPower(game);
  const trigger = (random: boolean) => {
    try {
      // Its own seed, so the roll does not line up with the night's other draws.
      const next = act(game, { type: 'trigger-blackout', random }, seed + 1, Date.now());
      onGame(next);
      if (random && next === game) onRolled();
    } catch {
      // Already out or not night: nothing to do.
    }
  };
  return (
    <View style={styles.panel} accessibilityLiveRegion="polite">
      <Text style={[type.label, styles.warn]}>{s.loadShedding[locale]}</Text>
      {failed ? (
        <>
          <Text style={[type.body, styles.paper]}>{s.lightsOut[locale]}</Text>
          <Text style={[type.key, styles.paper]}>{(failed === 'mafia' ? TEAM_NAMES.mafia : ROLE_CATALOG[failed].name)[locale]}</Text>
          <Text style={[type.label, styles.muted]}>{s.lightsOutSay[locale]}</Text>
        </>
      ) : rolled ? (
        <Text style={[type.body, styles.paper]}>{s.lightsStayOn[locale]}</Text>
      ) : canBlackout(game) ? (
        <>
          <Key label={s.rollBlackout[locale]} variant="quiet" onPress={() => trigger(true)} />
          <Key label={s.forceBlackout[locale]} variant="quiet" onPress={() => trigger(false)} />
        </>
      ) : null}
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
  rulings: { flexGrow: 0, maxHeight: '55%' },
  screen: { flex: 1, backgroundColor: c.wall, padding: space[4], gap: space[4] },
  middle: { flex: 1, justifyContent: 'center', gap: space[3] },
  list: { flex: 1 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2], paddingVertical: space[2] },
  paper: { color: c.paper },
  muted: { color: c.textMuted },
  warn: { color: c.marigold },
  ink: { color: c.ink },
  panel: { gap: space[2], padding: space[3], borderRadius: radius.switch, borderWidth: stroke.detail, borderColor: c.paper, borderStyle: 'dashed' },
  roleTag: {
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
  full: { width: '100%' },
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
