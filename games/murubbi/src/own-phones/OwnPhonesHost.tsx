import type { GameRooms, HostRoom, Locale, PlayerId, RoomInfo } from '@tamasha/core';
import { colors, IconKey, Key, PlayerCup, PlayerCups, Sheet, space, type } from '@tamasha/ui';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { copy } from '../copy';
import { mergeSettings, type DeepPartial, type MurubbiAction, type MurubbiSettings, type MurubbiState, type MurubbiView } from '../engine';
import { playedCards } from '../flow/game';
import { authorizeFor, carryAvatars, nextGameSettings, tickDue } from '../flow/own-phones';
import { MIN_PLAYERS } from '../flow/setup';
import { GameMasterPanel } from '../one-phone/GameMasterPanel';
import { SettingsPanel } from '../screens/SettingsPanel';
import { Stage } from '../ui/Stage';
import { EndStage } from '../one-phone/EndStage';
import { AvatarsFromView } from '../ui/avatars';
import { HeckleFeed } from '../ui/Heckles';
import { RoundTwist } from '../ui/RoundTwist';
import { SoundBoard } from '../ui/SoundBoard';
import { useCues } from '../ui/useCues';
import { PlayerPhone } from './PlayerPhone';
import { TvScreen } from './RemoteScreen';

const c = colors('blackout');
type Room = HostRoom<MurubbiState, MurubbiAction, MurubbiSettings, MurubbiView>;

export interface OwnPhonesHostProps {
  locale: Locale;
  rooms: GameRooms;
  settings: MurubbiSettings;
  hostName: string;
  onPlayAgain: () => void;
  onExit: () => void;
}

/**
 * Spec, "Screen flow (own phones)": the host phone opens a room, shows the QR
 * code and who has joined, then plays on its own phone like everyone else
 * while holding the full state (DECISIONS #1). Only views leave this phone.
 */
export function OwnPhonesHost({ locale, rooms, settings, hostName, onPlayAgain, onExit }: OwnPhonesHostProps) {
  const L = (t: { bn: string; en: string }) => t[locale];
  const [room, setRoom] = useState<Room | null>(null);
  const [info, setInfo] = useState<RoomInfo | null>(null);
  const [failed, setFailed] = useState(false);
  const [menu, setMenu] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [againOpen, setAgainOpen] = useState(false);
  const [, setVersion] = useState(0);
  const hostId = useRef<PlayerId | null>(null);

  // Open the room once and add the host as the first player.
  useEffect(() => {
    let live = true;
    let opened: Room | null = null;
    rooms
      .open({ authorize: authorizeFor(() => hostId.current) })
      .then((r) => {
        opened = r as Room;
        if (!live) return void opened.close();
        hostId.current = opened.addLocalPlayer(hostName).id;
        opened.subscribe((i) => {
          setInfo(i);
          setVersion((n) => n + 1);
        });
        setInfo(opened.info());
        setRoom(opened);
      })
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
      void opened?.close();
    };
  }, [rooms, hostName]);

  const act = (a: MurubbiAction): boolean => {
    if (!room || !hostId.current) return false;
    try {
      room.dispatch(hostId.current, a);
      return true;
    } catch {
      return false;
    }
  };

  // Play again in the same room: same players and phones, no rescanning; only the deck language is asked again.
  const restart = (deck: Locale) => {
    setAgainOpen(false);
    if (!room) return;
    const prev = room.snapshot().state;
    try {
      room.restart({ ...nextGameSettings(prev, settings, deck), hostId: hostId.current });
    } catch {
      onPlayAgain();
      return;
    }
    for (const a of carryAvatars(prev, room.snapshot().state)) act(a);
  };

  // Ticks only when a timer has run out, and the game's presence follows the room's.
  useEffect(() => {
    if (!room || info?.phase !== 'playing') return;
    const id = setInterval(() => {
      if (tickDue(room.viewFor({ kind: 'host' }), Date.now())) act({ type: 'tick' });
    }, 500);
    return () => clearInterval(id);
  });
  useEffect(() => {
    if (!room || !info || info.phase !== 'playing') return;
    const table = room.viewFor({ kind: 'host' });
    if (!table) return;
    for (const p of info.players) {
      const inGame = table.players.find((x) => x.id === p.id);
      if (!inGame || p.local) continue;
      if (!p.connected && inGame.status === 'active') act({ type: 'disconnect', playerId: p.id });
      if (p.connected && inGame.status === 'disconnected') act({ type: 'rejoin', playerId: p.id });
    }
  });

  // DECISIONS #36: with the TV off, the host phone plays the table's sounds; with it on, the TV does.
  const tvOn = room?.snapshot().state?.settings.tv ?? settings.tv;
  useCues(!tvOn && room && info?.phase === 'playing' ? (room.viewFor({ kind: 'host' }) ?? null) : null, 'table');

  if (failed) {
    return (
      <Stage eyebrow={L(copy.gameName)} footer={<Key label={L(copy.back)} variant="quiet" onPress={onExit} />}>
        <Text style={styles.big}>{L(copy.openFailed)}</Text>
      </Stage>
    );
  }
  if (!room || !info || !hostId.current) {
    return (
      <Stage eyebrow={L(copy.gameName)}>
        <Text style={styles.big}>{L(copy.opening)}</Text>
      </Stage>
    );
  }

  const link = rooms.joinLink(room);
  const hostOnly = settings.hostRole === 'host-only';
  const requests = (onPaper: boolean) => info.pending.map((req) => (
    <View key={req.id} style={styles.pending}>
      <Text style={onPaper ? styles.inkBig : styles.big}>{L(copy.wantsIn(req.name))}</Text>
      <View style={styles.row}>
        <Key label={L(copy.keepOut)} variant="quiet" onPress={() => room.deny(req.id)} style={styles.half} />
        <Key label={L(copy.letIn)} variant="ready" onPress={() => room.approve(req.id)} style={styles.half} />
      </View>
    </View>
  ));

  if (info.phase === 'lobby') {
    // A host-only game master is in the room but not in the game (spec, "Play modes").
    const missing = Math.max(0, MIN_PLAYERS - info.players.length + (hostOnly ? 1 : 0));
    return (
      <Stage
        scene
        eyebrow={L(copy.gameName)}
        corner={<IconKey icon="back" accessibilityLabel={L(copy.back)} onPress={onExit} tone="dark" />}
        footer={
          <>
            {missing > 0 ? <Text style={styles.muted}>{L(copy.lobbyWaiting(missing))}</Text> : null}
            <Key
              label={L(copy.startGame)}
              variant="start"
              size="wide"
              disabled={missing > 0}
              onPress={() => {
                try {
                  room.start({ ...settings, hostId: hostId.current });
                } catch {
                  setFailed(true);
                }
              }}
            />
          </>
        }
      >
        <Text accessibilityRole="header" style={styles.title}>
          {L(copy.lobbyTitle)}
        </Text>
        {!rooms.online ? <Text style={styles.warn}>{L(copy.lobbyOffline)}</Text> : null}
        {link ? <rooms.QrCode link={link} code={room.code} size={200} locale={locale} /> : <Text style={styles.muted}>{L(copy.lobbyNoLink)}</Text>}
        {!link ? <Text style={styles.code}>{room.code.split('').join(' ')}</Text> : null}
        <Text style={styles.muted}>{L(copy.lobbyScan)}</Text>
        {requests(false)}
        <PlayerCups>
          {info.players.map((p, i) => (
            <PlayerCup key={p.id} name={p.name} fill={1} {...(p.avatar ? { avatar: p.avatar } : {})} {...(p.connected ? {} : { status: L(copy.away) })} enterDelay={i * 60} />
          ))}
        </PlayerCups>
      </Stage>
    );
  }

  const me = hostId.current;
  const table = room.viewFor({ kind: 'host' });
  // Host only: no cards, no score, so no player view; the host phone shows the table like the TV does.
  const view = hostOnly ? table : room.viewFor({ kind: 'player', playerId: me });
  if (!view || !table) return null;
  const menuKey = <IconKey icon="settings" accessibilityLabel={L(copy.menu)} onPress={() => setMenu(true)} tone="dark" />;
  // The host phone holds the full state; only this phone's settings sheet reads it.
  const full = settingsOpen ? room.snapshot().state : null;
  // DECISIONS #30: late joiners scan the same code mid-game, unless the host chose "lobby only".
  const canInvite = table.phase !== 'over' && room.snapshot().state?.settings.joinMidGame !== 'lobby-only';
  return (
    <View style={styles.fill}>
      {!hostOnly ? (
        <PlayerPhone
          locale={locale}
          view={view}
          me={me}
          send={(a) => {
            if (!act(a)) throw new Error('refused');
          }}
          corner={menuKey}
          sounds={tvOn}
          endKeys={{ onPlayAgain: () => setAgainOpen(true), onExit }}
        />
      ) : table.phase === 'over' ? (
        <AvatarsFromView players={table.players}>
          <EndStage locale={locale} table={table} darePicker={null} onChooseDare={() => {}} onPlayAgain={() => setAgainOpen(true)} onExit={onExit} />
        </AvatarsFromView>
      ) : (
        <>
          <AvatarsFromView players={table.players}>
            <TvScreen locale={locale} view={table} corner={menuKey} />
          </AvatarsFromView>
          <HeckleFeed locale={locale} view={table} />
          <RoundTwist locale={locale} view={table} />
        </>
      )}
      <Sheet visible={menu} onClose={() => setMenu(false)} closeLabel={L(copy.close)}>
        {table.phase !== 'over' ? (
          <Key
            label={L(table.paused ? copy.resume : copy.pause)}
            variant="primary"
            onPress={() => {
              act(table.paused ? { type: 'resume' } : { type: 'pause' });
              setMenu(false);
            }}
          />
        ) : null}
        {canInvite ? (
          <Key
            label={L(copy.invite)}
            variant="quiet"
            onPress={() => {
              setMenu(false);
              setInviteOpen(true);
            }}
          />
        ) : null}
        {table.phase !== 'over' ? (
          <Key
            label={L(copy.settingsNextRound)}
            variant="quiet"
            onPress={() => {
              setMenu(false);
              setSettingsOpen(true);
            }}
          />
        ) : null}
        {table.phase !== 'over' && menu ? (
          <GameMasterPanel
            locale={locale}
            table={table}
            dispatch={act}
            onDone={() => setMenu(false)}
            promptId={room.snapshot().state?.round?.prompt.id ?? null}
            answerCards={(() => {
              const st = room.snapshot().state;
              return st ? playedCards(st) : [];
            })()}
          />
        ) : null}
        {hostOnly && menu ? <SoundBoard locale={locale} /> : null}
        <Key label={L(copy.leave)} variant="ready" onPress={onExit} />
      </Sheet>
      <Sheet visible={inviteOpen || info.pending.length > 0} onClose={() => setInviteOpen(false)} title={L(copy.invite)} closeLabel={L(copy.close)}>
        {requests(true)}
        {inviteOpen && link ? <rooms.QrCode link={link} code={room.code} size={200} locale={locale} /> : null}
        {inviteOpen && !link ? <Text style={styles.inkCode}>{room.code.split('').join(' ')}</Text> : null}
        {inviteOpen ? <Text style={styles.ink}>{L(copy.inviteNote)}</Text> : null}
        <Key label={L(copy.done)} variant="primary" onPress={() => setInviteOpen(false)} />
      </Sheet>
      <Sheet visible={againOpen} onClose={() => setAgainOpen(false)} title={L(copy.againTitle)} closeLabel={L(copy.close)}>
        <Text style={styles.ink}>{L(copy.againDeck)}</Text>
        {(['bn', 'en'] as const).map((deck) => (
          // One primary key: the deck this game used.
          <Key
            key={deck}
            label={L(deck === 'bn' ? copy.againBangla : copy.againEnglish)}
            variant={deck === (room.snapshot().state?.settings.deckLanguage ?? locale) ? 'primary' : 'quiet'}
            onPress={() => restart(deck)}
          />
        ))}
        <Key
          label={L(copy.againSetup)}
          variant="quiet"
          onPress={() => {
            setAgainOpen(false);
            onPlayAgain();
          }}
        />
      </Sheet>
      <Sheet visible={settingsOpen} onClose={() => setSettingsOpen(false)} title={L(copy.settingsNextRound)} closeLabel={L(copy.done)}>
        {full ? (
          <SettingsPanel
            locale={locale}
            midGame
            settings={mergeSettings(full.settings, (full.pendingSettings ?? {}) as DeepPartial<MurubbiSettings>)}
            onChange={(patch) => act({ type: 'updateSettings', changes: patch })}
            onPreset={(id) => act({ type: 'preset', id })}
          />
        ) : null}
        <Key label={L(copy.done)} variant="primary" onPress={() => setSettingsOpen(false)} />
      </Sheet>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  title: { ...type.headline, color: c.paper },
  big: { ...type.title, color: c.paper },
  muted: { ...type.body, color: c.textMuted },
  warn: { ...type.body, color: c.marigold },
  code: { ...type.headline, color: c.marigold, textAlign: 'center' },
  pending: { gap: space[2] },
  ink: { ...type.body, color: c.ink },
  inkBig: { ...type.title, color: c.ink },
  inkCode: { ...type.headline, color: c.ink, textAlign: 'center' },
  row: { flexDirection: 'row', gap: space[2] },
  half: { flex: 1 },
});
