import type { Locale } from '@tamasha/core';
import { Key, ScoreBoard, space, type } from '@tamasha/ui';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { awards, mafiaEngine, ROLE_CATALOG, TEAM_NAMES, type MafiaPublicView, type MafiaState } from '../engine';
import { standings, type Hangout } from '../flow/hangout';
import { awardTitle } from '../flow/news';
import { num, s } from '../strings';
import { c, PaperCard } from './parts';
import { ReplayScreen } from './ReplayScreen';

/**
 * End of the game (spec "Winning"; "Screen flows: stage 1" step 9): the winner,
 * awards, every card, the scoreboard, story replay and the two next-game keys.
 */
export function EndScreen({
  locale,
  game,
  hangout,
  onNewHangout,
  familyFriendly = true,
  onAgain,
  onPlayers,
}: {
  locale: Locale;
  game: MafiaState;
  /** Running scoreboard across games (spec "Across a hangout"). */
  hangout?: Hangout;
  onNewHangout?: () => void;
  /** Awards follow the Family friendly switch (Table rulings). */
  familyFriendly?: boolean;
  onAgain: () => void;
  onPlayers: () => void;
}) {
  const [replaying, setReplaying] = useState(false);
  const view = mafiaEngine.view(game, { kind: 'public' }) as MafiaPublicView;
  if (replaying) return <ReplayScreen locale={locale} game={game} familyFriendly={familyFriendly} onClose={() => setReplaying(false)} />;
  const outcome = view.outcome;
  const title = !outcome ? s.winTitle : { town: s.winTown, mafia: s.winMafia, 'third-party': s.winThird, draw: s.winDraw }[outcome.result];
  const name = (id: string) => view.players.find((p) => p.id === id)?.name ?? '';
  // Awards read the whole game; the end screen is shown once it is over and every card is public.
  const gameAwards = game.phase.kind === 'over' ? awards(game) : [];
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={[type.label, styles.muted]}>{s.winTitle[locale]}</Text>
      <Text accessibilityRole="header" style={[type.headline, styles.marigold]}>
        {title[locale]}
      </Text>
      {outcome && outcome.winners.length > 0 && (
        <Text style={[type.body, styles.paper]}>{`${s.winners[locale]}: ${outcome.winners.map(name).join(', ')}`}</Text>
      )}
      {gameAwards.length > 0 && (
        <PaperCard tone="marigold">
          <Text style={[type.label, styles.ink]}>{s.awards[locale]}</Text>
          {gameAwards.map((a) => (
            <View key={a.id} style={styles.row}>
              <Text style={[type.body, styles.ink, styles.grow]}>{awardTitle(a.id, familyFriendly, locale)}</Text>
              <Text style={[type.body, styles.ink]}>{name(a.player)}</Text>
            </View>
          ))}
        </PaperCard>
      )}
      <PaperCard>
        <Text style={[type.label, styles.ink]}>{s.allCards[locale]}</Text>
        {(view.recap ?? []).map((r) => {
          const card = ROLE_CATALOG[r.role];
          const alive = view.players.find((p) => p.id === r.id)?.alive;
          return (
            <View key={r.id} style={styles.row}>
              <Text style={[type.body, styles.ink, styles.grow, !alive && styles.dead]}>{name(r.id)}</Text>
              <Text
                style={[type.body, card.team === 'mafia' ? styles.sindoor : styles.ink]}
              >{`${card.name[locale]} · ${TEAM_NAMES[card.team][locale]}`}</Text>
            </View>
          );
        })}
      </PaperCard>
      {hangout && hangout.games > 0 && (
        <>
          <ScoreBoard
            title={s.scoreTitle[locale]}
            rows={standings(hangout).map((r) => ({ ...r, display: num(r.score, locale) }))}
            rowLabel={(r) => `${r.name}, ${num(r.score, locale)} ${s.points[locale]}`}
          />
          {onNewHangout && <Key label={s.newHangout[locale]} variant="quiet" onPress={onNewHangout} />}
        </>
      )}
      <Key label={s.replay[locale]} onPress={() => setReplaying(true)} />
      <Key label={s.sameAgain[locale]} variant="start" onPress={onAgain} />
      <Key label={s.backToPlayers[locale]} variant="quiet" onPress={onPlayers} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: c.night },
  content: { padding: space[4], gap: space[4], paddingBottom: space[6] },
  paper: { color: c.paper },
  muted: { color: c.textMuted },
  marigold: { color: c.marigold },
  ink: { color: c.ink },
  sindoor: { color: c.sindoor },
  grow: { flex: 1 },
  dead: { textDecorationLine: 'line-through' },
  row: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
});
