import type { GameScreenProps } from '@tamasha/core';
import { Key, space, type } from '@tamasha/ui';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, StyleSheet, Text, View } from 'react-native';
import {
  deckSize,
  DEFAULT_SETTINGS,
  hostOnlyCards,
  type HouseRules,
  type MafiaAction,
  type MafiaState,
  type PresetId,
  type RoleCounts,
  type RoleId,
} from './engine';
import { startDeal, type DealState } from './flow/deal';
import { act, presetDeck, seatCard, startGame } from './flow/game';
import { emptyDraft, toPlayers, type PlayersDraft } from './flow/players';
import { addGame, EMPTY_HANGOUT, type Hangout } from './flow/hangout';
import { IDLE_LOCK_MS, shouldLock } from './flow/lock';
import { DEFAULT_MODE, type ModeChoice } from './flow/mode';
import { dawn } from './flow/night';
import { EMPTY_NOTES, parseNotes, type HostNotes } from './flow/notes';
import { dayPlaceFor, narratedPlaceFor, nightPlaceFor, parsePlace, type Place } from './flow/place';
import { EMPTY_LIBRARY, type Library } from './flow/library';
import { appBlockedRoles } from './flow/narrator';
import { canDealSameSetup } from './flow/quickStart';
import { isResumable, SAVE_VERSION, type SavedGame } from './flow/save';
import { DayScreen } from './screens/DayScreen';
import { DealScreen } from './screens/DealScreen';
import { EndScreen } from './screens/EndScreen';
import { HowToPlayScreen, RoleHelpScreen } from './screens/HelpScreens';
import { HostPlayersScreen } from './screens/HostPlayersScreen';
import { HouseRulesScreen } from './screens/HouseRulesScreen';
import { NarratedNightScreen } from './screens/NarratedNightScreen';
import { NightScreen } from './screens/NightScreen';
import { ModeScreen } from './screens/ModeScreen';
import { PlayersScreen } from './screens/PlayersScreen';
import { PracticeScreen } from './screens/PracticeScreen';
import { RolesScreen } from './screens/RolesScreen';
import { c } from './screens/parts';
import { PinResetWarning, UnlockScreen } from './screens/UnlockScreen';
import { setCardPhotos } from './flow/cardPhotos';
import { clearRoomSave, clearSave, loadCards, loadPhotos, loadHangout, writeCards, loadRoomSave, writeRoomSave, loadLastSetup, loadLibrary, loadSave, writeHangout, writeLastSetup, writeLibrary, writeSave } from './screens/useSave';
import { LibraryScreen } from './screens/LibraryScreen';
import { CardsOutScreen, LobbyScreen, PausePanel, PhonesNightScreen, ReactionToast, RoomBanner } from './screens/PhonesHostScreens';
import { CardsScreen } from './screens/CardsScreen';
import { CreatorNameScreen, CreatorScreen } from './screens/CreatorScreen';
import { cardsInDeck, EMPTY_BOX, saveCard, type CardBox } from './flow/customCards';
import { useHostRoom, type RoomRestore } from './screens/useHostRoom';
import { isRoomResumable, ROOM_SAVE_VERSION, roomSaveAction, type SavedRoom } from './flow/roomSave';
import { hostStage, phoneSettings, seatLeftOut, seatsIn } from './flow/lobby';
import { numberedName, playerCountLabel, s } from './strings';

type Step =
  | { kind: 'loading' }
  | { kind: 'resume'; save: SavedGame }
  /** Everyone's phones: a room the host app was closed on. */
  | { kind: 'resume-room'; save: SavedRoom }
  | { kind: 'mode' }
  | { kind: 'players' }
  /** Everyone's phones: the room's lobby, in place of typing names. */
  | { kind: 'lobby' }
  /** Everyone's phones with the app narrating: the creator plays, so they give their name first. */
  | { kind: 'creator' }
  | { kind: 'roles' }
  | { kind: 'rules' }
  | { kind: 'deal'; deal: DealState }
  | { kind: 'unlock' }
  | { kind: 'play' }
  /** Everyone's phones, human host: the game runs in the room; this phone is the host's control room. */
  | { kind: 'phones' };

/** Fresh randomness for each deal. Read here, outside the engine, and passed in through EngineContext. */
const seed = () => Math.floor(Math.random() * 2 ** 31);

/**
 * Mafia root screen: owns every step inside the game (spec "Screen flows: stage 1").
 * One phone, human host: Players -> Roles -> House rules + PIN -> Deal -> PIN unlock
 * -> night and day until someone wins -> End.
 */
export function MafiaScreen({ locale, onExit, familyFriendly = true, rooms }: GameScreenProps) {
  const [mode, setMode] = useState<ModeChoice>(DEFAULT_MODE);
  const [draft, setDraft] = useState<PlayersDraft>(emptyDraft);
  const [preset, setPreset] = useState<PresetId>('party');
  // The host's swapped deck, or null for the preset as it stands.
  const [customDeck, setCustomDeck] = useState<RoleCounts | null>(null);
  const [rules, setRules] = useState<HouseRules>(DEFAULT_SETTINGS.houseRules);
  // Role limits from a library setup (spec "Setup library": a file holds role limits); defaults otherwise.
  const [limits, setLimits] = useState(DEFAULT_SETTINGS.limits);
  const [library, setLibrary] = useState<Library>(EMPTY_LIBRARY);
  const [showLibrary, setShowLibrary] = useState(false);
  // My cards (spec "Custom cards"), on this phone.
  const [cardBox, setCardBox] = useState<CardBox>(EMPTY_BOX);
  const [showCards, setShowCards] = useState(false);
  const [pin, setPin] = useState('');
  const [game, setGame] = useState<MafiaState | null>(null);
  const [step, setStep] = useState<Step>({ kind: 'loading' });
  // One seed per night: the host's result signals and the dawn resolution must agree.
  const [nightSeed, setNightSeed] = useState(seed);
  const [hostTools, setHostTools] = useState(false);
  // Host tools opened from the table-safe day screen ask for the PIN first (Screen flows 7).
  const [hostGate, setHostGate] = useState(false);
  const [hostNotes, setHostNotes] = useState<HostNotes>(EMPTY_NOTES);
  // Where the host is inside the night or day; saved so a resume lands on the same call.
  const [place, setPlace] = useState<Place | null>(null);
  const [help, setHelp] = useState<'how' | 'roles' | 'practice' | null>(null);
  // Host lock (spec "Host mode"): closed or idle locks the host screen; a reset PIN warns the table.
  const [locked, setLocked] = useState(false);
  const [pinWarning, setPinWarning] = useState(false);
  const lastTouch = useRef(Date.now());
  // Everyone's phones (DECISIONS #1): the room stays open from the lobby through the end of the game.
  const onPhones = mode.phones === 'own-phones';
  const roomOpen = onPhones && (step.kind === 'lobby' || step.kind === 'roles' || step.kind === 'rules' || step.kind === 'phones');
  // A room reopened from its save: same code and players; phones with their token come straight back.
  const [restore, setRestore] = useState<RoomRestore | null>(null);
  const notesRef = useRef(hostNotes);
  notesRef.current = hostNotes;
  const saveRoom = useCallback((snapshot: SavedRoom['snapshot'], hostId: string) => {
    const todo = roomSaveAction(snapshot);
    if (todo === 'write') writeRoomSave({ version: ROOM_SAVE_VERSION, snapshot, hostId, hostNotes: notesRef.current });
    else if (todo === 'clear') clearRoomSave();
  }, []);
  // With the app narrating on phones the creator plays under their own name; a human host sits as "Host".
  const appOnPhones = onPhones && mode.narrator === 'app';
  const [creatorName, setCreatorName] = useState('');
  const host = useHostRoom(rooms, roomOpen, appOnPhones ? creatorName.trim() || s.hostSeat[locale] : s.hostSeat[locale], restore, saveRoom);
  const leftOut = seatLeftOut(host.hostId, appOnPhones);
  const phonesGame = step.kind === 'phones' ? host.game : null;
  // Hangout scoreboard: each finished game scores once.
  const [hangout, setHangout] = useState<Hangout>(EMPTY_HANGOUT);
  const scored = useRef<MafiaState | null>(null);
  useEffect(() => {
    loadHangout().then(setHangout);
    loadLibrary().then(setLibrary);
    loadCards().then(setCardBox);
    loadPhotos().then(setCardPhotos);
  }, []);
  useEffect(() => {
    const done = phonesGame ?? game;
    if (!done || done.phase.kind !== 'over' || scored.current === done) return;
    scored.current = done;
    setHangout((h) => {
      const next = addGame(h, done);
      writeHangout(next);
      return next;
    });
  }, [game, phonesGame]);

  // Resume a game the app was closed on (spec "Saving and reconnecting").
  useEffect(() => {
    let live = true;
    Promise.all([loadSave(), loadLastSetup(), loadRoomSave()]).then(([save, last, room]) => {
      if (!live) return;
      setDraft(last.draft);
      setPreset(last.preset);
      setCustomDeck(last.customDeck);
      setRules(last.rules);
      setMode(last.mode);
      // A room needs the joining services; without them it cannot come back.
      setStep(isResumable(save) ? { kind: 'resume', save } : isRoomResumable(room) && rooms ? { kind: 'resume-room', save: room } : { kind: 'mode' });
    });
    return () => {
      live = false;
    };
  }, []);

  // Save after every action. Only the host phone holds this; it never leaves it.
  useEffect(() => {
    if (!game) return;
    if (game.phase.kind === 'over') return clearSave();
    if (step.kind !== 'deal' && step.kind !== 'unlock' && step.kind !== 'play') return;
    writeSave({
      version: SAVE_VERSION,
      draft,
      preset,
      rules,
      pin,
      game,
      nightSeed,
      hostNotes,
      place,
      step: step.kind === 'deal' ? { kind: 'deal', deal: step.deal } : { kind: 'play' },
    });
  }, [game, step, pin, nightSeed, draft, preset, rules, hostNotes, place]);

  // With the app narrating there is no host and no PIN, so nothing locks.
  const narrated = game?.settings.narrator === 'app';
  const playing = step.kind === 'play' && !narrated;
  useEffect(() => {
    if (!playing) return;
    const sub = AppState.addEventListener('change', (st) => {
      if (st !== 'active') setLocked(true);
    });
    const idle = setInterval(() => {
      if (shouldLock(lastTouch.current, Date.now())) setLocked(true);
    }, IDLE_LOCK_MS / 10);
    return () => {
      sub.remove();
      clearInterval(idle);
    };
  }, [playing]);

  // The host's notes change without a room change; save them too.
  useEffect(() => {
    if (step.kind !== 'phones' || !host.room || !host.hostId) return;
    saveRoom(host.room.snapshot(), host.hostId);
  }, [hostNotes, step.kind, host.room, host.hostId, saveRoom]);

  const resumeRoom = (save: SavedRoom) => {
    setMode({ ...mode, phones: 'own-phones', narrator: save.snapshot.state?.settings.narrator === 'app' ? 'app' : 'host' });
    setHostNotes(parseNotes(save.hostNotes));
    setPlace(null);
    setRestore({ snapshot: save.snapshot, hostId: save.hostId });
    setStep({ kind: 'phones' });
  };

  const resume = (save: SavedGame) => {
    setDraft(save.draft);
    setPreset(save.preset);
    setRules(save.rules);
    setPin(save.pin);
    setGame(save.game);
    setNightSeed(save.nightSeed);
    setHostNotes(parseNotes(save.hostNotes));
    setPlace(parsePlace(save.place));
    setStep(save.step.kind === 'deal' ? { kind: 'deal', deal: save.step.deal } : save.game.settings.narrator === 'app' ? { kind: 'play' } : { kind: 'unlock' });
  };
  const players = step.kind === 'lobby' || ((step.kind === 'roles' || step.kind === 'rules') && onPhones)
    ? (host.info ? seatsIn(host.info, leftOut) : []).map((p) => ({ id: p.id, name: p.name }))
    : toPlayers(draft, (i) => numberedName(i, locale));

  const chosenSettings = () => ({
    ...DEFAULT_SETTINGS,
    setup: customDeck && deckSize(customDeck) === players.length ? ({ kind: 'custom', roles: customDeck } as const) : ({ kind: 'preset', preset } as const),
    houseRules: rules,
    limits,
    narrator: mode.narrator,
    customCards: customDeck ? cardsInDeck(customDeck, cardBox.cards) : [],
  });

  const hostDispatch = host.dispatch;
  const startFirstPhase = useCallback(() => hostDispatch({ type: 'start' }), [hostDispatch]);

  /** Everyone's phones: deal to the room; each phone gets only its own view. */
  const startPhones = () => {
    if (!host.hostId) return;
    writeLastSetup({ draft, preset, customDeck, rules, mode });
    setHostNotes(EMPTY_NOTES);
    setPlace(null);
    if (host.start(phoneSettings(chosenSettings(), host.hostId, appOnPhones))) setStep({ kind: 'phones' });
  };

  const deal = () => {
    const settings = {
      ...DEFAULT_SETTINGS,
      setup: customDeck ? ({ kind: 'custom', roles: customDeck } as const) : ({ kind: 'preset', preset } as const),
      houseRules: rules,
      limits,
      narrator: mode.narrator,
      customCards: customDeck ? cardsInDeck(customDeck, cardBox.cards) : [],
    };
    const state = startGame(settings, players, seed(), Date.now());
    writeLastSetup({ draft, preset, customDeck, rules, mode });
    setGame(state);
    setHostNotes(EMPTY_NOTES);
    setPlace(null);
    setStep({ kind: 'deal', deal: startDeal(state.players.length) });
  };

  /** Host actions go through the engine; an illegal one leaves the game as it was. */
  const dispatch = (action: MafiaAction) => {
    if (!game) return;
    try {
      setGame(act(game, action, seed(), Date.now()));
    } catch {
      // The screens only offer legal actions; a stale tap is ignored.
    }
  };

  const helpScreen = (() => {
    if (help === 'how') return <HowToPlayScreen locale={locale} onClose={() => setHelp(null)} />;
    if (help === 'practice') return <PracticeScreen locale={locale} onClose={() => setHelp(null)} />;
    if (help !== 'roles') return null;
    // During play: the cards actually dealt. Before the deal: the chosen setup's cards.
    const roles: RoleId[] =
      phonesGame
        ? [...new Set(phonesGame.players.map((p) => p.role))]
        : game && step.kind === 'play'
        ? [...new Set(game.players.map((p) => p.role))]
        : (Object.keys(customDeck ?? presetDeck(preset, players.length) ?? {}) as RoleId[]);
    return <RoleHelpScreen locale={locale} roles={roles} onClose={() => setHelp(null)} />;
  })();
  if (helpScreen && step.kind !== 'play' && step.kind !== 'phones') return helpScreen;
  const warning = pinWarning ? <PinResetWarning locale={locale} onDone={() => setPinWarning(false)} /> : null;
  if (warning && step.kind !== 'play') return warning;

  switch (step.kind) {
    case 'loading':
      return <View style={styles.wall} />;
    case 'resume':
      return (
        <View style={[styles.wall, styles.centre]}>
          <Text accessibilityRole="header" style={[type.title, styles.paper]}>
            {s.resumeTitle[locale]}
          </Text>
          <Text style={[type.body, styles.muted]}>{s.resumeHint[locale]}</Text>
          <Key label={s.resume[locale]} onPress={() => resume(step.save)} />
          <Key
            label={s.newGame[locale]}
            variant="quiet"
            onPress={() => {
              clearSave();
              setStep({ kind: 'mode' });
            }}
          />
        </View>
      );
    case 'resume-room':
      return (
        <View style={[styles.wall, styles.centre]}>
          <Text accessibilityRole="header" style={[type.title, styles.paper]}>
            {s.resumeRoomTitle[locale]}
          </Text>
          <Text style={[type.body, styles.muted]}>{s.resumeRoomHint[locale]}</Text>
          <Key label={s.resume[locale]} onPress={() => resumeRoom(step.save)} />
          <Key
            label={s.newGame[locale]}
            variant="quiet"
            onPress={() => {
              clearRoomSave();
              setStep({ kind: 'mode' });
            }}
          />
        </View>
      );
    case 'mode':
      return (
        <ModeScreen
          locale={locale}
          mode={mode}
          onMode={setMode}
          onBack={onExit}
          onHowToPlay={() => setHelp('how')}
          onPractice={() => setHelp('practice')}
          onNext={() => setStep({ kind: onPhones ? (mode.narrator === 'app' ? 'creator' : 'lobby') : 'players' })}
          canJoin={!!rooms}
          onSameTable={
            canDealSameSetup({ draft, preset, customDeck, rules, mode })
              ? () => {
                  if (customDeck && deckSize(customDeck) !== players.length) setCustomDeck(null);
                  setStep({ kind: 'rules' });
                }
              : undefined
          }
          sameTableNote={`${playerCountLabel(players.length, locale)} · ${s[preset][locale]}${customDeck && deckSize(customDeck) === players.length ? ` (${s.swapped[locale]})` : ''}`}
        />
      );
    case 'creator':
      return <CreatorNameScreen locale={locale} name={creatorName} onName={setCreatorName} onBack={() => setStep({ kind: 'mode' })} onNext={() => setStep({ kind: 'lobby' })} />;
    case 'lobby':
      if (!rooms) return null;
      return (
        <LobbyScreen
          locale={locale}
          rooms={rooms}
          room={host.room}
          info={host.info}
          hostId={leftOut}
          creatorPlays={appOnPhones}
          failed={host.failed}
          onRetry={host.retry}
          onBack={() => setStep({ kind: 'mode' })}
          onNext={() => {
            if (customDeck && deckSize(customDeck) !== players.length) setCustomDeck(null);
            setStep({ kind: 'roles' });
          }}
        />
      );
    case 'players':
      return (
        <PlayersScreen
          locale={locale}
          draft={draft}
          onChange={setDraft}
          onBack={() => setStep({ kind: 'mode' })}
          onNext={() => {
            // A swapped deck sized for another table no longer fits: start again from the preset.
            if (customDeck && deckSize(customDeck) !== players.length) setCustomDeck(null);
            setStep({ kind: 'roles' });
          }}
        />
      );
    case 'roles':
      if (showCards)
        return (
          <CardsScreen
            locale={locale}
            box={cardBox}
            onBox={(box) => {
              setCardBox(box);
              writeCards(box);
            }}
            onClose={() => setShowCards(false)}
          />
        );
      if (showLibrary)
        return (
          <LibraryScreen
            locale={locale}
            library={library}
            onLibrary={(lib) => {
              setLibrary(lib);
              writeLibrary(lib);
            }}
            table={players.length}
            mode={mode}
            onUsePreset={(p) => {
              setPreset(p);
              setCustomDeck(null);
              setLimits(DEFAULT_SETTINGS.limits);
              setShowLibrary(false);
            }}
            onUseSetup={(setup) => {
              // A shared setup's own cards join My cards, so its deck can be dealt.
              if (setup.customCards.length > 0) {
                const box = setup.customCards.reduce(saveCard, cardBox);
                setCardBox(box);
                writeCards(box);
              }
              setCustomDeck(setup.roles);
              setRules(setup.rules);
              setLimits(setup.limits);
              setShowLibrary(false);
            }}
            onClose={() => setShowLibrary(false)}
          />
        );
      return (
        <RolesScreen
          onRoleHelp={() => setHelp('roles')}
          locale={locale}
          playerCount={players.length}
          preset={preset}
          deck={customDeck ?? presetDeck(preset, players.length) ?? {}}
          edited={customDeck !== null}
          onPreset={(p) => {
            setPreset(p);
            setCustomDeck(null);
          }}
          onDeck={setCustomDeck}
          onLibrary={() => setShowLibrary(true)}
          onCards={() => setShowCards(true)}
          cards={cardBox.cards}
          blocked={
            mode.narrator === 'app'
              ? [
                  // Jailor, Medium and Little Girl need private phones: blocked only on one phone.
                  ...(onPhones ? [] : appBlockedRoles(customDeck ?? presetDeck(preset, players.length) ?? {})),
                  ...(hostOnlyCards(cardBox.cards, customDeck ?? {}, 'app') as RoleId[]),
                ]
              : []
          }
          onBack={() => setStep({ kind: onPhones ? 'lobby' : 'players' })}
          onNext={() => setStep({ kind: 'rules' })}
        />
      );
    case 'rules':
      return (
        <HouseRulesScreen
          locale={locale}
          mode={mode.phones}
          needsPin={mode.narrator === 'host' && !onPhones}
          rules={rules}
          onRules={setRules}
          pin={pin}
          onPin={setPin}
          onBack={() => setStep({ kind: 'roles' })}
          onNext={onPhones ? startPhones : deal}
        />
      );
    case 'deal':
      if (!game) return null;
      return (
        <DealScreen
          locale={locale}
          names={game.players.map((p) => p.name)}
          deal={step.deal}
          cardFor={(i) => seatCard(game, i)}
          onChange={(d) => setStep({ kind: 'deal', deal: d })}
          onRedeal={(d) => {
            setGame(act(game, { type: 'redeal' }, seed(), Date.now()));
            setStep({ kind: 'deal', deal: d });
          }}
          narrated={narrated}
          onHandOff={() => {
            if (!narrated) return setStep({ kind: 'unlock' });
            dispatch({ type: 'start' });
            setStep({ kind: 'play' });
          }}
        />
      );
    case 'unlock':
      return (
        <UnlockScreen
          locale={locale}
          pin={pin}
          onUnlock={() => {
            if (game?.phase.kind === 'deal') dispatch({ type: 'start' });
            lastTouch.current = Date.now();
            setStep({ kind: 'play' });
          }}
          onPinReset={(p) => {
            setPin(p);
            setPinWarning(true);
            if (game?.phase.kind === 'deal') dispatch({ type: 'start' });
            lastTouch.current = Date.now();
            setStep({ kind: 'play' });
          }}
        />
      );
    case 'phones': {
      if (!phonesGame)
        return (
          <View style={[styles.wall, styles.centre]}>
            <Text style={[type.body, styles.muted]}>{host.failed ? s.lobbyFailed[locale] : s.lobbyOpening[locale]}</Text>
            {host.failed && <Key label={s.tryAgain[locale]} onPress={host.retry} />}
            {host.failed && (
              <Key
                label={s.newGame[locale]}
                variant="quiet"
                onPress={() => {
                  clearRoomSave();
                  setRestore(null);
                  setStep({ kind: 'mode' });
                }}
              />
            )}
          </View>
        );
      const pg = phonesGame;
      const stage = hostStage(pg);
      const banner =
        host.room && host.info ? (
          <>
            <RoomBanner locale={locale} room={host.room} info={host.info} hostId={leftOut} />
            <PausePanel locale={locale} game={pg} info={host.info} hostId={leftOut} dispatch={host.dispatch} />
          </>
        ) : null;
      const tools = (
        <>
          {hostTools && (
            <View style={StyleSheet.absoluteFill}>
              <HostPlayersScreen
                locale={locale}
                game={pg}
                dispatch={host.dispatch}
                onClose={() => setHostTools(false)}
                onRoleHelp={() => setHelp('roles')}
                notes={hostNotes}
                onNotes={setHostNotes}
              />
            </View>
          )}
          {helpScreen && <View style={StyleSheet.absoluteFill}>{helpScreen}</View>}
          <ReactionToast locale={locale} game={pg} />
        </>
      );
      // The app narrates: the creator plays on this phone and it runs the game (spec "Modes").
      if (pg.settings.narrator === 'app' && stage.kind !== 'over' && host.hostId)
        return (
          <View style={styles.fill}>
            {banner}
            <CreatorScreen locale={locale} game={pg} me={host.hostId} dispatch={host.dispatch} />
          </View>
        );
      if (stage.kind === 'deal')
        return (
          <View style={styles.fill}>
            {banner}
            <CardsOutScreen locale={locale} game={pg} onStart={startFirstPhase} />
          </View>
        );
      if (stage.kind === 'night')
        return (
          <View style={styles.fill}>
            {banner}
            <PhonesNightScreen locale={locale} game={pg} waiting={stage.waiting} mafiaAgreed={stage.mafiaAgreed} dispatch={host.dispatch} onHostTools={() => setHostTools(true)} />
            {tools}
          </View>
        );
      if (stage.kind === 'day')
        return (
          <View style={styles.fill}>
            {banner}
            <DayScreen key={`phones-day-${pg.phase.kind === 'day' ? pg.phase.day : 0}`} locale={locale} game={pg} familyFriendly={familyFriendly} dispatch={host.dispatch} phones onHostTools={() => setHostTools(true)} />
            {tools}
          </View>
        );
      return (
        <EndScreen
          locale={locale}
          game={pg}
          hangout={hangout}
          familyFriendly={familyFriendly}
          onNewHangout={() => {
            setHangout(EMPTY_HANGOUT);
            writeHangout(EMPTY_HANGOUT);
          }}
          // Same table again: the room deals afresh with the same setup; nobody scans in again.
          // If the room cannot (it closed), open a fresh one and the table scans in.
          onAgain={() => {
            setHostTools(false);
            setHostNotes(EMPTY_NOTES);
            if (host.restart(pg.settings)) return;
            setRestore(null);
            host.retry();
            setStep({ kind: 'lobby' });
          }}
          onPlayers={() => {
            setHostTools(false);
            setRestore(null);
            setStep({ kind: 'mode' });
          }}
        />
      );
    }
    case 'play':
      if (!game) return null;
      if (game.phase.kind === 'night' || game.phase.kind === 'day') {
        // Host tools sit over the current screen, so closing them keeps the night's place and the timer.
        return (
          <View
            style={styles.fill}
            onTouchStart={() => {
              lastTouch.current = Date.now();
            }}
          >
            {renderPlay(game)}
            {hostTools && (
              <View style={StyleSheet.absoluteFill}>
                <HostPlayersScreen
                  locale={locale}
                  game={game}
                  dispatch={dispatch}
                  onClose={() => setHostTools(false)}
                  onRoleHelp={() => setHelp('roles')}
                  notes={hostNotes}
                  onNotes={setHostNotes}
                />
              </View>
            )}
            {hostGate && !locked && (
              <View style={StyleSheet.absoluteFill}>
                <UnlockScreen
                  locale={locale}
                  pin={pin}
                  onCancel={() => setHostGate(false)}
                  onUnlock={() => {
                    lastTouch.current = Date.now();
                    setHostGate(false);
                    setHostTools(true);
                  }}
                />
              </View>
            )}
            {helpScreen && <View style={StyleSheet.absoluteFill}>{helpScreen}</View>}
            {warning && <View style={StyleSheet.absoluteFill}>{warning}</View>}
            {locked && (
              <View style={StyleSheet.absoluteFill}>
                <UnlockScreen
                  locale={locale}
                  pin={pin}
                  onUnlock={() => {
                    lastTouch.current = Date.now();
                    setLocked(false);
                  }}
                  onPinReset={(p) => {
                    setPin(p);
                    lastTouch.current = Date.now();
                    setLocked(false);
                    setPinWarning(true);
                  }}
                />
              </View>
            )}
          </View>
        );
      }
      return renderPlay(game);
  }

  function renderPlay(game: MafiaState) {
    if (game.phase.kind === 'night' && narrated) {
      return (
        <NarratedNightScreen
          key={`narrated-${game.phase.night}`}
          locale={locale}
          game={game}
          seed={nightSeed}
          onGame={setGame}
          resume={narratedPlaceFor(place, game)}
          onPlace={setPlace}
          onDawn={(resolved) => {
            setGame(resolved);
            setNightSeed(seed());
          }}
        />
      );
    }
    if (game.phase.kind === 'night') {
      return (
        <NightScreen
          key={`night-${game.phase.night}`}
          locale={locale}
          game={game}
          seed={nightSeed}
          onGame={setGame}
          onHostTools={() => setHostTools(true)}
          resume={nightPlaceFor(place, game)}
          onPlace={setPlace}
          onDawn={() => {
            setGame(dawn(game, nightSeed, Date.now()));
            setNightSeed(seed());
          }}
        />
      );
    }
    if (game.phase.kind === 'day')
      return (
        <DayScreen
          key={`day-${game.phase.day}`}
          locale={locale}
          game={game}
          familyFriendly={familyFriendly}
          dispatch={dispatch}
          narrated={narrated}
          onHostTools={narrated ? undefined : () => setHostGate(true)}
          resume={dayPlaceFor(place, game)}
          onPlace={setPlace}
        />
      );
    if (game.phase.kind === 'over') {
      return (
        <EndScreen
          locale={locale}
          game={game}
          hangout={hangout}
          familyFriendly={familyFriendly}
          onNewHangout={() => {
            setHangout(EMPTY_HANGOUT);
            writeHangout(EMPTY_HANGOUT);
          }}
          onAgain={() => {
            setHostTools(false);
            deal();
          }}
          onPlayers={() => {
            setHostTools(false);
            setStep({ kind: 'players' });
          }}
        />
      );
    }
    return null;
  }
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  wall: { flex: 1, backgroundColor: c.wall },
  centre: { padding: space[4], gap: space[4], justifyContent: 'center' },
  paper: { color: c.paper },
  muted: { color: c.textMuted },
});
