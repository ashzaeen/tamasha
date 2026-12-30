import type { GameId, Locale, LocalizedText } from '@tamasha/core';
import {
  BrickPhone,
  Cassette,
  Clothesline,
  colors,
  Crow,
  Kite,
  OldTv,
  Shelf,
  SHELF_SPOTS,
  ShelfSpot,
  ShuttedShop,
  Sky,
  SpeechBubble,
  spring,
  StreetCat,
  Wall,
} from '@tamasha/ui';
import { router, useFocusEffect } from 'expo-router';
import { memo, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { AppState, StyleSheet, useWindowDimensions, View } from 'react-native';
import { GestureHandlerRootView, ScrollView as GestureScrollView } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedReaction,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';
import { findGame } from '../games';
import { setFamilyFriendly, setLocale, settingsLoaded, updateSettings, useSettings } from '../state/settings';
import { Notices } from './art/Notices';
import { PaperGrain } from './art/PaperGrain';
import { SeasonDecor, WallDecor } from './art/SceneDecor';
import { GameCards } from './GameCards';
import { FamilySwitch, IconKey, LangSwitch, Logo, SeasonChip } from './Header';
import type { ShelfObject } from './logic';
import { Blackout, Confetti, Rain } from './Overlays';
import { Press } from './press';
import { a11y, backLines, eventLines, homeText, introLine, seasonNames } from './strings';
import { useHomeScene } from './useHomeScene';

const c = colors('blackout');

/**
 * The gesture-handler scroll view: on Android its native scroll gesture and the
 * cards' and keys' taps negotiate, so a drag that starts on a card scrolls and
 * cancels the tap instead of being swallowed by it.
 */
const HomeScroll = Animated.createAnimatedComponent(GestureScrollView);

/** Home is laid out on the mock's 390-wide board and scaled to the phone. */
const STAGE = { width: 390, height: 1884 } as const;
/** Wider than this (tablets, desktop web) the board stops growing and centres. */
const MAX_STAGE_PX = 520;
/** The sky drifts at this share of the scroll, so it feels far away. */
const SKY_PARALLAX = 0.35;

function meta(id: GameId) {
  const g = findGame(id);
  if (!g) throw new Error(`Game ${id} is not registered in src/games.ts`);
  return g.meta;
}

/** The three game cards' meta, looked up once: a stable prop keeps GameCards from redrawing. */
const GAMES = { ashtesi: meta('ashtesi'), murubbi: meta('murubbi'), mafia: meta('mafia') };

/**
 * The shelf and its objects, redrawn only when the set or the language changes
 * (the cassette label is in words), not on every bubble line or blackout.
 */
const HomeShelf = memo(function HomeShelf({ set, locale }: { set: readonly ShelfObject[]; locale: Locale }) {
  return (
    <Shelf>
      {set.map((o) =>
        o === 'tv' ? (
          <ShelfSpot key="tv" x={SHELF_SPOTS.left}>
            <OldTv />
          </ShelfSpot>
        ) : o === 'cassette' ? (
          <ShelfSpot key="cassette" x={SHELF_SPOTS.right}>
            <Cassette label={homeText.nineties[locale]} />
          </ShelfSpot>
        ) : (
          <ShelfSpot key="phone" x={SHELF_SPOTS.middle}>
            <BrickPhone />
          </ShelfSpot>
        ),
      )}
    </Shelf>
  );
});

const openPacks = () => router.push('/packs');
const openSettings = () => router.push('/settings');

/**
 * Scenery is drawing, not content: screen readers skip it. What it does is
 * reachable through the labelled tap zones laid over it.
 */
const SCENERY = {
  'aria-hidden': true,
  accessibilityElementsHidden: true,
  importantForAccessibility: 'no-hide-descendants',
} as const;

/** A spot on the stage, in board units. `scenery` hides it from screen readers. */
function At({ x, y, children, z, scenery }: { x: number; y: number; children: ReactNode; z?: number; scenery?: boolean }) {
  return (
    <View style={[styles.at, { left: x, top: y, zIndex: z }]} {...(scenery ? SCENERY : null)}>
      {children}
    </View>
  );
}

/**
 * A piece of the drawing that hops when poked: a quick lift that springs back
 * down. Under reduced motion it just stays put (the bubble still answers).
 */
function usePoke() {
  const reduced = useReducedMotion();
  const y = useSharedValue(0);
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  const poke = useCallback(() => {
    if (reduced) return;
    y.value = withSequence(withTiming(-7, { duration: 90 }), withSpring(0, spring.popIn));
  }, [reduced, y]);
  return [style, poke] as const;
}

/** An invisible tap target over a piece of the drawing. */
function TapZone({ x, y, w, h, label, onPress }: { x: number; y: number; w: number; h: number; label: string; onPress: () => void }) {
  return (
    <Press onPress={onPress} label={label} sink={0} style={[styles.at, { left: x, top: y, width: w, height: h }]}>
      <View style={StyleSheet.absoluteFill} />
    </Press>
  );
}

/**
 * Home - Alive (docs/design/mocks): a Dhaka rooftop and wall during
 * load-shedding. Three game cards, the বাং | EN and Family friendly switches,
 * and a scene that answers back when poked.
 */
export function HomeScreen() {
  const { locale, familyFriendly } = useSettings();
  const s = (t: LocalizedText) => t[locale];
  const { width: winW, height: winH } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const reduced = useReducedMotion();

  // Pause timers and loops when home is covered by a game or the app is in the background.
  const [focused, setFocused] = useState(true);
  const [foreground, setForeground] = useState(AppState.currentState !== 'background');
  const lastGame = useRef<GameId | null>(null);
  const [backFrom, setBackFrom] = useState<{ id: GameId; n: number } | null>(null);
  useFocusEffect(
    useCallback(() => {
      setFocused(true);
      // Back from a game: the crow teases the game just played.
      const id = lastGame.current;
      if (id) {
        lastGame.current = null;
        setBackFrom((b) => ({ id, n: (b?.n ?? 0) + 1 }));
      }
      return () => setFocused(false);
    }, []),
  );
  useEffect(() => {
    const sub = AppState.addEventListener('change', (st) => setForeground(st === 'active'));
    return () => sub.remove();
  }, []);
  const active = focused && foreground;
  const scene = useHomeScene(active);
  const { setLine } = scene;
  useEffect(() => {
    const line = backFrom ? backLines[backFrom.id] : undefined;
    if (line) setLine(line);
  }, [backFrom, setLine]);
  // First run: the crow introduces itself once, after the remembered settings load.
  const { introSeen } = useSettings();
  useEffect(() => {
    if (settingsLoaded() && !introSeen) {
      setLine(introLine);
      updateSettings({ introSeen: true });
    }
  }, [introSeen, setLine]);
  const [crowHop, pokeCrow] = usePoke();
  const [kiteHop, pokeKite] = usePoke();
  const [clothHop, pokeCloth] = usePoke();
  const [catHop, pokeCat] = usePoke();

  const stageW = Math.min(winW, MAX_STAGE_PX);
  const k = stageW / STAGE.width;
  const left = (winW - stageW) / 2;

  // Scroll: parallax for the sky, and stop drawing loops that are off screen.
  const scrollY = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => {
    scrollY.value = e.contentOffset.y;
  });
  const [skyOnScreen, setSkyOnScreen] = useState(true);
  const [shopOnScreen, setShopOnScreen] = useState(false);
  const shopTop = insets.top + 1456 * k;
  useAnimatedReaction(
    () => [scrollY.value < insets.top + 330 * k, scrollY.value + winH > shopTop] as const,
    (now, before) => {
      if (!before || now[0] !== before[0]) scheduleOnRN(setSkyOnScreen, now[0]);
      if (!before || now[1] !== before[1]) scheduleOnRN(setShopOnScreen, now[1]);
    },
    [insets.top, k, winH, shopTop],
  );
  const skyDrift = useAnimatedStyle(() => ({
    transform: [{ translateY: reduced ? 0 : (Math.max(0, scrollY.value) * SKY_PARALLAX) / k }],
  }));

  const skyPaused = !active || !skyOnScreen;
  // Stable handlers, so the memoised cards and switches skip redraws on every new line.
  const { say } = scene;
  const open = useCallback(
    (id: GameId) => {
      say(id === 'ashtesi' ? 'ras' : id === 'murubbi' ? 'mur' : 'maf');
      lastGame.current = id;
      router.push(`/game/${id}`);
    },
    [say],
  );
  const toggleFamily = useCallback(
    (next: boolean) => {
      setFamilyFriendly(next);
      setLine(next ? eventLines.familyOn : eventLines.familyOff);
    },
    [setLine],
  );

  return (
    <GestureHandlerRootView style={styles.root}>
      <HomeScroll
        onScroll={onScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        style={styles.root}
        contentContainerStyle={{ height: insets.top + STAGE.height * k + insets.bottom }}
      >
        {/* The night above the board, under the status bar. */}
        <View style={[styles.night, { height: insets.top + 300 * k }]} {...SCENERY} />
        <View
          style={[
            styles.stage,
            { left, top: insets.top, width: STAGE.width, height: STAGE.height, transform: [{ scale: k }] },
          ]}
        >
          {/* Content first, so screen readers reach the title, switches and games before
              the scenery; drawn above the scene with zIndex. */}
          <View style={styles.content} pointerEvents="box-none">
            {/* Header. */}
            <At x={18} y={20}>
              <Logo locale={locale} />
            </At>
            <View style={[styles.at, styles.keys, { right: 16, top: 16 }]}>
              <IconKey icon="packs" label={a11y.packs[locale]} onPress={openPacks} />
              <IconKey icon="settings" label={a11y.settings[locale]} onPress={openSettings} />
            </View>
            <View style={[styles.at, { right: 16, top: 68 }]}>
              <LangSwitch locale={locale} onChange={setLocale} />
            </View>
            <View style={[styles.at, { right: 16, top: 110 }]}>
              <FamilySwitch on={familyFriendly} locale={locale} onChange={toggleFamily} />
            </View>
            <At x={locale === 'en' ? 162 : 134} y={94}>
              <SeasonChip name={s(seasonNames[['poush', 'borsha', 'boishakh', 'eid'].indexOf(scene.season)]!)} locale={locale} onPress={scene.previewSeason} />
            </At>
            <View style={[styles.at, styles.bubbleSlot]}>
              <SpeechBubble key={s(scene.line)} text={s(scene.line)} live />
            </View>

            {/* Games. */}
            <GameCards locale={locale} games={GAMES} onOpen={open} />
          </View>

          {/* Sky layer: drifts slower than the page. */}
          <Animated.View style={[styles.skyLayer, skyDrift]}>
            <View {...SCENERY}>
              <Sky paused={skyPaused} />
            </View>
            <Animated.View style={[styles.at, { left: 192, top: 130 }, crowHop]} {...SCENERY}>
              <Crow pose="perch" width={90} />
            </Animated.View>
            <Animated.View style={[styles.at, { left: 220, top: 14 }, kiteHop]} {...SCENERY}>
              <Kite />
            </Animated.View>
            <Animated.View style={[styles.at, { left: 228, top: 240 }, clothHop]} {...SCENERY}>
              <Clothesline />
            </Animated.View>
            <At x={0} y={0} scenery>
              <SeasonDecor season={scene.season} width={390} paused={skyPaused} />
            </At>
            <TapZone x={192} y={128} w={92} h={68} label={a11y.crow[locale]} onPress={() => {
                pokeCrow();
                scene.say('crow');
              }} />
            <TapZone x={230} y={20} w={48} h={84} label={a11y.kite[locale]} onPress={() => {
                pokeKite();
                scene.say('kite');
              }} />
            <TapZone x={240} y={244} w={128} h={48} label={a11y.clothesline[locale]} onPress={() => {
                pokeCloth();
                scene.say('cloth');
              }} />
          </Animated.View>

          {/* The wall, from the ledge down. */}
          <At x={0} y={300} scenery>
            <Wall width={STAGE.width} height={STAGE.height - 300} ledge />
          </At>
          <At x={0} y={300} scenery>
            <WallDecor width={390} />
          </At>
          <Animated.View style={[styles.at, { left: 292, top: 268 }, catHop]} {...SCENERY}>
            <StreetCat width={86} paused={skyPaused} />
          </Animated.View>
          <TapZone x={296} y={270} w={80} h={48} label={a11y.cat[locale]} onPress={() => {
              pokeCat();
              scene.say('cat');
            }} />

          {/* Notices, shelf, shop. */}
          <At x={0} y={730} scenery>
            <Notices locale={locale} />
          </At>
          <At x={0} y={1250} scenery>
            <HomeShelf set={scene.shelf} locale={locale} />
          </At>
          <TapZone x={20} y={1252} w={350} h={130} label={a11y.shelf[locale]} onPress={scene.swapShelf} />
          <At x={0} y={1456} scenery>
            <ShuttedShop
              name={s(homeText.shopName)}
              owner={s(homeText.shopOwner)}
              shutter={s(homeText.comingSoon)}
              counter={[s(homeText.noCredit1), s(homeText.noCredit2)]}
              paused={!active || !shopOnScreen}
            />
          </At>
          <TapZone x={30} y={1528} w={330} h={320} label={a11y.shop[locale]} onPress={scene.tapShop} />
          <View style={[styles.at, { left: 28, top: 1466 }]} pointerEvents="none">
            <SpeechBubble key={s(scene.shopLine)} text={s(scene.shopLine)} />
          </View>
        </View>
        {/* Paper grain, pinned to the page so it scrolls with the wall instead of
            floating over it. */}
        <PaperGrain />
      </HomeScroll>

      {/* Screen overlays: weather and light. */}
      {scene.season === 'borsha' ? <Rain paused={!active || reduced} /> : null}
      <Blackout dark={!scene.power} />
      <Confetti burst={scene.cheer} />
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: c.wall },
  night: { position: 'absolute', left: 0, right: 0, top: 0, backgroundColor: c.night },
  stage: { position: 'absolute', overflow: 'hidden', transformOrigin: 'top left' },
  skyLayer: { position: 'absolute', left: 0, top: 0, width: STAGE.width, height: 330 },
  at: { position: 'absolute' },
  content: { ...StyleSheet.absoluteFill, zIndex: 2 },
  keys: { flexDirection: 'row', gap: 8 },
  bubbleSlot: { left: 18, top: 218, width: 200 },
});
