import type { Locale, PlayerId, RemoteScreenProps } from '@tamasha/core';
import { Key, minTap, radius, space, stroke, type } from '@tamasha/ui';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { MafiaAction, MafiaPlayerView, MafiaPublicView } from '../engine';
import { cardLabel, knowsFrom } from '../flow/game';
import { headlineText } from '../flow/news';
import { aliveList, canPeek, canStepIn, revealedCardOf, canWriteWill, dayWills, guessTargets, phoneStage, voteTargets, votersByChoice } from '../flow/phone';
import { NARRATOR } from '../lines/narrator';
import { REACTION_FACES } from '../lines/reactions';
import { REACTIONS, TEAM_NAMES, WILL_MAX } from '../engine';
import { num, s } from '../strings';
import { Knows } from './DealScreen';
import { c, PaperCard, PlayerAvatar } from './parts';
import { RoleCard } from './RoleCard';
import { ChatPanel } from './ChatPanel';
import { clockText, useNow } from './DayScreen';
import { secondsLeft } from '../flow/day';
import { GhostLounge } from './GhostLounge';
import { Chip, decoyFor, TurnForm } from './TurnForm';
import { resultText } from './NightScreen';

/**
 * What a joined browser shows for Mafia (GameModule.RemoteScreen): a player's
 * own phone, or the TV with the table's view. Everything comes from the view
 * the host sent; nothing else reaches this screen.
 */
export function MafiaRemoteScreen({ locale, viewer, view, you, send }: RemoteScreenProps) {
  if (viewer === 'player' && you) return <PlayerPhone locale={locale} view={view as MafiaPlayerView} send={(a) => send(a)} />;
  return <TableScreen locale={locale} view={view as MafiaPublicView} />;
}

/** A player's own phone (spec "Player screens"): their card, tonight's turn, the news and the vote. Working screen: calm wall. */
export function PlayerPhone({ locale, view, send }: { locale: Locale; view: MafiaPlayerView; send: (a: MafiaAction) => Promise<void> }) {
  const stage = phoneStage(view);
  // A decoy turn sends nothing, so the phone remembers it answered tonight.
  const [answered, setAnswered] = useState<number | null>(null);
  const [failed, setFailed] = useState(false);
  // Ready waits until the card has been held once, so a stray tap cannot skip it (as Done on one phone).
  const [seen, setSeen] = useState(false);
  const name = (id: PlayerId) => view.players.find((p) => p.id === id)?.name ?? '';
  const me = view.me;
  const seat = view.players.findIndex((p) => p.id === me.id);

  const header = (
    <View style={styles.head}>
      <Text style={[type.key, styles.paper]} numberOfLines={1}>
        {name(me.id)}
      </Text>
      <Text style={[type.label, styles.muted]}>{phaseLabel(view, locale)}</Text>
    </View>
  );

  if (stage.kind === 'night' && stage.turn && !stage.sent && answered !== view.nightCount) {
    return (
      <TurnForm
        key={`night-${view.nightCount}`}
        locale={locale}
        who={me.id}
        turn={stage.turn}
        decoy={decoyFor(view.nightCount, seat)}
        header={header}
        name={name}
        onSubmit={async (actions) => {
          try {
            for (const a of actions) await send(a);
          } catch {
            return false;
          }
          setAnswered(view.nightCount);
          return true;
        }}
      />
    );
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      {header}
      {stage.kind === 'night' && <Text style={[type.title, styles.paper]}>{(me.alive ? s.eyesShut : s.youAreOut)[locale]}</Text>}
      {canPeek(view) && <Peek locale={locale} view={view} name={name} send={send} />}
      {guessTargets(view).length > 0 && (
        // Spec "Little Girl on phones" 3: the warned Mafia get one guess at who peeked.
        <View style={styles.block} accessibilityLiveRegion="polite">
          <Text accessibilityRole="header" style={[type.key, styles.warn]}>{s.peekWarned[locale]}</Text>
          <Text style={[type.label, styles.muted]}>{s.peekGuessHint[locale]}</Text>
          <View style={styles.grid}>
            {guessTargets(view).map((id) => (
              <Chip key={id} label={name(id)} picked={false} onPress={() => send({ type: 'phone-mafia-guess', from: me.id, guess: id }).then(() => setFailed(false), () => setFailed(true))} />
            ))}
          </View>
        </View>
      )}
      {stage.kind === 'night' && me.chats.map((chat) => <ChatPanel key={chat.channel} locale={locale} me={me.id} chat={chat} name={name} send={send} />)}
      {stage.kind === 'night' && me.alive && me.mafia && (
        // Spec "Night": Mafia kill: members see the picks live (no names) and must agree; they can change theirs until dawn.
        <View style={styles.block} accessibilityLiveRegion="polite">
          <Text accessibilityRole="header" style={[type.key, styles.warn]}>{s.changeTeamPick[locale]}</Text>
          <Text style={[type.body, me.mafia.agreed ? styles.paper : styles.warn]}>{(me.mafia.agreed ? s.teamAgreed : s.teamNotAgreed)[locale]}</Text>
          {me.livePicks.length > 0 && (
            <Text style={[type.label, styles.muted]}>
              {`${NARRATOR.teamSoFar[locale]}: ${me.livePicks.map((l) => `${name(l.target)} (${num(l.votes, locale)})`).join(', ')}`}
            </Text>
          )}
          <View style={styles.grid}>
            {me.mafia.targets.map((id) => (
              <Chip key={id} label={name(id)} picked={me.mafia?.myPick === id} onPress={() => send({ type: 'phone-mafia-pick', from: me.id, target: id }).then(() => setFailed(false), () => setFailed(true))} />
            ))}
            <Chip label={s.nobody[locale]} dashed picked={me.mafia.myPick === null} onPress={() => send({ type: 'phone-mafia-pick', from: me.id, target: null }).then(() => setFailed(false), () => setFailed(true))} />
          </View>
          {failed && <Text style={[type.label, styles.warn]}>{s.sendFailed[locale]}</Text>}
        </View>
      )}
      {stage.kind === 'day' && (
        <>
          {stage.news.map((h, i) => (
            <PaperCard key={i}>
              <Text style={[type.key, styles.ink]}>{headlineText(h, i, view.nightCount, true, locale)}</Text>
              {h.kind === 'death' && h.will && <Text style={[type.body, styles.ink]}>{`${s.willLabel[locale]}: “${h.will}”`}</Text>}
            </PaperCard>
          ))}
          {view.silentDay && <Text style={[type.key, styles.warn]}>{s.silentDay[locale]}</Text>}
          {me.alive && view.nightCount > 0 && (
            // Spec "Night": on everyone's phones results resolve automatically, so each phone shows its own.
            // Every living player gets this block, results or not, so no screen stands out from across the room.
            <View style={styles.block} accessibilityLiveRegion="polite">
              <Text accessibilityRole="header" style={[type.label, styles.muted]}>{s.yourNight[locale]}</Text>
              {me.lastNight.length ? (
                me.lastNight.map((r, i) => (
                  <Text key={i} style={[type.key, styles.paper]}>
                    {resultText(r, locale, name)}
                  </Text>
                ))
              ) : (
                <Text style={[type.body, styles.paper]}>{s.yourNightNothing[locale]}</Text>
              )}
            </View>
          )}
          {view.phase.kind === 'day' && view.phase.step.kind === 'after-vote' && (
            // The vote is settled: who is out (or nobody), and whose last words these are.
            <View style={styles.block} accessibilityLiveRegion="polite">
              <Text accessibilityRole="header" style={[type.title, styles.paper]}>
                {view.phase.step.eliminated ? `${name(view.phase.step.eliminated)} ${s.isOut[locale]}` : s.nobodyOut[locale]}
              </Text>
              {view.phase.step.lastWords && <Text style={[type.body, styles.warn]}>{`${s.lastWords[locale]}: ${name(view.phase.step.lastWords)}`}</Text>}
              {(() => {
                const shown = view.phase.step.eliminated ? revealedCardOf(view, view.phase.step.eliminated) : null;
                return shown && <Text style={[type.body, styles.paper]}>{`${s.wasCard[locale]} ${cardLabel(shown).name[locale]}`}</Text>;
              })()}
            </View>
          )}
          {view.phase.kind === 'day' && view.phase.step.kind === 'verdict' && (
            <View style={styles.block} accessibilityLiveRegion="polite">
              <Text accessibilityRole="header" style={[type.title, styles.paper]}>{`${s.votedOut[locale]}: ${name(view.phase.step.accused)}`}</Text>
              {canStepIn(view) && (
                <Key label={s.stepInForThem[locale]} variant="ready" onPress={() => send({ type: 'proxy-step-in', proxy: me.id }).then(() => setFailed(false), () => setFailed(true))} />
              )}
            </View>
          )}
          {dayWills(view).length > 0 && (
            <PaperCard>
              <Text style={[type.label, styles.ink]}>{s.todaysWills[locale]}</Text>
              {dayWills(view).map((w, i) => (
                <Text key={i} style={[type.body, styles.ink]}>{`${w.name}: “${w.will}”`}</Text>
              ))}
            </PaperCard>
          )}
          {view.dayEndsAt !== null && view.phase.kind === 'day' && view.phase.step.kind === 'discussion' && <DayClock locale={locale} endsAt={view.dayEndsAt} />}
          {!stage.voting && view.phase.kind === 'day' && view.phase.step.kind === 'discussion' && me.alive && (
            // Spec "Everyone's phones": Early vote. Most of the living ready opens the vote.
            <View style={styles.block}>
              <Text style={[type.label, styles.muted]}>{`${s.readyToVoteCount[locale]}: ${num(view.voteReady.length, locale)}/${num(aliveList(view).length, locale)}`}</Text>
              {view.voteReady.includes(me.id) ? (
                <Text style={[type.body, styles.paper]}>{s.youAreReadyToVote[locale]}</Text>
              ) : (
                <Key label={s.readyToVote[locale]} variant="quiet" onPress={() => send({ type: 'ready-to-vote', from: me.id }).then(() => setFailed(false), () => setFailed(true))} />
              )}
            </View>
          )}
          {stage.voting && me.alive && (
            <View style={styles.block}>
              <Text accessibilityRole="header" style={[type.title, styles.paper]}>{s.voteNow[locale]}</Text>
              <View style={styles.grid}>
                {voteTargets(view).map((id) => (
                  <Chip
                    key={id}
                    label={`${name(id)}${view.liveCounts[id] ? ` · ${num(view.liveCounts[id]!, locale)}` : ''}`}
                    picked={stage.myVote === id}
                    onPress={() => send({ type: 'cast-vote', from: me.id, choice: id }).then(() => setFailed(false), () => setFailed(true))}
                  />
                ))}
                <Chip label={s.nobody[locale]} dashed picked={stage.myVote === null} onPress={() => send({ type: 'cast-vote', from: me.id, choice: null }).then(() => setFailed(false), () => setFailed(true))} />
              </View>
              <LiveVoters locale={locale} view={view} name={name} />
              {failed && <Text style={[type.label, styles.warn]}>{s.sendFailed[locale]}</Text>}
            </View>
          )}
        </>
      )}
      {stage.kind === 'deal' &&
        (view.ready.includes(me.id) ? (
          <Text accessibilityLiveRegion="polite" style={[type.body, styles.muted]}>{s.readyWaiting[locale]}</Text>
        ) : (
          <View style={styles.block}>
            <Text style={[type.body, styles.muted]}>{(seen ? s.readyHint : s.holdFirst)[locale]}</Text>
            <Key label={s.imReady[locale]} variant="ready" disabled={!seen} onPress={() => send({ type: 'phone-ready', from: me.id }).then(() => setFailed(false), () => setFailed(true))} />
            {failed && <Text style={[type.label, styles.warn]}>{s.sendFailed[locale]}</Text>}
          </View>
        ))}
      {stage.kind === 'over' && view.outcome && <Text style={[type.title, styles.paper]}>{winText(view, locale)}</Text>}
      {stage.kind === 'over' && <PhoneRecap locale={locale} view={view} />}
      {!me.alive && me.lounge && stage.kind !== 'over' && <GhostLounge locale={locale} view={view} send={send} />}
      {!me.alive && me.lounge && stage.kind !== 'over' && view.narrator === 'host' && <Reactions locale={locale} onReact={(reaction) => send({ type: 'ghost-react', from: me.id, reaction })} />}
      <HoldCard locale={locale} view={view} onSeen={() => setSeen(true)} />
      {canWriteWill(view) && <WillBox key={me.id} locale={locale} saved={me.will ?? ''} onSave={(text) => send({ type: 'set-will', player: me.id, text })} />}
      {!me.alive && me.will && (
        <View style={styles.block}>
          <Text style={[type.label, styles.muted]}>{s.willLocked[locale]}</Text>
          <Text style={[type.body, styles.paper]}>{`“${me.will}”`}</Text>
        </View>
      )}
      <Text style={[type.label, styles.muted]}>{`${s.alive[locale]} (${num(aliveList(view).length, locale)})`}</Text>
      <View style={styles.grid}>
        {aliveList(view).map((p) => (
          <View key={p.id} style={styles.chipStatic}>
            <PlayerAvatar avatar={p.avatar} />
            <Text style={[type.body, styles.paper]}>{p.name}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

/** Hold to see your card; every card back looks the same (Host control and peeking). */
function HoldCard({ locale, view, onSeen }: { locale: Locale; view: MafiaPlayerView; onSeen?: () => void }) {
  const [held, setHeld] = useState(false);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={s.holdToSee[locale]}
      accessibilityHint={s.letGoToHide[locale]}
      onPressIn={() => {
        setHeld(true);
        onSeen?.();
      }}
      onPressOut={() => setHeld(false)}
      style={styles.hold}
    >
      {held ? (
        <View style={styles.block}>
          <RoleCard role={view.me.role} custom={view.me.card} locale={locale} />
          <Knows locale={locale} knows={knowsFrom(view)} />
        </View>
      ) : (
        <View style={styles.back}>
          <Text style={[type.key, styles.paper]}>{`${s.yourCard[locale]} · ${s.holdToSee[locale]}`}</Text>
        </View>
      )}
    </Pressable>
  );
}

/** Spec "Player screens": Vote shows live counts and voters. Each name someone voted for, with who voted for it. */
function LiveVoters({ locale, view, name }: { locale: Locale; view: Pick<MafiaPublicView, 'liveVotes'>; name: (id: PlayerId) => string }) {
  const rows = votersByChoice(view.liveVotes);
  if (!rows.length) return null;
  return (
    <View style={styles.block} accessibilityLiveRegion="polite">
      {rows.map((r) => (
        <Text key={r.choice ?? '-'} style={[type.label, styles.muted]}>
          {`${r.choice === null ? s.nobody[locale] : name(r.choice)} ← ${r.voters.map(name).join(', ')}`}
        </Text>
      ))}
    </View>
  );
}

/** The end on a phone or the TV (spec "Winning": recap of all cards; "Ghost Lounge": bets shown at the end). Public view only. */
function PhoneRecap({ locale, view }: { locale: Locale; view: Pick<MafiaPublicView, 'outcome' | 'recap' | 'betResults' | 'players'> }) {
  const name = (id: PlayerId) => view.players.find((p) => p.id === id)?.name ?? '';
  const winners = view.outcome?.winners ?? [];
  return (
    <>
      {winners.length > 0 && <Text style={[type.body, styles.paper]}>{`${s.winners[locale]}: ${winners.map(name).join(', ')}`}</Text>}
      {(view.recap ?? []).length > 0 && (
        <PaperCard>
          <Text style={[type.label, styles.ink]}>{s.allCards[locale]}</Text>
          {(view.recap ?? []).map((r) => {
            const card = cardLabel(r);
            const alive = view.players.find((p) => p.id === r.id)?.alive;
            return (
              <View key={r.id} style={styles.recapRow}>
                <Text style={[type.body, styles.ink, styles.grow, !alive && styles.struck]}>{name(r.id)}</Text>
                <Text style={[type.body, card.team === 'mafia' ? styles.sindoor : styles.ink]}>{`${card.name[locale]} · ${TEAM_NAMES[card.team][locale]}`}</Text>
              </View>
            );
          })}
        </PaperCard>
      )}
      {(view.betResults ?? []).length > 0 && (
        <PaperCard>
          <Text style={[type.label, styles.ink]}>{s.ghostBets[locale]}</Text>
          {(view.betResults ?? []).map((b) => (
            <Text key={b.ghost} style={[type.body, styles.ink]}>{`${name(b.ghost)}: ${num(b.right, locale)} ${s.betRight[locale]} · ${num(b.wrong, locale)} ${s.betWrong[locale]}`}</Text>
          ))}
        </PaperCard>
      )}
    </>
  );
}

/** The table's screen (a TV or a spare phone): the public view only. */
function TableScreen({ locale, view }: { locale: Locale; view: MafiaPublicView }) {
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text accessibilityRole="header" style={[type.title, styles.paper]}>{phaseLabel(view, locale)}</Text>
      {view.outcome && <Text style={[type.headline, styles.paper]}>{winText(view, locale)}</Text>}
      {view.outcome && <PhoneRecap locale={locale} view={view} />}
      <View style={styles.grid}>
        {view.players.map((p) => (
          <View key={p.id} style={[styles.chipStatic, !p.alive && styles.gone]}>
            <PlayerAvatar avatar={p.avatar} />
            <Text style={[type.body, styles.paper]}>{`${p.name}${view.liveCounts[p.id] ? ` · ${num(view.liveCounts[p.id]!, locale)}` : ''}`}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

function phaseLabel(view: Pick<MafiaPublicView, 'phase' | 'nightCount' | 'dayCount'>, locale: Locale): string {
  switch (view.phase.kind) {
    case 'deal':
      return s.yourCard[locale];
    case 'night':
      return `${s.night[locale]} ${num(view.phase.night, locale)}`;
    case 'day':
      return `${s.day[locale]} ${num(view.phase.day, locale)}`;
    case 'over':
      return s.winTitle[locale];
  }
}

function winText(view: Pick<MafiaPublicView, 'outcome'>, locale: Locale): string {
  const o = view.outcome;
  if (!o) return s.winTitle[locale];
  return { town: s.winTown, mafia: s.winMafia, 'third-party': s.winThird, draw: s.winDraw }[o.result][locale];
}

/** Spec "Day": the discussion timer, the same end on every phone (set by the host phone). */
function DayClock({ locale, endsAt }: { locale: Locale; endsAt: number }) {
  const now = useNow(true);
  const left = secondsLeft(endsAt, now);
  return (
    <View style={styles.block} accessibilityLiveRegion="polite">
      <Text style={[type.headline, left === 0 ? styles.warn : styles.paper]}>{left === 0 ? s.timeUp[locale] : clockText(left, locale)}</Text>
    </View>
  );
}

/**
 * Spec "Little Girl on phones" 1-2: hold to see the Mafia's picks without names; the longer the hold,
 * the likelier the Mafia are warned. The press registers the peek at once (as one second held) so the
 * picks can show while held; the release sends the rest of the hold.
 */
function Peek({ locale, view, name, send }: { locale: Locale; view: MafiaPlayerView; name: (id: PlayerId) => string; send: (a: MafiaAction) => Promise<void> }) {
  const [held, setHeld] = useState<number | null>(null);
  const me = view.me.id;
  return (
    <View style={styles.block}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={s.holdToPeek[locale]}
        accessibilityHint={s.peekRisk[locale]}
        onPressIn={() => {
          setHeld(Date.now());
          // The press itself counts as one second held, so a peek is never free (spec: the longer, the riskier).
          send({ type: 'phone-peek', from: me, seconds: 1, holding: true }).catch(() => {});
        }}
        onPressOut={() => {
          if (held !== null) send({ type: 'phone-peek', from: me, seconds: Math.max(0, Math.round((Date.now() - held) / 100) / 10 - 1), holding: false }).catch(() => {});
          setHeld(null);
        }}
        style={styles.back}
      >
        {held === null ? (
          <Text style={[type.key, styles.paper]}>{s.holdToPeek[locale]}</Text>
        ) : (
          <Text style={[type.body, styles.paper]}>
            {view.me.livePicks.length ? view.me.livePicks.map((l) => `${name(l.target)} (${num(l.votes, locale)})`).join(', ') : s.noPicksYet[locale]}
          </Text>
        )}
      </Pressable>
      <Text style={[type.label, styles.muted]}>{s.peekRisk[locale]}</Text>
    </View>
  );
}

/** Spec "Player screens": Will, editable while alive, locked at death; up to 280 characters. */
function WillBox({ locale, saved, onSave }: { locale: Locale; saved: string; onSave: (text: string) => Promise<void> }) {
  const [text, setText] = useState(saved);
  const [failed, setFailed] = useState(false);
  const unchanged = text === saved;
  return (
    <View style={styles.block}>
      <Text accessibilityRole="header" style={[type.key, styles.paper]}>{`${s.yourWill[locale]} (${num(text.length, locale)}/${num(WILL_MAX, locale)})`}</Text>
      <Text style={[type.label, styles.muted]}>{s.willHint[locale]}</Text>
      <TextInput value={text} onChangeText={setText} maxLength={WILL_MAX} multiline accessibilityLabel={s.yourWill[locale]} style={[type.body, styles.will]} />
      <Key label={(unchanged ? s.willSaved : s.saveWill)[locale]} variant="quiet" disabled={unchanged} onPress={() => onSave(text).then(() => setFailed(false), () => setFailed(true))} />
      {failed && <Text style={[type.label, styles.warn]}>{s.sendFailed[locale]}</Text>}
    </View>
  );
}

/**
 * Spec "Player screens": Out of the game (human host only): harmless reactions to the host phone, with
 * the host's cooldown. A key rests for a moment after each tap; a refusal says to wait.
 */
function Reactions({ locale, onReact }: { locale: Locale; onReact: (reaction: string) => Promise<void> }) {
  const [resting, setResting] = useState(false);
  const [tooSoon, setTooSoon] = useState(false);
  useEffect(() => {
    if (!resting) return;
    const t = setTimeout(() => setResting(false), REACTION_REST_MS);
    return () => clearTimeout(t);
  }, [resting]);
  return (
    <View style={styles.block}>
      <Text accessibilityRole="header" style={[type.key, styles.paper]}>{s.reactTitle[locale]}</Text>
      <View style={styles.grid}>
        {REACTIONS.map((r) => (
          <Pressable
            key={r}
            accessibilityRole="button"
            accessibilityLabel={REACTION_FACES[r].label[locale]}
            accessibilityState={{ disabled: resting }}
            disabled={resting}
            onPress={() => {
              setResting(true);
              onReact(r).then(
                () => setTooSoon(false),
                () => setTooSoon(true),
              );
            }}
            style={[styles.react, resting && styles.resting]}
          >
            <Text style={styles.emoji}>{REACTION_FACES[r].emoji}</Text>
          </Pressable>
        ))}
      </View>
      {tooSoon && <Text style={[type.label, styles.warn]}>{s.reactWait[locale]}</Text>}
    </View>
  );
}

/** The shortest cooldown; a longer house rule is enforced by the host and shown as "wait". */
const REACTION_REST_MS = 3000;

const styles = StyleSheet.create({
  will: { minHeight: minTap * 2, borderWidth: stroke.control, borderColor: c.ink, borderRadius: radius.switch, backgroundColor: c.paper, color: c.ink, paddingHorizontal: space[3], paddingVertical: space[2], textAlignVertical: 'top' },
  react: { minWidth: minTap, minHeight: minTap, alignItems: 'center', justifyContent: 'center', borderRadius: radius.switch, borderWidth: stroke.control, borderColor: c.paper },
  resting: { opacity: 0.5 },
  emoji: { fontSize: type.title.fontSize },
  screen: { flex: 1, backgroundColor: c.wall },
  content: { padding: space[4], gap: space[3], paddingBottom: space[6] },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: space[2] },
  block: { gap: space[2] },
  recapRow: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  grow: { flex: 1 },
  struck: { textDecorationLine: 'line-through' },
  sindoor: { color: c.sindoor },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
  paper: { color: c.paper },
  muted: { color: c.textMuted },
  warn: { color: c.marigold },
  ink: { color: c.ink },
  hold: { minHeight: minTap * 2 },
  back: { minHeight: minTap * 2, borderRadius: radius.card, borderWidth: stroke.control, borderColor: c.ink, backgroundColor: c.tin, alignItems: 'center', justifyContent: 'center', padding: space[3] },
  chipStatic: { minHeight: minTap, paddingHorizontal: space[3], borderRadius: radius.round, borderWidth: stroke.detail, borderColor: c.paper, flexDirection: 'row', alignItems: 'center', gap: space[2] },
  gone: { opacity: 0.5, borderStyle: 'dashed' },
});
