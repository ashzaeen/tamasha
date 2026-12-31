import type { Locale, PlayerId } from '@tamasha/core';
import { imageShareSupported, Key, minTap, radius, shareViewAsImage, space, stroke, type } from '@tamasha/ui';
import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type HostInstance } from 'react-native';
import { dayEndsAt, liveVoteView, ROLE_CATALOG, votingAllowedToday, voteReadyToday, type MafiaAction, type MafiaState, type RoleId } from '../engine';
import { clock, dayMarks, morningNews, proxyFor, revealedCard, secondsLeft, unrevealedMayors, voteFacts } from '../flow/day';
import { canSilentDay, isSilentDay, loadSheddingOn, silentDayRolls } from '../flow/loadShedding';
import { headlineText } from '../flow/news';
import type { DayPlace } from '../flow/place';
import { MASTHEAD } from '../lines/news';
import { num, s } from '../strings';
import { c, PaperCard } from './parts';
import { useTimeUpAlarm } from './Sounds';

/** Last words: a short timer for the voted-out player (Table rulings: Last words). */
export const LAST_WORDS_SECONDS = 30;

export interface DayScreenProps {
  locale: Locale;
  game: MafiaState;
  dispatch: (action: MafiaAction) => void;
  /** Opens the host's Players tool. */
  onHostTools?: () => void;
  /** Starting Family friendly value from home (DECISIONS #27); headlines follow it. */
  familyFriendly?: boolean;
  /** Where the host was when the app closed: headlines read and the timer (Saving and reconnecting). */
  resume?: DayPlace | null;
  onPlace?: (place: DayPlace) => void;
  /** The app narrates on one phone: the whole table sees this screen, so nothing host-only shows. */
  narrated?: boolean;
  /** Everyone's phones: players vote on their own phones; the host watches the count and ends the vote (Host screens: Day). */
  phones?: boolean;
}

/** Ticks once a second while mounted; the clock is read here, never inside the engine. */
export function useNow(active: boolean): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [active]);
  return now;
}

/**
 * Day on one phone with a host (spec "Day"; "Screen flows: stage 1" steps 6-8):
 * morning news one headline at a time, then a table-safe discussion screen,
 * then the host taps who is out.
 */
export function DayScreen({ locale, game, dispatch, onHostTools, familyFriendly = true, resume, onPlace, narrated = false, phones = false }: DayScreenProps) {
  const [headline, setHeadline] = useState(resume?.headline ?? 0);
  const paperRef = useRef<HostInstance>(null);
  // The discussion timer's end; kept across a resume (Saving and reconnecting).
  const [endsAt, setEndsAt] = useState<number | null>(resume?.endsAt ?? null);
  const dayNumber = game.phase.kind === 'day' ? game.phase.day : -1;
  const placeRef = useRef(onPlace);
  placeRef.current = onPlace;
  useEffect(() => {
    placeRef.current?.({ kind: 'day', day: dayNumber, headline, endsAt });
  }, [dayNumber, headline, endsAt]);
  const news = morningNews(game);
  const step = game.phase.kind === 'day' ? game.phase.step : null;
  const dayNo = game.phase.kind === 'day' ? game.phase.day : game.dayCount;
  const name = (id: PlayerId) => game.players.find((p) => p.id === id)?.name ?? '';
  const roleName = (r: string | null) => (r ? ROLE_CATALOG[r as RoleId].name[locale] : null);

  if (!step) return null;
  const tag = <Text style={[type.label, styles.muted]}>{`${s.day[locale]} ${num(dayNo, locale)}`}</Text>;

  // 1. Morning newspaper: the host taps through one headline at a time.
  if (step.kind === 'discussion' && headline < news.length) {
    const h = news[headline]!;
    const last = headline === news.length - 1;
    return (
      <View style={styles.screen}>
        <Text style={[type.label, styles.muted]}>{s.morning[locale]}</Text>
        <View style={styles.middle}>
          {/* Drawn whole for "Share the paper" (DECISIONS #34): public news only, on this phone. */}
          <View ref={paperRef} collapsable={false}>
            <PaperCard>
              <View style={styles.masthead}>
                <Text style={[type.title, styles.ink]}>{MASTHEAD[locale]}</Text>
                <Text style={[type.label, styles.ink]}>{`${s.edition[locale]} ${num(game.nightCount, locale)} · ${num(headline + 1, locale)}/${num(news.length, locale)}`}</Text>
              </View>
              <Text accessibilityRole="header" style={[type.title, styles.ink]}>
                {headlineText(h, headline, game.nightCount, familyFriendly, locale)}
              </Text>
              {h.kind === 'death' && h.revealed && <Text style={[type.body, styles.ink]}>{`${s.wasCard[locale]} ${roleName(h.revealed)}`}</Text>}
              {h.kind === 'death' && h.will && <Text style={[type.body, styles.ink]}>{`${s.willLabel[locale]}: “${h.will}”`}</Text>}
            </PaperCard>
          </View>
        </View>
        {imageShareSupported && <Key label={s.sharePaper[locale]} variant="quiet" onPress={() => shareViewAsImage(paperRef, { dialogTitle: MASTHEAD[locale] }).catch(() => {})} />}
        <Key label={last ? s.toDay[locale] : s.nextHeadline[locale]} onPress={() => setHeadline(headline + 1)} />
      </View>
    );
  }

  if (step.kind === 'discussion')
    return <Discussion locale={locale} game={game} dispatch={dispatch} tag={tag} onHostTools={onHostTools} endsAt={endsAt} onEndsAt={setEndsAt} phones={phones} />;

  // 4. The vote: the group counts hands and the host taps who is out, or nobody.
  if (step.kind === 'voting') {
    const facts = voteFacts(game);
    const candidates = step.candidates ?? game.players.filter((p) => p.alive).map((p) => p.id);
    const mayors = unrevealedMayors(game);
    return (
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        {tag}
        <Text accessibilityRole="header" style={[type.title, styles.paper]}>{s.voteTitle[locale]}</Text>
        <Text style={[type.body, styles.muted]}>
          {game.settings.houseRules.votesNeeded === 'majority' ? `${s.votesNeeded[locale]}: ${num(facts.majority, locale)}` : s.mostVotes[locale]}
        </Text>
        {facts.extra.filter((x) => !(narrated && x.secret)).map((x) => (
          <Text key={x.player} style={[type.label, styles.warn]}>
            {`${name(x.player)} ${s.countsAs[locale]} ${num(x.weight, locale)}${x.secret ? ` ${s.secretly[locale]}` : ''}`}
          </Text>
        ))}
        {facts.barred.map((b) => (
          <Text key={b.player} style={[type.label, styles.warn]}>
            {`${name(b.player)}: ${s.cannotVote[locale]} (${s[`mark_${b.mark}`][locale]})`}
          </Text>
        ))}
        {phones ? (
          <PhoneVotes locale={locale} game={game} candidates={candidates} name={name} onClose={() => dispatch({ type: 'close-vote' })} />
        ) : (
          <View style={styles.grid}>
            {candidates.map((id) => (
              <Tap key={id} label={name(id)} onPress={() => dispatch({ type: 'vote-out', target: id })} />
            ))}
            <Tap label={s.nobody[locale]} dashed onPress={() => dispatch({ type: 'vote-out', target: null })} />
          </View>
        )}
        {narrated
          ? // The table sees this screen: the Mayor claims it out loud, and the key names nobody.
            // It shows whenever the deck has a Mayor, so its presence says nothing about who is left.
            (game.deck.mayor ?? 0) > 0 && (
              <Key label={s.mayorRevealsSelf[locale]} variant="ready" onPress={() => mayors[0] && dispatch({ type: 'reveal-mayor', player: mayors[0] })} />
            )
          : mayors.map((id) => (
              <Key key={id} label={`${s.mayorReveals[locale]}: ${name(id)}`} variant="ready" onPress={() => dispatch({ type: 'reveal-mayor', player: id })} />
            ))}
        <Key label={s.undo[locale]} variant="quiet" onPress={() => dispatch({ type: 'undo' })} />
      </ScrollView>
    );
  }

  // 5. Verdict: the Proxy may step in openly before the card is shown. Every vote-out passes here, so the table learns nothing.
  if (step.kind === 'verdict') {
    const proxy = proxyFor(game, step.accused);
    return (
      <View style={styles.screen}>
        {tag}
        <View style={styles.middle}>
          <Text accessibilityRole="header" style={[type.headline, styles.paper]}>{name(step.accused)}</Text>
          <Text style={[type.body, styles.muted]}>{s.proxyAsk[locale]}</Text>
        </View>
        {narrated
          ? // Shown whenever the deck has a Proxy, so the key itself gives nothing away; the Proxy says it out loud.
            (game.deck.proxy ?? 0) > 0 && <Key label={s.proxyStepsIn[locale]} variant="ready" onPress={() => proxy && dispatch({ type: 'proxy-step-in', proxy })} />
          : proxy && <Key label={`${s.proxySteps[locale]}: ${name(proxy)}`} variant="ready" onPress={() => dispatch({ type: 'proxy-step-in', proxy })} />}
        <Key label={proxy && !narrated ? s.noProxy[locale] : s.confirmOut[locale]} variant="start" onPress={() => dispatch({ type: 'confirm-vote-out' })} />
        <Key label={s.undo[locale]} variant="quiet" onPress={() => dispatch({ type: 'undo' })} />
      </View>
    );
  }

  // After the vote: last words, card if the house rules show it, then night.
  return <AfterVote locale={locale} game={game} dispatch={dispatch} tag={tag} eliminated={step.eliminated} lastWords={step.lastWords} name={name} roleName={roleName} />;
}

function Discussion({
  locale,
  game,
  dispatch,
  tag,
  onHostTools,
  endsAt: savedEndsAt,
  onEndsAt: setEndsAt,
  phones = false,
}: DayScreenProps & { tag: React.ReactNode; endsAt: number | null; onEndsAt: (t: number) => void }) {
  // The timer starts when talk starts; a resumed day keeps its saved end.
  const [startedEnd] = useState(() => Date.now() + game.settings.houseRules.discussionMinutes * 60_000);
  const endsAt = savedEndsAt ?? startedEnd;
  useEffect(() => {
    if (savedEndsAt === null) setEndsAt(startedEnd);
  }, [savedEndsAt, startedEnd, setEndsAt]);
  const now = useNow(true);
  const left = secondsLeft(endsAt, now);
  useTimeUpAlarm(left);
  // Everyone's phones: every phone counts down to the same end (set-day-timer).
  const shared = dayEndsAt(game);
  useEffect(() => {
    if (phones && votingStep(game) === 'discussion' && shared !== endsAt) dispatch({ type: 'set-day-timer', endsAt });
  }, [phones, endsAt, shared, game, dispatch]);
  const canVote = votingAllowedToday(game);
  const alive = game.players.filter((p) => p.alive);
  const marks = dayMarks(game);
  // A random Silent Day that came up empty (Table rulings: load-shedding trigger, random or a host button).
  const [noSilent, setNoSilent] = useState(false);
  const silent = isSilentDay(game);
  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
      {tag}
      {silent && (
        <View style={styles.silent} accessibilityLiveRegion="polite">
          <Text style={[type.key, styles.ink]}>{s.silentDay[locale]}</Text>
        </View>
      )}
      <View style={styles.timer} accessibilityLiveRegion="polite">
        <Text style={[type.logo, left === 0 ? styles.warn : styles.paper]}>{left === 0 ? s.timeUp[locale] : clockText(left, locale)}</Text>
      </View>
      <Key label={s.addMinute[locale]} variant="quiet" onPress={() => setEndsAt(Math.max(endsAt, Date.now()) + 60_000)} />
      <Text style={[type.label, styles.muted]}>{`${s.alive[locale]} (${num(alive.length, locale)})`}</Text>
      <View style={styles.grid}>
        {alive.map((p) => (
          <View key={p.id} style={styles.aliveChip}>
            <Text style={[type.body, styles.paper]}>{p.name}</Text>
            {marks[p.id] && <Text style={[type.label, styles.warn]}>{s[`mark_${marks[p.id]!}`][locale]}</Text>}
          </View>
        ))}
      </View>
      {phones && canVote && (
        // Everyone's phones, "Early vote": the vote opens by itself once most of the living are ready.
        <Text style={[type.label, styles.muted]}>{`${s.readyToVoteCount[locale]}: ${num(voteReadyToday(game).length, locale)}/${num(alive.length, locale)}`}</Text>
      )}
      {canVote ? (
        <Key label={s.startVote[locale]} onPress={() => dispatch({ type: 'start-vote' })} />
      ) : (
        <>
          <Text style={[type.body, styles.muted]}>{s.talkOnly[locale]}</Text>
          <Key label={s.endDay[locale]} onPress={() => dispatch({ type: 'end-day' })} />
        </>
      )}
      {loadSheddingOn(game) && !silent && (
        <View style={styles.panel}>
          <Text style={[type.label, styles.warn]}>{s.loadShedding[locale]}</Text>
          {noSilent ? (
            <Text style={[type.body, styles.paper]}>{s.noSilentDay[locale]}</Text>
          ) : (
            canSilentDay(game) && (
              <>
                {/* The roll is read here, on the host phone, never inside the engine. */}
                <Key label={s.rollSilentDay[locale]} variant="quiet" onPress={() => (silentDayRolls(Math.random()) ? dispatch({ type: 'trigger-silent-day' }) : setNoSilent(true))} />
                <Key label={s.forceSilentDay[locale]} variant="quiet" onPress={() => dispatch({ type: 'trigger-silent-day' })} />
              </>
            )
          )}
        </View>
      )}
      {onHostTools && <Key label={s.hostPlayers[locale]} variant="quiet" onPress={onHostTools} />}
    </ScrollView>
  );
}

/** The live count as votes arrive from phones: each name with its count and voters, who has not voted, and the host's end key (spec "Voting"; "Player screens": Vote). */
function PhoneVotes({ locale, game, candidates, name, onClose }: { locale: Locale; game: MafiaState; candidates: readonly PlayerId[]; name: (id: PlayerId) => string; onClose: () => void }) {
  const live = liveVoteView(game);
  const abstained = live.votes.filter((v) => v.choice === null).map((v) => name(v.voter));
  return (
    <View style={styles.panel} accessibilityLiveRegion="polite">
      {candidates.map((id) => {
        const voters = live.votes.filter((v) => v.choice === id).map((v) => name(v.voter));
        return (
          <View key={id} style={styles.voteRow}>
            <Text style={[type.key, styles.paper]}>{`${name(id)} · ${num(live.counts[id] ?? 0, locale)}`}</Text>
            {voters.length > 0 && <Text style={[type.label, styles.muted]}>{voters.join(', ')}</Text>}
          </View>
        );
      })}
      {abstained.length > 0 && <Text style={[type.label, styles.muted]}>{`${s.nobody[locale]}: ${abstained.join(', ')}`}</Text>}
      <Text style={[type.label, live.waiting.length ? styles.warn : styles.muted]}>
        {live.waiting.length ? `${s.notVotedYet[locale]}: ${live.waiting.map(name).join(', ')}` : s.allVoted[locale]}
      </Text>
      <Key label={s.closeVote[locale]} variant="start" onPress={onClose} />
    </View>
  );
}

/** The current day step's kind, or null outside the day. */
function votingStep(game: MafiaState): string | null {
  return game.phase.kind === 'day' ? game.phase.step.kind : null;
}

export function clockText(seconds: number, locale: Locale): string {
  const t = clock(seconds);
  return locale === 'bn' ? t.replace(/\d/g, (d) => num(Number(d), 'bn')) : t;
}

function AfterVote({
  locale,
  game,
  dispatch,
  tag,
  eliminated,
  lastWords,
  name,
  roleName,
}: DayScreenProps & { tag: React.ReactNode; eliminated: PlayerId | null; lastWords: PlayerId | null; name: (id: PlayerId) => string; roleName: (r: string | null) => string | null }) {
  const [endsAt] = useState(() => Date.now() + LAST_WORDS_SECONDS * 1000);
  const now = useNow(!!lastWords);
  const left = secondsLeft(endsAt, now);
  useTimeUpAlarm(left, !!lastWords);
  const card = eliminated ? roleName(revealedCard(game, eliminated)) : null;
  return (
    <View style={styles.screen}>
      {tag}
      <View style={styles.middle}>
        {eliminated ? (
          <PaperCard>
            <Text accessibilityRole="header" style={[type.headline, styles.ink]}>{name(eliminated)}</Text>
            <Text style={[type.title, styles.ink]}>{s.isOut[locale]}</Text>
            {card && <Text style={[type.body, styles.ink]}>{`${s.wasCard[locale]} ${card}`}</Text>}
          </PaperCard>
        ) : (
          <Text accessibilityRole="header" style={[type.title, styles.paper]}>{s.nobodyOut[locale]}</Text>
        )}
        {lastWords && (
          <View style={styles.timer} accessibilityLiveRegion="polite">
            <Text style={[type.label, styles.muted]}>{s.lastWords[locale]}</Text>
            <Text style={[type.headline, left === 0 ? styles.warn : styles.paper]}>{left === 0 ? s.timeUp[locale] : clockText(left, locale)}</Text>
          </View>
        )}
      </View>
      <Key label={s.endDay[locale]} onPress={() => dispatch({ type: 'end-day' })} />
      <Key label={s.undo[locale]} variant="quiet" onPress={() => dispatch({ type: 'undo' })} />
    </View>
  );
}

function Tap({ label, onPress, dashed }: { label: string; onPress: () => void; dashed?: boolean }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [styles.tap, dashed && styles.dashed, { transform: [{ translateY: pressed ? 3 : 0 }] }]}>
      <Text style={[type.key, styles.paper]} numberOfLines={1}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: c.wall, padding: space[4], gap: space[3] },
  scroll: { flex: 1, backgroundColor: c.wall },
  content: { padding: space[4], gap: space[3], paddingBottom: space[6] },
  middle: { flex: 1, justifyContent: 'center', gap: space[4] },
  paper: { color: c.paper },
  muted: { color: c.textMuted },
  warn: { color: c.marigold },
  ink: { color: c.ink },
  timer: { alignItems: 'center', paddingVertical: space[3] },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
  aliveChip: { minHeight: minTap, paddingHorizontal: space[3], borderRadius: radius.round, borderWidth: stroke.detail, borderColor: c.paper, justifyContent: 'center' },
  tap: { minHeight: minTap + space[3], minWidth: minTap * 2, paddingHorizontal: space[4], borderRadius: radius.switch, borderWidth: stroke.control, borderColor: c.paper, justifyContent: 'center', alignItems: 'center' },
  dashed: { borderStyle: 'dashed' },
  silent: { backgroundColor: c.marigold, borderColor: c.ink, borderWidth: stroke.control, borderRadius: radius.switch, padding: space[3] },
  voteRow: { minHeight: minTap, justifyContent: 'center', gap: space[1] },
  panel: { gap: space[2], padding: space[3], borderRadius: radius.switch, borderWidth: stroke.detail, borderColor: c.paper, borderStyle: 'dashed' },
  masthead: { borderBottomWidth: stroke.control, borderColor: c.ink, paddingBottom: space[2], gap: space[1] },
});
