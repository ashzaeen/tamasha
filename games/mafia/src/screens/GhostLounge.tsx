import type { Locale, PlayerId } from '@tamasha/core';
import { Key, minTap, radius, space, stroke, type } from '@tamasha/ui';
import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { LOUNGE_MAX, TEAM_NAMES, type MafiaAction, type MafiaPlayerView } from '../engine';
import { cardLabel } from '../flow/game';
import { REACTION_FACES } from '../lines/reactions';
import { s } from '../strings';
import { c } from './parts';
import { Chip } from './TurnForm';

/**
 * The Ghost Lounge on a dead player's phone (spec "Ghost Lounge"): the dead chat among themselves and
 * bet on who the Mafia are, for bragging rights only. Ghosts see every card only if the host allows it.
 * Nothing here ever reaches the living: only ghosts' views carry the lounge.
 */
export function GhostLounge({ locale, view, send }: { locale: Locale; view: MafiaPlayerView; send: (a: MafiaAction) => Promise<void> }) {
  const lounge = view.me.lounge;
  const [text, setText] = useState('');
  const [failed, setFailed] = useState(false);
  if (!lounge) return null;
  const me = view.me.id;
  const name = (id: PlayerId) => view.players.find((p) => p.id === id)?.name ?? '';
  const myBet = lounge.bets[me] ?? [];
  const living = view.players.filter((p) => p.alive);
  const done = (p: Promise<void>, after?: () => void) => p.then(() => (setFailed(false), after?.()), () => setFailed(true));
  return (
    <View style={styles.panel}>
      <Text accessibilityRole="header" style={[type.title, styles.paper]}>{s.ghostLounge[locale]}</Text>
      <Text style={[type.label, styles.muted]}>{s.ghostLoungeHint[locale]}</Text>

      <View accessibilityLiveRegion="polite" style={styles.log}>
        {lounge.messages.length === 0 && <Text style={[type.label, styles.muted]}>{s.chatEmpty[locale]}</Text>}
        {lounge.messages.slice(-30).map((m, i) => (
          <Text key={i} style={[type.body, m.from === me ? styles.mine : styles.paper]}>
            {`${m.from === me ? s.you[locale] : name(m.from)}: ${m.kind === 'reaction' ? (REACTION_FACES[m.text as keyof typeof REACTION_FACES]?.emoji ?? '') : m.text}`}
          </Text>
        ))}
      </View>
      <TextInput
        value={text}
        onChangeText={setText}
        maxLength={LOUNGE_MAX}
        placeholder={s.chatPlaceholder[locale]}
        placeholderTextColor={c.textMuted}
        accessibilityLabel={s.chatPlaceholder[locale]}
        style={[type.body, styles.input]}
      />
      <Key label={s.chatSend[locale]} variant="quiet" disabled={text.trim() === ''} onPress={() => done(send({ type: 'ghost-chat', from: me, text }), () => setText(''))} />

      <Text style={[type.key, styles.warn]}>{s.ghostBet[locale]}</Text>
      <Text style={[type.label, styles.muted]}>{s.ghostBetHint[locale]}</Text>
      <View style={styles.grid}>
        {living.map((p) => {
          const on = myBet.includes(p.id);
          return (
            <Chip
              key={p.id}
              label={p.name}
              picked={on}
              onPress={() => done(send({ type: 'ghost-bet', from: me, suspects: on ? myBet.filter((x) => x !== p.id) : [...myBet, p.id] }))}
            />
          );
        })}
      </View>

      {view.ghostCards && (
        <>
          <Text style={[type.key, styles.warn]}>{s.allCards[locale]}</Text>
          {view.ghostCards.map((card) => {
            const label = cardLabel(card);
            return <Text key={card.id} style={[type.body, label.team === 'mafia' ? styles.warn : styles.paper]}>{`${name(card.id)}: ${label.name[locale]} · ${TEAM_NAMES[label.team][locale]}`}</Text>;
          })}
        </>
      )}
      {failed && <Text style={[type.label, styles.warn]}>{s.sendFailed[locale]}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { gap: space[2], padding: space[3], borderRadius: radius.switch, borderWidth: stroke.detail, borderColor: c.paper, borderStyle: 'dashed' },
  log: { gap: space[1] },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
  input: { minHeight: minTap, borderWidth: stroke.control, borderColor: c.ink, borderRadius: radius.switch, backgroundColor: c.paper, color: c.ink, paddingHorizontal: space[3] },
  paper: { color: c.paper },
  mine: { color: c.marigold },
  muted: { color: c.textMuted },
  warn: { color: c.marigold },
});
