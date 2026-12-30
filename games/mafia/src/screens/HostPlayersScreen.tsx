import type { Locale, PlayerId } from '@tamasha/core';
import { Key, minTap, radius, space, stroke, type } from '@tamasha/ui';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ROLE_CATALOG, TEAM_NAMES, type MafiaAction, type MafiaState } from '../engine';
import { s } from '../strings';
import { c, PaperCard } from './parts';

/**
 * Host screens: Players (spec "Host mode"). A grid of names; tap one to see the
 * card, then eliminate or revive. Each asks once to confirm and can be undone.
 * Host only: shown after the PIN, never on the table-safe screens.
 */
export function HostPlayersScreen({ locale, game, dispatch, onClose, onRoleHelp }: { locale: Locale; game: MafiaState; dispatch: (a: MafiaAction) => void; onClose: () => void; onRoleHelp?: () => void }) {
  const [open, setOpen] = useState<PlayerId | null>(null);
  const [confirm, setConfirm] = useState(false);
  const picked = game.players.find((p) => p.id === open);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={[type.label, styles.warn]}>{s.hostOnly[locale]}</Text>
      <Text accessibilityRole="header" style={[type.title, styles.paper]}>{s.hostPlayers[locale]}</Text>
      <View style={styles.grid}>
        {game.players.map((p) => (
          <Pressable
            key={p.id}
            accessibilityRole="button"
            accessibilityLabel={`${p.name}${p.alive ? '' : `, ${s.dead[locale]}`}`}
            accessibilityState={{ selected: p.id === open }}
            onPress={() => {
              setOpen(p.id === open ? null : p.id);
              setConfirm(false);
            }}
            style={[styles.cell, p.id === open && styles.cellOpen, !p.alive && styles.cellDead]}
          >
            <Text style={[type.body, p.id === open ? styles.ink : styles.paper, !p.alive && styles.strike]} numberOfLines={1}>{p.name}</Text>
          </Pressable>
        ))}
      </View>

      {picked && (
        <PaperCard>
          <Text style={[type.title, styles.ink]}>{picked.name}</Text>
          <Text style={[type.body, ROLE_CATALOG[picked.role].team === 'mafia' ? styles.sindoor : styles.ink]}>
            {`${ROLE_CATALOG[picked.role].name[locale]} · ${TEAM_NAMES[ROLE_CATALOG[picked.role].team][locale]}`}
          </Text>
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

      <Key label={s.undo[locale]} variant="quiet" onPress={() => dispatch({ type: 'undo' })} />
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
  cell: { minHeight: minTap, minWidth: minTap * 2, paddingHorizontal: space[3], borderRadius: radius.small, borderWidth: stroke.detail, borderColor: c.paper, justifyContent: 'center' },
  cellOpen: { backgroundColor: c.paper, borderColor: c.ink },
  cellDead: { opacity: 0.6, borderStyle: 'dashed' },
});
