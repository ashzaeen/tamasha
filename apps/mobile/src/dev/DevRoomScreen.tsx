import { t, type AnyGameModule, type Locale, type MemoryTransport, type PlayerSession, type PlayerState, type SyncMessage, type TvSession } from '@tamasha/core';
import { Chip, colors, Key, minTap, radius, space, stroke, type } from '@tamasha/ui';
import { router } from 'expo-router';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { GAMES } from '../games';
import { useLocale } from '../locale';
import { JoinQr } from '../net/JoinQr';
import { secureRandom } from '../net/transport';
import { useSettings } from '../state/settings';
import { createDevRoom, devInviteLink, type DevRoom } from './room';
import { devNames, devRoomText as d } from './strings';

const c = colors('blackout');
const PHONE_W = 360;
const PHONE_H = 740;
const MAX_PHONES = devNames.en.length;

/** Games that can be played on everyone's phones. */
/** Phone numbers in the page's language. */
const BN_DIGITS = '০১২৩৪৫৬৭৮৯';
const num = (n: number, locale: Locale) => (locale === 'bn' ? String(n).replace(/\d/g, (x) => BN_DIGITS[Number(x)]!) : String(n));

const OWN_PHONE_GAMES = GAMES.filter((g) => g.meta.modes.includes('own-phones'));

/**
 * Dev-only test room (DECISIONS #39): the host phone, several player phones and the TV side by side,
 * all on Core's in-memory hub. Same HostRoom and PlayerSession as the real app, so each phone still
 * gets only engine.view for itself. Working screen: wall background, calm. Not linked from home.
 */
export function DevRoomScreen() {
  const { locale, setLocale } = useLocale();
  const { familyFriendly } = useSettings();
  const [gameId, setGameId] = useState(OWN_PHONE_GAMES[0]?.meta.id);
  const [run, setRun] = useState(0);
  const game = OWN_PHONE_GAMES.find((g) => g.meta.id === gameId);

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.pageContent}>
      <View style={styles.bar}>
        <Text style={[type.headline, styles.paper]} accessibilityRole="header">
          {t(d.title, locale)}
        </Text>
        <View style={styles.row} accessibilityLabel={t(d.gameLabel, locale)}>
          {OWN_PHONE_GAMES.map((g) => (
            <Chip
              key={g.meta.id}
              label={t(g.meta.name, locale)}
              selected={g.meta.id === gameId}
              onPress={() => {
                setGameId(g.meta.id);
                setRun((r) => r + 1);
              }}
            />
          ))}
        </View>
        <View style={styles.spacer} />
        <Key label={t(d.reset, locale)} variant="quiet" onPress={() => setRun((r) => r + 1)} />
        <Key label={locale === 'bn' ? 'EN' : 'বাং'} variant="quiet" onPress={() => setLocale(locale === 'bn' ? 'en' : 'bn')} accessibilityLabel={locale === 'bn' ? 'Switch to English' : 'বাংলায় দেখাও'} />
        <Key label={t(d.home, locale)} variant="quiet" onPress={() => router.replace('/')} />
      </View>
      <Text style={[type.body, styles.muted, styles.help]}>{t(d.help, locale)}</Text>
      {game && <Table key={`${game.meta.id}-${run}`} game={game} locale={locale} familyFriendly={familyFriendly} />}
    </ScrollView>
  );
}

function Table({ game, locale, familyFriendly }: { game: AnyGameModule; locale: Locale; familyFriendly: boolean }) {
  const dev = useMemo(() => createDevRoom(game, JoinQr, secureRandom), [game]);
  const [code, setCode] = useState<string | null>(null);
  const [phones, setPhones] = useState<number[]>([1, 2, 3]);
  const [tv, setTv] = useState(false);
  const next = useRef(4);

  useEffect(() => {
    const off = dev.onRoom((r) => setCode(r?.code ?? null));
    return () => {
      off();
      void dev.close();
    };
  }, [dev]);

  const { Screen } = game;
  return (
    <View style={styles.table}>
      <View style={[styles.row, styles.pad]}>
        <Key
          label={t(d.addPhone, locale)}
          variant="ready"
          disabled={phones.length >= MAX_PHONES}
          onPress={() => setPhones((p) => [...p, next.current++])}
        />
        <Key label={t(tv ? d.removeTv : d.addTv, locale)} variant="quiet" onPress={() => setTv((v) => !v)} />
      </View>
      <ScrollView horizontal contentContainerStyle={styles.frames}>
        <Frame title={t(d.host, locale)}>
          <Screen locale={locale} onExit={() => router.replace('/')} rooms={dev.rooms} familyFriendly={familyFriendly} />
        </Frame>
        {tv && (
          <Frame title={t(d.tv, locale)} wide>
            {code ? <TvPane key={code} dev={dev} code={code} game={game} locale={locale} /> : <Note text={t(d.noRoom, locale)} />}
          </Frame>
        )}
        {phones.map((n) => (
          <Frame key={n} title={`${t(d.phone, locale)} ${num(n, locale)}`} onRemove={() => setPhones((p) => p.filter((x) => x !== n))} locale={locale}>
            {code ? <PhonePane key={code} dev={dev} index={n} game={game} locale={locale} /> : <Note text={t(d.noRoom, locale)} />}
          </Frame>
        ))}
      </ScrollView>
    </View>
  );
}

function Frame({ title, wide, onRemove, locale, children }: { title: string; wide?: boolean; onRemove?: () => void; locale?: Locale; children: ReactNode }) {
  return (
    <View style={styles.frameWrap}>
      <View style={styles.frameHead}>
        <Text style={[type.title, styles.paper]}>{title}</Text>
        {onRemove && locale && <Key label={t(d.remove, locale)} variant="quiet" onPress={onRemove} accessibilityLabel={`${t(d.remove, locale)} ${title}`} />}
      </View>
      <View style={[styles.frame, wide && styles.frameWide]}>{children}</View>
    </View>
  );
}

function Note({ text }: { text: string }) {
  return (
    <View style={styles.note}>
      <Text style={[type.body, styles.muted]}>{text}</Text>
    </View>
  );
}

function PhonePane({ dev, index, game, locale }: { dev: DevRoom; index: number; game: AnyGameModule; locale: Locale }) {
  const [name, setName] = useState<string>(devNames[locale][(index - 1) % MAX_PHONES]!);
  const [state, setState] = useState<PlayerState>({ status: 'idle' });
  const [offline, setOffline] = useState(false);
  const live = useRef<{ session: PlayerSession; transport: MemoryTransport } | null>(null);

  useEffect(
    () => () => {
      void live.current?.session.leave();
      live.current = null;
    },
    [],
  );

  const join = () => {
    if (live.current || !name.trim()) return;
    const p = dev.player(index, name.trim());
    live.current = p;
    p.session.subscribe(setState);
    p.session.start().catch(() => setState({ status: 'offline' }));
  };
  const toggleSignal = () => {
    const tr = live.current?.transport;
    if (!tr) return;
    if (offline) tr.reconnect();
    else tr.disconnect();
    setOffline(!offline);
  };
  const send = async (action: unknown) => {
    await live.current?.session.dispatch(action);
  };

  if (state.status === 'idle') {
    return (
      <View style={styles.note}>
        <Text style={[type.label, styles.muted]}>{t(d.nameLabel, locale)}</Text>
        <TextInput value={name} onChangeText={setName} maxLength={24} accessibilityLabel={t(d.nameLabel, locale)} style={styles.input} />
        <Key label={t(d.join, locale)} disabled={!name.trim()} onPress={join} />
      </View>
    );
  }
  return (
    <View style={styles.fill}>
      <View style={styles.statusRow}>
        <Text style={[type.label, offline ? styles.accent : styles.muted]} accessibilityLabel={`${t(d.statusLabel, locale)}: ${state.status}`}>
          {state.status}
        </Text>
        <Key label={t(offline ? d.restoreSignal : d.dropSignal, locale)} variant="quiet" onPress={toggleSignal} />
      </View>
      <View style={styles.fill}>
        <SyncPane sync={state.sync} game={game} locale={locale} viewer="player" send={send} />
      </View>
    </View>
  );
}

function TvPane({ dev, code, game, locale }: { dev: DevRoom; code: string; game: AnyGameModule; locale: Locale }) {
  const [sync, setSync] = useState<SyncMessage | null>(null);
  useEffect(() => {
    const { session } = dev.tv();
    const s: TvSession = session;
    s.subscribe(setSync);
    s.start().catch(() => {});
    return () => void s.leave();
  }, [dev]);
  if (!sync) return <Note text={t(d.tvWaiting, locale)} />;
  return <SyncPane sync={sync} game={game} locale={locale} viewer="tv" code={code} />;
}

function SyncPane({
  sync,
  game,
  locale,
  viewer,
  send,
  code,
}: {
  sync: SyncMessage | undefined;
  game: AnyGameModule;
  locale: Locale;
  viewer: 'player' | 'tv';
  send?: (action: unknown) => Promise<void>;
  code?: string;
}) {
  if (!sync) return <Note text={t(d.waiting, locale)} />;
  const Remote = game.RemoteScreen;
  if (Remote && sync.view !== undefined) {
    return (
      <Remote
        locale={locale}
        viewer={viewer}
        view={sync.view}
        {...(sync.you ? { you: sync.you } : {})}
        {...(viewer === 'tv' && code ? { invite: { link: devInviteLink(code), code, QrCode: JoinQr } } : {})}
        send={send ?? (() => Promise.reject(new Error('read-only')))}
      />
    );
  }
  return (
    <View style={styles.note}>
      <Text style={[type.title, styles.paper]}>{sync.you?.name ?? ''}</Text>
      <Text style={[type.label, styles.muted]}>
        {t(d.rosterLabel, locale)}: {sync.roster.map((p) => p.name).join(', ')}
      </Text>
      {sync.view !== undefined && !Remote && <Text style={[type.label, styles.muted]}>{t(d.noRemote, locale)}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: c.wall },
  pageContent: { paddingBottom: space[5] },
  pad: { paddingHorizontal: space[4] },
  bar: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space[3], paddingHorizontal: space[4], paddingTop: space[4] },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space[2] },
  spacer: { flex: 1 },
  help: { paddingHorizontal: space[4], paddingTop: space[2] },
  table: { gap: space[3], paddingTop: space[3] },
  frames: { gap: space[4], paddingHorizontal: space[4], paddingBottom: space[5], alignItems: 'flex-start' },
  frameWrap: { gap: space[2] },
  frameHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: minTap, width: PHONE_W },
  frame: {
    width: PHONE_W,
    height: PHONE_H,
    overflow: 'hidden',
    borderColor: c.ink,
    borderWidth: stroke.control,
    borderRadius: radius.card,
    backgroundColor: c.wall,
  },
  frameWide: { width: PHONE_H, height: PHONE_W * 1.2 },
  fill: { flex: 1 },
  note: { padding: space[4], gap: space[3] },
  statusRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: space[3] },
  paper: { color: c.paper },
  muted: { color: c.textMuted },
  accent: { color: c.marigold },
  input: {
    minHeight: minTap,
    backgroundColor: c.paper,
    color: c.ink,
    borderColor: c.ink,
    borderWidth: stroke.control,
    borderRadius: radius.small,
    paddingHorizontal: space[3],
    ...type.title,
  },
});
