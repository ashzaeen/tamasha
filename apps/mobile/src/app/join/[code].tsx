import { buildJoinLink, normalizeRoomCode, parseRoomKey, t, type Locale, type SyncMessage } from '@tamasha/core';
import { AVATAR_IDS, Avatar, colors, minTap, radius, space, stroke, type, Key, type AvatarId } from '@tamasha/ui';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { isOnline, joinBaseUrl } from '../../net/config';
import { JoinQr } from '../../net/JoinQr';
import { denyText, joinText } from '../../net/strings';
import { loadName, saveName } from '../../net/storage';
import { usePlayer, useTv } from '../../net/usePlayer';
import { useLocale } from '../../locale';
import { findGame } from '../../games';

const c = colors('blackout');

/**
 * The page a player opens from the QR code: type a name, then see what the host sends.
 * Working screen (calm wall background). Real game screens will render the view; until then it is shown plainly.
 * `?tv=1` turns the page into a TV that shows the public view only.
 */
export default function JoinPage() {
  const params = useLocalSearchParams<{ code: string; k?: string; tv?: string }>();
  const { locale, setLocale } = useLocale();
  const code = normalizeRoomCode(params.code ?? '');
  const hash = (globalThis as { location?: { hash?: string } }).location?.hash;
  const roomKey = parseRoomKey(hash) ?? parseRoomKey(params.k ? `?k=${params.k}` : undefined);

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content}>
      <LangSwitch locale={locale} onPress={() => setLocale(locale === 'bn' ? 'en' : 'bn')} />
      <Text style={[type.headline, styles.h]}>{t(joinText.title, locale)}</Text>
      {code === null ? (
        <Text style={[type.body, styles.text]}>{t(joinText.badCode, locale)}</Text>
      ) : params.tv ? (
        <TvBody code={code} locale={locale} />
      ) : (
        <PlayerBody code={code} roomKey={roomKey} locale={locale} />
      )}
      {!isOnline() && <Text style={[type.label, styles.muted]}>{t(joinText.noServer, locale)}</Text>}
    </ScrollView>
  );
}

function PlayerBody({ code, roomKey, locale }: { code: string; roomKey: string | undefined; locale: Locale }) {
  const { state, join, hasSavedSeat, dispatch } = usePlayer(code, roomKey);
  const [name, setName] = useState(loadName);
  const [avatar, setAvatar] = useState<AvatarId>(AVATAR_IDS[0]);
  const started = state.status !== 'idle' && state.status !== 'denied';
  const showForm = !hasSavedSeat && !started;

  return (
    <View style={styles.stack}>
      <Text style={[type.label, styles.muted]}>
        {t(joinText.roomCode, locale)}: {code}
      </Text>
      {showForm && (
        <>
          <Text style={[type.label, styles.muted]}>{t(joinText.nameLabel, locale)}</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder={t(joinText.namePlaceholder, locale)}
            placeholderTextColor={c.textMuted}
            maxLength={24}
            autoCapitalize="words"
            accessibilityLabel={t(joinText.nameLabel, locale)}
            style={styles.input}
          />
          <Text style={[type.label, styles.muted]}>{t(joinText.avatarLabel, locale)}</Text>
          <View style={styles.avatars}>
            {AVATAR_IDS.map((id) => (
              <Pressable
                key={id}
                onPress={() => setAvatar(id)}
                accessibilityRole="button"
                accessibilityLabel={`${t(joinText.avatarPick, locale)}: ${id}`}
                accessibilityState={{ selected: avatar === id }}
                style={[styles.avatarPick, avatar === id && styles.avatarOn]}
              >
                <Avatar id={id} size={minTap} />
              </Pressable>
            ))}
          </View>
          <Key
            label={t(joinText.join, locale)}
            disabled={name.trim().length === 0}
            onPress={() => {
              saveName(name.trim());
              join(name, avatar);
            }}
          />
        </>
      )}
      {state.status === 'denied' && state.denyReason && (
        <Text style={[type.body, styles.text]}>{t(denyText[state.denyReason], locale)}</Text>
      )}
      <Status state={state} locale={locale} send={dispatch} />
    </View>
  );
}

function Status({ state, locale, send }: { state: ReturnType<typeof usePlayer>['state']; locale: Locale; send: (action: unknown) => Promise<void> }) {
  const sync = state.sync;
  const banner =
    state.status === 'connecting'
      ? joinText.connecting
      : state.status === 'waiting-approval'
        ? state.waitReason === 'rejoin'
          ? joinText.waitRejoin
          : joinText.waitApproval
        : state.status === 'offline'
          ? joinText.offline
          : state.status === 'host-away'
            ? joinText.hostAway
            : state.status === 'revoked'
              ? joinText.revoked
              : null;
  return (
    <View style={styles.stack}>
      {banner && <Text style={[type.body, styles.text]}>{t(banner, locale)}</Text>}
      {sync && <SyncBody sync={sync} locale={locale} send={send} viewer="player" />}
    </View>
  );
}

function SyncBody({
  sync,
  locale,
  send,
  viewer,
  code,
}: {
  sync: SyncMessage;
  code?: string;
  locale: Locale;
  send?: (action: unknown) => Promise<void>;
  viewer: 'player' | 'tv';
}) {
  // A game that draws its own browser screens gets the view as soon as the game starts.
  const Remote = sync.gameId ? findGame(sync.gameId)?.RemoteScreen : undefined;
  const base = joinBaseUrl();
  if (Remote && sync.view !== undefined) {
    return (
      <Remote
        locale={locale}
        viewer={viewer}
        view={sync.view}
        {...(sync.you ? { you: sync.you } : {})}
        {...(viewer === 'tv' && code && base ? { invite: { link: buildJoinLink(base, { code }), code, QrCode: JoinQr } } : {})}
        send={send ?? (() => Promise.reject(new Error('read-only')))}
      />
    );
  }
  return (
    <View style={styles.stack}>
      <Text style={[type.title, styles.h]}>
        {sync.phase === 'lobby' ? t(joinText.lobby, locale) : sync.phase === 'over' ? t(joinText.over, locale) : t(joinText.inGame, locale)}
      </Text>
      {sync.you && <Text style={[type.key, styles.accent]}>{sync.you.name}</Text>}
      <Text style={[type.label, styles.muted]}>{t(joinText.players, locale)}</Text>
      <View style={styles.chips}>
        {sync.roster.map((p) => (
          <View key={p.id} style={[styles.chip, { opacity: p.connected ? 1 : 0.5 }]}>
            <Text style={[type.body, { color: c.ink }]}>{p.name}</Text>
          </View>
        ))}
      </View>
      {sync.view !== undefined && <Text style={[type.body, styles.mono]}>{JSON.stringify(sync.view, null, 2)}</Text>}
    </View>
  );
}

function TvBody({ code, locale }: { code: string; locale: Locale }) {
  const sync = useTv(code, true);
  return (
    <View style={styles.stack}>
      <Text style={[type.title, styles.accent]}>{t(joinText.tvTitle, locale)} · {code}</Text>
      {sync ? <SyncBody sync={sync} locale={locale} viewer="tv" code={code} /> : <Text style={[type.body, styles.text]}>{t(joinText.tvWaiting, locale)}</Text>}
    </View>
  );
}

function LangSwitch({ locale, onPress }: { locale: Locale; onPress: () => void }) {
  return (
    <Text
      accessibilityRole="button"
      accessibilityLabel={locale === 'bn' ? 'Switch to English' : 'বাংলায় দেখাও'}
      onPress={onPress}
      style={[type.label, styles.lang]}
    >
      বাং | EN
    </Text>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: c.wall },
  content: { padding: space[5], gap: space[4], maxWidth: 560, width: '100%', alignSelf: 'center' },
  stack: { gap: space[3] },
  h: { color: c.paper },
  text: { color: c.paper },
  accent: { color: c.marigold },
  avatars: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
  avatarPick: { padding: space[1], borderRadius: radius.small, borderWidth: stroke.detail, borderColor: 'transparent' },
  avatarOn: { borderColor: c.marigold },
  muted: { color: c.textMuted },
  mono: { color: c.paper, fontFamily: 'monospace' },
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
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
  chip: { backgroundColor: c.teal, borderColor: c.ink, borderWidth: stroke.detail, borderRadius: radius.round, paddingHorizontal: space[3], paddingVertical: space[1], minHeight: 32, justifyContent: 'center' },
  lang: { color: c.paper, alignSelf: 'flex-end', paddingVertical: space[3], paddingHorizontal: space[3], minHeight: minTap },
});
