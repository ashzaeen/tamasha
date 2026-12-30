import type { Locale, PlayerId } from '@tamasha/core';
import { Key, minTap, radius, space, stroke, type } from '@tamasha/ui';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { dayEndsAt, mafiaEngine, pendingActors, type MafiaAction, type MafiaPlayerView, type MafiaState } from '../engine';
import { autopilot, stepKey } from '../flow/autopilot';
import { s } from '../strings';
import { c } from './parts';
import { PlayerPhone } from './PlayerPhone';

/**
 * Everyone's phones with the app narrating (spec "Modes"; "Everyone's phones and app narrator"): the
 * creator plays on this phone like everyone else and sees only their own view. The phone also moves the
 * game on by itself (flow/autopilot.ts), and the creator may pause it, force a slow night on, or remove
 * a player who left (Creator controls). This phone holds the full game, but never shows it.
 */
export function CreatorScreen({ locale, game, me, dispatch }: { locale: Locale; game: MafiaState; me: PlayerId; dispatch: (a: MafiaAction) => void }) {
  const [paused, setPaused] = useState<number | null>(null);
  const [tools, setTools] = useState(false);
  const [removing, setRemoving] = useState<PlayerId | null>(null);
  const [tick, setTick] = useState(0);
  // When the game entered its current step, for the verdict and after-vote pauses.
  const since = useRef({ key: stepKey(game), at: Date.now() });
  if (since.current.key !== stepKey(game)) since.current = { key: stepKey(game), at: Date.now() };

  useEffect(() => {
    if (paused !== null) return;
    const move = autopilot(game, Date.now(), since.current.at);
    if (move.kind === 'act') return void dispatch(move.action);
    if (move.kind === 'wait') {
      const t = setTimeout(() => setTick((n) => n + 1), Math.max(50, move.until - Date.now()));
      return () => clearTimeout(t);
    }
  }, [game, paused, tick, dispatch]);

  const view = mafiaEngine.view(game, { kind: 'player', playerId: me }) as MafiaPlayerView;
  const name = (id: PlayerId) => game.players.find((p) => p.id === id)?.name ?? '';
  const resume = () => {
    // The discussion clock does not run while paused.
    const endsAt = dayEndsAt(game);
    if (paused !== null && endsAt !== null) dispatch({ type: 'set-day-timer', endsAt: endsAt + (Date.now() - paused) });
    // A fresh window for the step the game was in (a Proxy's chance is not used up by the pause).
    since.current = { key: stepKey(game), at: Date.now() };
    setPaused(null);
  };
  const stalled = game.phase.kind === 'night' && pendingActors(game).length > 0;

  return (
    <View style={styles.fill}>
      <View style={styles.bar}>
        {paused !== null && <Text style={[type.key, styles.warn]}>{s.gamePaused[locale]}</Text>}
        <View style={styles.row}>
          <View style={styles.grow}>
            <Key label={(paused === null ? s.pauseGame : s.resumeGame)[locale]} variant="quiet" onPress={paused === null ? () => setPaused(Date.now()) : resume} />
          </View>
          <View style={styles.grow}>
            <Key label={s.creatorTools[locale]} variant="quiet" onPress={() => setTools((t) => !t)} />
          </View>
        </View>
        {tools && (
          <View style={styles.tools}>
            {stalled && (
              <>
                <Text style={[type.label, styles.muted]}>{s.forceHint[locale]}</Text>
                <Key label={s.forceMorning[locale]} variant="quiet" onPress={() => dispatch({ type: 'force-end-night' })} />
              </>
            )}
            <Text style={[type.label, styles.muted]}>{s.removeHint[locale]}</Text>
            <View style={styles.chips}>
              {game.players
                .filter((p) => p.alive && p.id !== me)
                .map((p) =>
                  removing === p.id ? (
                    <View key={p.id} style={styles.row}>
                      <View style={styles.grow}>
                        <Key label={s.cancel[locale]} variant="quiet" onPress={() => setRemoving(null)} />
                      </View>
                      <View style={styles.grow}>
                        <Key
                          label={`${s.removePlayer[locale]}: ${name(p.id)}`}
                          onPress={() => {
                            dispatch({ type: 'host-eliminate', player: p.id });
                            setRemoving(null);
                          }}
                        />
                      </View>
                    </View>
                  ) : (
                    <Key key={p.id} label={p.name} variant="quiet" onPress={() => setRemoving(p.id)} />
                  ),
                )}
            </View>
          </View>
        )}
      </View>
      <View style={styles.fill}>
        <PlayerPhone
          locale={locale}
          view={view}
          send={async (a) => {
            dispatch(a);
          }}
        />
      </View>
    </View>
  );
}

/** The creator's name before the room opens: they play too (spec "Modes": app narrator). */
export function CreatorNameScreen({ locale, name, onName, onBack, onNext }: { locale: Locale; name: string; onName: (n: string) => void; onBack: () => void; onNext: () => void }) {
  return (
    <View style={[styles.fill, styles.centre]}>
      <Text accessibilityRole="header" style={[type.title, styles.paper]}>
        {s.creatorName[locale]}
      </Text>
      <Text style={[type.body, styles.muted]}>{s.creatorNameHint[locale]}</Text>
      <TextInput value={name} onChangeText={onName} maxLength={20} autoFocus accessibilityLabel={s.creatorName[locale]} style={[type.body, styles.input]} onSubmitEditing={() => name.trim() && onNext()} />
      <Key label={s.next[locale]} disabled={name.trim() === ''} onPress={onNext} />
      <Key label={s.back[locale]} variant="quiet" onPress={onBack} />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: c.wall },
  centre: { flex: 1, padding: space[4], gap: space[4], justifyContent: 'center', width: '100%', maxWidth: 560, alignSelf: 'center' },
  input: { minHeight: minTap, borderWidth: stroke.control, borderColor: c.ink, borderRadius: radius.switch, backgroundColor: c.paper, color: c.ink, paddingHorizontal: space[3] },
  paper: { color: c.paper },
  bar: { gap: space[2], padding: space[3], backgroundColor: c.night, borderBottomWidth: stroke.detail, borderColor: c.marigold },
  tools: { gap: space[2] },
  row: { flexDirection: 'row', gap: space[3] },
  grow: { flex: 1 },
  chips: { gap: space[2] },
  muted: { color: c.textMuted },
  warn: { color: c.marigold },
});
