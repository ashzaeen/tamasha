import type { Locale, PlayerId } from '@tamasha/core';
import { Key, minTap, radius, space, stroke, type } from '@tamasha/ui';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { TEAM_NAMES, type MafiaAction, type MafiaState } from '../engine';
import { markersFor, MARKERS, NOTE_MAX, setNote, toggleTag, type HostNotes, type Marker } from '../flow/notes';
import { nightLog } from '../flow/replay';
import { cardLabel } from '../flow/game';
import { s } from '../strings';
import { c, PaperCard } from './parts';
import { SoundsBoard } from './Sounds';

/**
 * Host screens: Players, Notes and Markers (spec "Host mode"). A grid of names
 * with their markers; tap one to see the card, write a note, tag them, then
 * eliminate or revive (each asks once to confirm and can be undone). Below, the
 * automatic night-by-night log. Host only: shown after the PIN, never on the
 * table-safe screens.
 */
export function HostPlayersScreen({
  locale,
  game,
  dispatch,
  onClose,
  onRoleHelp,
  notes,
  onNotes,
}: {
  locale: Locale;
  game: MafiaState;
  dispatch: (a: MafiaAction) => void;
  onClose: () => void;
  onRoleHelp?: () => void;
  notes: HostNotes;
  onNotes: (n: HostNotes) => void;
}) {
  const [open, setOpen] = useState<PlayerId | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [showLog, setShowLog] = useState(false);
  const picked = game.players.find((p) => p.id === open);
  const markerName = (m: Marker) => s[`marker_${m}`][locale];

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={[type.label, styles.warn]}>{s.hostOnly[locale]}</Text>
      <Text accessibilityRole="header" style={[type.title, styles.paper]}>{s.hostPlayers[locale]}</Text>
      <View style={styles.grid}>
        {game.players.map((p) => (
          <Pressable
            key={p.id}
            accessibilityRole="button"
            accessibilityLabel={[p.name, ...(p.alive ? [] : [s.dead[locale]]), ...markersFor(game, notes, p.id).map(markerName)].join(', ')}
            accessibilityState={{ selected: p.id === open }}
            onPress={() => {
              setOpen(p.id === open ? null : p.id);
              setConfirm(false);
            }}
            style={[styles.cell, p.id === open && styles.cellOpen, !p.alive && styles.cellDead]}
          >
            <Text style={[type.body, p.id === open ? styles.ink : styles.paper, !p.alive && styles.strike]} numberOfLines={1}>{p.name}</Text>
            {markersFor(game, notes, p.id).length > 0 && (
              <Text style={[type.label, p.id === open ? styles.ink : styles.warn]} numberOfLines={2}>
                {markersFor(game, notes, p.id).map(markerName).join(' · ')}
              </Text>
            )}
          </Pressable>
        ))}
      </View>

      {picked && (
        <PaperCard>
          <Text style={[type.title, styles.ink]}>{picked.name}</Text>
          <Text style={[type.body, cardLabel(picked).team === 'mafia' ? styles.sindoor : styles.ink]}>
            {`${cardLabel(picked).name[locale]} · ${TEAM_NAMES[cardLabel(picked).team][locale]}`}
          </Text>
          <Text style={[type.label, styles.ink]}>{s.markers[locale]}</Text>
          <View style={styles.grid}>
            {MARKERS.map((m) => {
              const on = (notes.tags[picked.id] ?? []).includes(m);
              return (
                <Pressable
                  key={m}
                  accessibilityRole="switch"
                  accessibilityState={{ checked: on }}
                  accessibilityLabel={markerName(m)}
                  onPress={() => onNotes(toggleTag(notes, picked.id, m))}
                  style={[styles.tag, on && styles.tagOn]}
                >
                  <Text style={[type.label, on ? styles.paper : styles.ink]}>{markerName(m)}</Text>
                </Pressable>
              );
            })}
          </View>
          <TextInput
            key={picked.id}
            defaultValue={notes.notes[picked.id] ?? ''}
            onChangeText={(text) => onNotes(setNote(notes, picked.id, text))}
            placeholder={s.hostNotePlaceholder[locale]}
            placeholderTextColor={c.textMuted}
            accessibilityLabel={`${s.note[locale]}: ${picked.name}`}
            maxLength={NOTE_MAX}
            multiline
            style={[type.body, styles.input]}
          />
          {confirm ? (
            <>
              <Text style={[type.body, styles.ink]}>{s.sureEliminate[locale]}</Text>
              <Key
                label={picked.alive ? s.eliminate[locale] : s.revive[locale]}
                variant={picked.alive ? 'start' : 'ready'}
                onPress={() => {
                  dispatch(picked.alive ? { type: 'host-eliminate', player: picked.id } : { type: 'host-revive', player: picked.id });
                  setConfirm(false);
                }}
              />
            </>
          ) : (
            // Filled keys only: a quiet key is paper on paper here and would vanish.
            <Key label={picked.alive ? s.eliminate[locale] : s.revive[locale]} variant={picked.alive ? 'start' : 'ready'} onPress={() => setConfirm(true)} />
          )}
        </PaperCard>
      )}

      <Key label={showLog ? s.hideNightLog[locale] : s.nightLog[locale]} variant="quiet" onPress={() => setShowLog(!showLog)} />
      {showLog &&
        (game.nights.length === 0 ? (
          <Text style={[type.body, styles.muted]}>{s.nightLogEmpty[locale]}</Text>
        ) : (
          nightLog(game, locale).map((page) => (
            <PaperCard key={page.title}>
              <Text style={[type.title, styles.ink]}>{page.title}</Text>
              {page.lines.map((line, k) => (
                <Text key={k} style={[type.body, styles.ink]}>{line}</Text>
              ))}
            </PaperCard>
          ))
        ))}
      <Key label={s.undo[locale]} variant="quiet" onPress={() => dispatch({ type: 'undo' })} />
      <SoundsBoard locale={locale} />
      {onRoleHelp && <Key label={s.roleHelp[locale]} variant="quiet" onPress={onRoleHelp} />}
      <Key label={s.close[locale]} onPress={onClose} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: c.skyNear },
  content: { padding: space[4], gap: space[3], paddingBottom: space[6] },
  paper: { color: c.paper },
  warn: { color: c.marigold },
  ink: { color: c.ink },
  sindoor: { color: c.sindoor },
  strike: { textDecorationLine: 'line-through' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
  cell: { minHeight: minTap, minWidth: minTap * 2, maxWidth: minTap * 4, paddingHorizontal: space[3], paddingVertical: space[1], borderRadius: radius.small, borderWidth: stroke.detail, borderColor: c.paper, justifyContent: 'center' },
  cellOpen: { backgroundColor: c.paper, borderColor: c.ink },
  cellDead: { opacity: 0.6, borderStyle: 'dashed' },
  muted: { color: c.textMuted },
  tag: { minHeight: minTap, paddingHorizontal: space[3], borderRadius: radius.round, borderWidth: stroke.detail, borderColor: c.ink, justifyContent: 'center' },
  tagOn: { backgroundColor: c.ink },
  input: { minHeight: minTap * 2, padding: space[3], borderRadius: radius.small, borderWidth: stroke.detail, borderColor: c.ink, color: c.ink, textAlignVertical: 'top' },
});
