import type { Locale, PlayerId } from '@tamasha/core';
import { Key, space, type } from '@tamasha/ui';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { MafiaState } from '../engine';
import { act } from '../flow/game';
import { canBlackout } from '../flow/loadShedding';
import { actTurn, beginTurn, endTurn, holder, startNarratedNight, startResults, tonightsResults, type NarratedNight } from '../flow/narrator';
import { dawn } from '../flow/night';
import type { NarratedPlace } from '../flow/place';
import { NARRATOR } from '../lines/narrator';
import { num, s } from '../strings';
import { resultText } from './NightScreen';
import { c } from './parts';
import { decoyFor, TurnForm, useMinTurn } from './TurnForm';
import { useNightAmbient } from './Sounds';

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
  // Spec "Table rulings": an ambient track covers the noise of the phone going round.
  useNightAmbient();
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
  const seatIndex = game.players.findIndex((p) => p.id === who);
  return (
    <TurnForm
      locale={locale}
      who={who}
      turn={turn}
      decoy={decoyFor(night, seatIndex)}
      header={header}
      name={name}
      onSubmit={(actions) => {
        let next = game;
        try {
          for (const a of actions) next = act(next, a, 0, Date.now());
        } catch {
          return false;
        }
        if (next !== game) onGame(next);
        onDone();
        return true;
      }}
    />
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

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: c.wall, padding: space[4], gap: space[3] },
  middle: { flex: 1, justifyContent: 'center', gap: space[3] },
  paper: { color: c.paper },
  muted: { color: c.textMuted },
});
