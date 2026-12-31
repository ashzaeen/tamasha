import type { GameRooms, Locale, PlayerId, RoomInfo } from '@tamasha/core';
import { Key, minTap, PlayerCup, PlayerCups, playSound, radius, Sky, SKY_SIZE, space, stroke, type, Wall } from '@tamasha/ui';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { loungeSize, nextReaction, REACTION_SHOW_MS } from '../flow/reactions';
import { REACTION_FACES } from '../lines/reactions';
import { pausedFor, skipActions, trackAway, type AwaySince } from '../flow/disconnects';
import { endNightAction, lobbyCheck, readyGate, roomAlerts, seatsIn } from '../flow/lobby';
import { freeTextTasks, ROLE_CATALOG, TEAM_NAMES, type MafiaAction, type MafiaState } from '../engine';
import { tonightLog } from '../flow/hostNight';
import { canBlackout, failedPower, loadSheddingOn } from '../flow/loadShedding';
import { cardLabel } from '../flow/game';
import { num, s } from '../strings';
import type { MafiaRoom } from './useHostRoom';
import { FreeTextRulings } from './FreeTextRulings';
import { c, PaperCard, PlayerAvatar } from './parts';
import { useNightAmbient } from './Sounds';
import { reactionSound } from '../flow/sounds';

/** An arrival screen: the full scene behind the content (design system: arrival screens). */
function Scene({ children }: { children: ReactNode }) {
  const { width, height } = useWindowDimensions();
  return (
    <View style={styles.night}>
      <View style={StyleSheet.absoluteFill} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Sky width={width} />
        <Wall width={width} height={Math.max(0, height - (width * SKY_SIZE.height) / SKY_SIZE.width)} seed={7} ledge />
      </View>
      {children}
    </View>
  );
}

/**
 * Lobby on the host phone (spec "Dealing on everyone's phones" 1-2; DECISIONS #1): the QR code and
 * room code, joiners waiting for approval, who is in, and Next once there are 5-20 players.
 */
export function LobbyScreen({
  locale,
  rooms,
  room,
  info,
  hostId,
  creatorPlays = false,
  failed,
  onRetry,
  onBack,
  onNext,
}: {
  locale: Locale;
  rooms: GameRooms;
  room: MafiaRoom | null;
  info: RoomInfo | null;
  hostId: PlayerId | null;
  /** App narrator: the creator's seat plays, so it counts and gets a card. */
  creatorPlays?: boolean;
  failed: boolean;
  onRetry: () => void;
  onBack: () => void;
  onNext: () => void;
}) {
  if (failed || !room || !info) {
    return (
      <Scene>
        <View style={styles.centre}>
          <PaperCard>
            <Text accessibilityLiveRegion="polite" style={[type.title, styles.ink]}>
              {failed ? s.lobbyFailed[locale] : s.lobbyOpening[locale]}
            </Text>
          </PaperCard>
          {failed && <Key label={s.tryAgain[locale]} onPress={onRetry} />}
          <Key label={s.back[locale]} variant="quiet" onPress={onBack} />
        </View>
      </Scene>
    );
  }
  const link = rooms.joinLink(room);
  const seats = seatsIn(info, hostId);
  const check = lobbyCheck(seats.length);
  return (
    <Scene>
      <ScrollView contentContainerStyle={styles.content}>
        <Text accessibilityRole="header" style={[type.title, styles.paper]}>
          {s.lobbyTitle[locale]}
        </Text>
        {!rooms.online && <Text style={[type.body, styles.warn]}>{s.lobbyOffline[locale]}</Text>}
        <PaperCard>
          <View style={styles.qr}>
            {link ? <rooms.QrCode link={link} code={room.code} size={200} locale={locale} /> : <Text style={[type.body, styles.ink]}>{s.lobbyNoLink[locale]}</Text>}
            {!link && <Text style={[type.headline, styles.ink]}>{room.code.split('').join(' ')}</Text>}
          </View>
          <Text style={[type.body, styles.ink]}>{s.lobbyScan[locale]}</Text>
        </PaperCard>
        <Text style={[type.label, styles.muted]}>{(creatorPlays ? s.lobbyCreatorNote : s.lobbyHostNote)[locale]}</Text>
        {info.pending.map((req) => (
          <View key={req.id} style={styles.request} accessibilityLiveRegion="polite">
            <View style={styles.who}>
              <PlayerAvatar avatar={req.avatar} size={minTap} />
              <Text style={[type.key, styles.paper, styles.grow]}>{`${req.name} ${req.kind === 'rejoin' ? s.wantsBack[locale] : s.wantsIn[locale]}`}</Text>
            </View>
            <View style={styles.row}>
              <View style={styles.grow}>
                <Key label={s.keepOut[locale]} variant="quiet" onPress={() => room.deny(req.id)} />
              </View>
              <View style={styles.grow}>
                <Key label={s.letIn[locale]} variant="ready" onPress={() => room.approve(req.id)} />
              </View>
            </View>
          </View>
        ))}
        <Text style={[type.label, styles.muted]}>{`${s.joined[locale]}: ${num(seats.length, locale)}`}</Text>
        <PlayerCups>
          {seats.map((p, i) => (
            <PlayerCup
              key={p.id}
              name={p.name}
              avatar={p.avatar}
              fill={p.connected ? 1 : 0.3}
              status={p.connected ? s.joined[locale] : s.away[locale]}
              enterDelay={i * 60}
            />
          ))}
        </PlayerCups>
        {check.issue === 'too-few' && <Text style={[type.body, styles.warn]}>{`${s.waitingFor[locale]}: ${num(check.missing, locale)}`}</Text>}
        {check.issue === 'too-many' && <Text style={[type.body, styles.warn]}>{s.tooMany[locale]}</Text>}
        <Key label={s.next[locale]} variant="start" disabled={check.issue !== null} onPress={onNext} />
        <Key label={s.closeRoom[locale]} variant="quiet" onPress={onBack} />
      </ScrollView>
    </Scene>
  );
}

/**
 * After the deal (spec "Dealing on everyone's phones" 3-4): each phone holds its own card and taps
 * Ready. The first phase starts by itself once everyone is ready, or the host skips the wait.
 */
export function CardsOutScreen({ locale, game, onStart }: { locale: Locale; game: MafiaState; onStart: () => void }) {
  const gate = readyGate(game);
  const name = (id: PlayerId) => game.players.find((p) => p.id === id)?.name ?? '';
  const started = useRef(false);
  useEffect(() => {
    if (!gate.all || started.current) return;
    started.current = true;
    onStart();
  }, [gate.all, onStart]);
  return (
    <ScrollView style={styles.wall} contentContainerStyle={styles.content}>
      <Text accessibilityRole="header" style={[type.title, styles.paper]}>
        {s.cardsOut[locale]}
      </Text>
      <Text style={[type.body, styles.muted]}>{s.cardsOutHint[locale]}</Text>
      <View style={styles.panel} accessibilityLiveRegion="polite">
        <Text style={[type.label, styles.paper]}>{`${s.readyCount[locale]}: ${num(gate.ready.length, locale)}/${num(game.players.length, locale)}`}</Text>
        {gate.waiting.length > 0 ? (
          <>
            <Text style={[type.label, styles.warn]}>{s.notReady[locale]}</Text>
            <View style={styles.chips}>
              {gate.waiting.map((id) => (
                <View key={id} style={styles.chip}>
                  <Text style={[type.body, styles.paper]}>{name(id)}</Text>
                </View>
              ))}
            </View>
          </>
        ) : (
          <Text style={[type.body, styles.paper]}>{s.allReady[locale]}</Text>
        )}
      </View>
      <Key label={gate.all ? s.startPlay[locale] : s.skipWait[locale]} variant={gate.all ? 'start' : 'quiet'} onPress={onStart} />
    </ScrollView>
  );
}

/**
 * The host's night on everyone's phones (spec "Night": all players act at once, results resolve
 * automatically; "Slow night": no timer, the host can force it on). Shows who is still choosing,
 * by name only: never what anyone picked.
 */
export function PhonesNightScreen({
  locale,
  game,
  waiting,
  mafiaAgreed = true,
  dispatch,
  onHostTools,
}: {
  locale: Locale;
  game: MafiaState;
  waiting: readonly PlayerId[];
  /** Spec "Night": the Mafia must agree on one pick. */
  mafiaAgreed?: boolean;
  dispatch: (action: MafiaAction) => void;
  onHostTools: () => void;
}) {
  const night = game.phase.kind === 'night' ? game.phase.night : game.nightCount;
  // Spec "Table rulings": night sound, on the host phone only (players' phones stay silent at night).
  useNightAmbient();
  const name = (id: PlayerId) => game.players.find((p) => p.id === id)?.name ?? '';
  // Spec "Host mode": written powers are ruled on before the morning.
  const rulingsLeft = freeTextTasks(game).length > 0;
  return (
    <ScrollView style={styles.wall} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text style={[type.label, styles.muted]}>{`${s.night[locale]} ${num(night, locale)}`}</Text>
      <Text accessibilityRole="header" style={[type.title, styles.paper]}>
        {s.phonesNight[locale]}
      </Text>
      <View style={styles.panel} accessibilityLiveRegion="polite">
        {waiting.length === 0 ? (
          <Text style={[type.body, styles.paper]}>{s.allChosen[locale]}</Text>
        ) : (
          <>
            <Text style={[type.label, styles.warn]}>{`${s.stillChoosing[locale]} (${num(waiting.length, locale)})`}</Text>
            {!mafiaAgreed && <Text style={[type.label, styles.muted]}>{s.mafiaNotAgreed[locale]}</Text>}
            <View style={styles.chips}>
              {waiting.map((id) => (
                <View key={id} style={styles.chip}>
                  <Text style={[type.body, styles.paper]}>{name(id)}</Text>
                </View>
              ))}
            </View>
          </>
        )}
      </View>
      <FreeTextRulings locale={locale} game={game} dispatch={dispatch} />
      {waiting.length === 0 ? (
        <Key label={s.toMorning[locale]} variant="start" disabled={rulingsLeft} onPress={() => dispatch(endNightAction(waiting))} />
      ) : (
        <>
          <Text style={[type.label, styles.muted]}>{s.forceHint[locale]}</Text>
          <Key label={s.forceMorning[locale]} variant="quiet" disabled={rulingsLeft} onPress={() => dispatch(endNightAction(waiting))} />
        </>
      )}
      {loadSheddingOn(game) && <PhonesBlackout locale={locale} game={game} dispatch={dispatch} />}
      <NightLog locale={locale} game={game} />
      <Key label={s.hostPlayers[locale]} variant="quiet" onPress={onHostTools} />
    </ScrollView>
  );
}

/**
 * Load-shedding on phones (spec "Drama"; Table rulings: random or a host button): the host rolls or
 * cuts the power; only the host phone learns which power fails, and the paper says only "lights out".
 */
function PhonesBlackout({ locale, game, dispatch }: { locale: Locale; game: MafiaState; dispatch: (action: MafiaAction) => void }) {
  const night = game.phase.kind === 'night' ? game.phase.night : 0;
  const [rolled, setRolled] = useState<number | null>(null);
  const failed = failedPower(game);
  return (
    <View style={styles.panel} accessibilityLiveRegion="polite">
      <Text style={[type.label, styles.warn]}>{s.loadShedding[locale]}</Text>
      {failed ? (
        <>
          <Text style={[type.body, styles.paper]}>{s.lightsOut[locale]}</Text>
          <Text style={[type.key, styles.paper]}>{(failed === 'mafia' ? TEAM_NAMES.mafia : ROLE_CATALOG[failed].name)[locale]}</Text>
        </>
      ) : rolled === night ? (
        <Text style={[type.body, styles.paper]}>{s.lightsStayOn[locale]}</Text>
      ) : canBlackout(game) ? (
        <>
          <Key
            label={s.rollBlackout[locale]}
            variant="quiet"
            onPress={() => {
              dispatch({ type: 'trigger-blackout', random: true });
              setRolled(night);
            }}
          />
          <Key label={s.forceBlackout[locale]} variant="quiet" onPress={() => dispatch({ type: 'trigger-blackout' })} />
        </>
      ) : null}
    </View>
  );
}

/**
 * What came in tonight, for the host only (spec "Host screens": Night). Folded away until the host
 * opens it, so a glance at the host phone shows nothing.
 */
function NightLog({ locale, game }: { locale: Locale; game: MafiaState }) {
  const [open, setOpen] = useState(false);
  const night = game.phase.kind === 'night' ? game.phase.night : 0;
  const [openNight, setOpenNight] = useState(night);
  // Fold it again each new night.
  if (openNight !== night) {
    setOpenNight(night);
    setOpen(false);
  }
  const name = (id: PlayerId | null | undefined) => (id ? (game.players.find((p) => p.id === id)?.name ?? '') : s.nobody[locale]);
  const lines = tonightLog(game);
  return (
    <View style={styles.panel}>
      <Key label={(open ? s.hidePicks : s.showPicks)[locale]} variant="quiet" onPress={() => setOpen((o) => !o)} />
      {open &&
        (lines.length === 0 ? (
          <Text style={[type.body, styles.muted]}>{s.noPicksYet[locale]}</Text>
        ) : (
          lines.map((l, i) =>
            l.kind === 'power' ? (
              <Text key={i} style={[type.body, styles.paper]}>
                {`${cardLabel({ role: l.role, custom: game.players.find((p) => p.id === l.actor)?.custom }).name[locale]} (${name(l.actor)})${l.mode ? ` · ${s[`mode_${l.mode}`][locale]}` : ''}${l.execute ? ` · ${s.executePrisoner[locale]}` : ''} → ${name(l.target)}${l.second ? `, ${name(l.second)}` : ''}`}
              </Text>
            ) : (
              <Text key={i} style={[type.body, l.agreed ? styles.paper : styles.warn]}>
                {`${TEAM_NAMES.mafia[locale]} → ${l.target === undefined ? '…' : name(l.target)}${l.agreed ? '' : ` (${s.mafiaNotAgreed[locale]})`}`}
              </Text>
            ),
          )
        ))}
    </View>
  );
}

/**
 * Over every host screen during play (spec "Saving and reconnecting"; "Everyone's phones": Disconnects):
 * who has dropped off, and anyone asking back in by name, to let in or keep out.
 */
export function RoomBanner({ locale, room, info, hostId }: { locale: Locale; room: MafiaRoom; info: RoomInfo; hostId: PlayerId | null }) {
  const { away, requests } = roomAlerts(info, hostId);
  if (away.length === 0 && requests.length === 0) return null;
  return (
    <View style={styles.banner} accessibilityLiveRegion="polite">
      {away.length > 0 && <Text style={[type.label, styles.warn]}>{`${s.away[locale]}: ${away.join(', ')}`}</Text>}
      {requests.map((req) => (
        <View key={req.id} style={styles.bannerReq}>
          <Text style={[type.body, styles.paper]}>{`${req.name} ${req.kind === 'rejoin' ? s.wantsBack[locale] : s.wantsIn[locale]}`}</Text>
          <View style={styles.row}>
            <View style={styles.grow}>
              <Key label={s.keepOut[locale]} variant="quiet" onPress={() => room.deny(req.id)} />
            </View>
            <View style={styles.grow}>
              <Key label={s.letIn[locale]} variant="ready" onPress={() => room.approve(req.id)} />
            </View>
          </View>
        </View>
      ))}
    </View>
  );
}

/**
 * Everyone's phones, "Disconnects" (spec): when the game waits on a player whose phone dropped off,
 * the host sees the pause, and after a short wait a Skip key that sends "nobody" (or Ready) for them.
 */
export function PausePanel({
  locale,
  game,
  info,
  hostId,
  dispatch,
}: {
  locale: Locale;
  game: MafiaState;
  info: RoomInfo;
  hostId: PlayerId | null;
  dispatch: (action: MafiaAction) => void;
}) {
  const awayIds = seatsIn(info, hostId)
    .filter((p) => !p.connected)
    .map((p) => p.id);
  const awayKey = awayIds.join(',');
  const [since, setSince] = useState<AwaySince>({});
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const ids = awayKey ? (awayKey.split(',') as PlayerId[]) : [];
    setSince((prev) => trackAway(prev, ids, Date.now()));
  }, [awayKey]);
  const paused = pausedFor(game, since, now, game.settings.narrator === 'app');
  const ticking = paused.some((p) => !p.canSkip);
  useEffect(() => {
    if (!ticking) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [ticking]);
  if (paused.length === 0) return null;
  const name = (id: PlayerId) => game.players.find((p) => p.id === id)?.name ?? '';
  return (
    <View style={styles.banner} accessibilityLiveRegion="polite">
      <Text style={[type.label, styles.warn]}>{s.pausedFor[locale]}</Text>
      {paused.map((p) => (
        <View key={p.id} style={styles.pauseRow}>
          <Text style={[type.body, styles.paper, styles.grow]}>{name(p.id)}</Text>
          {p.canSkip ? (
            <View style={styles.grow}>
              <Key label={s.skipPlayer[locale]} variant="quiet" onPress={() => skipActions(game, p.id).forEach(dispatch)} />
            </View>
          ) : (
            <Text style={[type.label, styles.muted]}>{s.skipIn[locale].replace('{n}', num(Math.ceil(p.skipIn / 1000), locale))}</Text>
          )}
        </View>
      ))}
    </View>
  );
}

/**
 * Spec "Player screens": Out of the game: reactions arrive on the host phone. The newest shows for a
 * moment over the host's screen and never takes a tap. Ghost chat never shows here.
 */
export function ReactionToast({ locale, game }: { locale: Locale; game: MafiaState }) {
  const seen = useRef(loungeSize(game));
  const [shown, setShown] = useState<{ name: string; reaction: string; key: number } | null>(null);
  useEffect(() => {
    const next = nextReaction(game, seen.current);
    seen.current = loungeSize(game);
    if (!next) return;
    const name = game.players.find((p) => p.id === next.message.from)?.name ?? '';
    // Spec "Player screens": sound reactions play on the host phone.
    const sound = reactionSound(next.message.text);
    if (sound) playSound(sound);
    setShown({ name, reaction: next.message.text, key: next.seen });
  }, [game]);
  useEffect(() => {
    if (!shown) return;
    const t = setTimeout(() => setShown(null), REACTION_SHOW_MS);
    return () => clearTimeout(t);
  }, [shown]);
  if (!shown) return null;
  const face = REACTION_FACES[shown.reaction as keyof typeof REACTION_FACES];
  if (!face) return null;
  return (
    <View style={styles.toast} pointerEvents="none" accessibilityLiveRegion="polite">
      <Text style={[type.key, styles.ink]}>{`${face.emoji} ${shown.name} ${s.reactedBy[locale]}: ${face.label[locale]}`}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    left: space[4],
    right: space[4],
    bottom: space[6],
    padding: space[3],
    backgroundColor: c.paper,
    borderColor: c.ink,
    borderWidth: stroke.control,
    borderRadius: radius.switch,
  },
  pauseRow: { flexDirection: 'row', alignItems: 'center', gap: space[3], minHeight: minTap },
  banner: { gap: space[2], padding: space[3], backgroundColor: c.night, borderBottomWidth: stroke.detail, borderColor: c.marigold },
  bannerReq: { gap: space[2] },
  night: { flex: 1, backgroundColor: c.night },
  wall: { flex: 1, backgroundColor: c.wall },
  centre: { flex: 1, padding: space[4], gap: space[4], justifyContent: 'center', width: '100%', maxWidth: 560, alignSelf: 'center' },
  content: { padding: space[4], gap: space[4], paddingBottom: space[6], width: '100%', maxWidth: 560, alignSelf: 'center' },
  qr: { alignItems: 'center', gap: space[2] },
  request: { gap: space[2], padding: space[3], borderRadius: radius.switch, borderWidth: stroke.detail, borderColor: c.marigold },
  row: { flexDirection: 'row', gap: space[3] },
  who: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  grow: { flex: 1 },
  panel: { gap: space[2], padding: space[3], borderRadius: radius.switch, borderWidth: stroke.detail, borderColor: c.paper, borderStyle: 'dashed' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
  chip: { minHeight: minTap, justifyContent: 'center', paddingHorizontal: space[3], borderRadius: radius.small, borderWidth: stroke.detail, borderColor: c.paper },
  paper: { color: c.paper },
  ink: { color: c.ink },
  muted: { color: c.textMuted },
  warn: { color: c.marigold },
});
