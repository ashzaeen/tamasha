import type { AnyGameModule, Locale } from '@tamasha/core';
import {
  CassetteArt,
  colors,
  GameCard,
  IconKey,
  MafiaArt,
  MurubbiArt,
  NoticesArt,
  RickshawArt,
  ShelfArt,
  ShopArt,
  Sky,
  SleepingCat,
  SpeechBubble,
  stagger,
  TvArt,
  type,
  WallArt,
  WallTopArt,
} from '@tamasha/ui';
import { router } from 'expo-router';
import { useMemo, useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GAMES } from '../games';
import { useLocale } from '../locale';
import { greeting } from './greeting';
import { LangPill } from './LangPill';
import { artWords, cardCopy, lines, words } from './strings';

const c = colors('blackout');

/** The mock is drawn on a 390-wide canvas, 1884 tall. Home lays out in those units and scales once. */
export const CANVAS = { width: 390, height: 1884 } as const;
const MAX_SCALE = 1.3;

/** Where each card sits on the canvas (home mock): today's game large, then two small. */
const SLOTS = [
  { left: 18, top: 324, width: 354, tilt: -0.8, size: 'large' as const },
  { left: 18, top: 558, width: 170, tilt: 1, size: 'small' as const },
  { left: 202, top: 558, width: 170, tilt: -1, size: 'small' as const },
];
const TONES = ['paper', 'marigold', 'sindoor'] as const;
const ART: Record<string, () => ReactNode> = {
  ashtesi: () => <RickshawArt />,
  murubbi: () => <MurubbiArt />,
  mafia: () => <MafiaArt />,
};

/**
 * Home: a Dhaka rooftop and wall during load-shedding (design system; home
 * mock "Home - alive"). The sky, three game cards, then the wall, the shelf
 * and the shut shop as you scroll.
 */
export function HomeScreen() {
  const { locale, setLocale } = useLocale();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const s = Math.min(width / CANVAS.width, MAX_SCALE);
  const hello = useMemo(() => greeting(new Date().getHours()), []);
  const [line, setLine] = useState<{ text: { bn: string; en: string }; n: number } | null>(null);
  const say = (text: { bn: string; en: string }) => setLine((l) => ({ text, n: (l?.n ?? 0) + 1 }));
  const aw = useMemo(() => artWords(locale), [locale]);

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={{ paddingTop: insets.top, paddingBottom: insets.bottom, alignItems: 'center' }}
      showsVerticalScrollIndicator={false}
    >
      <View style={{ width: CANVAS.width * s, height: CANVAS.height * s }}>
        <View style={[styles.canvas, { transform: [{ scale: s }] }]}>
          {/* Ground and distance: wall, then the sky over it. */}
          <Place left={0} top={844}>
            <View style={styles.wallBase}>
              <WallArt width={390} />
            </View>
          </Place>
          <Place left={0} top={300}>
            <WallTopArt width={390} />
          </Place>
          <Place left={0} top={0}>
            <Sky width={390} />
          </Place>
          <Place left={292} top={268}>
            <SleepingCat width={86} />
          </Place>

          {/* Top: logo, keys, language. */}
          <Place left={18} top={20}>
            <Logo locale={locale} />
            <View style={styles.logoChip}>
              <Text style={styles.logoChipText}>{words.logoChip[locale]}</Text>
            </View>
          </Place>
          <Place right={16} top={16} row>
            <IconKey icon="packs" tone="dark" accessibilityLabel={words.packs[locale]} onPress={() => say(lines.shop[0])} />
            <IconKey icon="settings" tone="dark" accessibilityLabel={words.settings[locale]} onPress={() => say(lines.shop[1])} />
          </Place>
          <Place right={16} top={68}>
            <LangPill locale={locale} onChange={setLocale} />
          </Place>

          {/* The crow's line. */}
          <Place left={18} top={218}>
            <SpeechBubble key={line?.n ?? 0} text={(line?.text ?? hello)[locale]} tail="bottom-right" live={!!line} style={styles.bubble} />
          </Place>

          {/* Game shelf: today's game, then the rest. */}
          {GAMES.slice(0, SLOTS.length).map((game, i) => (
            <HomeCard key={game.meta.id} game={game} slot={i} locale={locale} />
          ))}

          {/* The wall: notices, shelf, shop. */}
          <Place left={0} top={730}>
            <NoticesArt width={390} words={aw} />
          </Place>
          <Place left={0} top={1250}>
            <ShelfArt width={390} />
          </Place>
          <Place left={20} top={1252}>
            <TvArt width={120} />
          </Place>
          <Place left={246} top={1252}>
            <CassetteArt width={120} words={aw} />
          </Place>
          <Place left={0} top={1456}>
            <ShopArt width={390} words={aw} />
          </Place>
          <Place left={28} top={1466}>
            <SpeechBubble text={lines.shopIdle[locale]} tail="bottom-right" style={styles.bubble} />
          </Place>
        </View>
      </View>
    </ScrollView>
  );
}

function HomeCard({ game, slot, locale }: { game: AnyGameModule; slot: number; locale: Locale }) {
  const at = SLOTS[slot]!;
  const id = game.meta.id;
  const copy = cardCopy[id];
  const large = at.size === 'large';
  const name = game.meta.name[locale];
  return (
    <GameCard
      title={name}
      subtitle={game.meta.tagline[locale]}
      badge={large ? words.todayBadge[locale] : undefined}
      tagline={large ? (copy?.tagline ?? game.meta.tagline)[locale] : undefined}
      playLabel={large ? words.play[locale] : undefined}
      art={ART[id]?.()}
      tone={TONES[slot] ?? 'paper'}
      size={at.size}
      tilt={at.tilt}
      enterDelay={slot * stagger}
      accessibilityLabel={`${words.playGame[locale]} ${name}`}
      onPress={() => router.push(`/game/${id}`)}
      style={{ position: 'absolute', left: at.left, top: at.top, width: at.width, flex: undefined }}
    />
  );
}

/** Logo with its two hard drops: sindoor at 3px, ink at 6px (home mock). */
function Logo({ locale }: { locale: Locale }) {
  const t = locale === 'bn' ? type.logo : type.logoEn;
  const text = words.logo[locale];
  return (
    <View style={styles.logo} accessibilityRole="header" accessible accessibilityLabel={text}>
      <Text style={[t, styles.logoInk]}>{text}</Text>
      <Text style={[t, styles.logoSindoor]}>{text}</Text>
      <Text style={[t, styles.logoFace]}>{text}</Text>
    </View>
  );
}

function Place(props: { left?: number; right?: number; top: number; row?: boolean; children: ReactNode }) {
  const { left, right, top, row, children } = props;
  return <View style={[styles.place, { left, right, top }, row && styles.row]}>{children}</View>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: c.night },
  canvas: { width: CANVAS.width, height: CANVAS.height, transformOrigin: 'top left', overflow: 'hidden' },
  place: { position: 'absolute' },
  row: { flexDirection: 'row', gap: 8 },
  wallBase: { backgroundColor: c.wall },
  logo: { height: 74 },
  logoInk: { position: 'absolute', left: 6, top: 6, color: c.ink },
  logoSindoor: { position: 'absolute', left: 3, top: 3, color: c.sindoor },
  logoFace: { color: c.marigold },
  logoChip: {
    alignSelf: 'flex-start',
    backgroundColor: c.paper,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: c.ink,
    paddingHorizontal: 14,
  },
  logoChipText: { ...type.key, fontSize: 15, lineHeight: 22, color: c.ink },
  bubble: { maxWidth: 200 },
});
