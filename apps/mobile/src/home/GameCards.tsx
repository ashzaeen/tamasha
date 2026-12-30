import type { GameMeta, Locale, LocalizedText, PlayMode } from '@tamasha/core';
import { colors, drop, fonts, radius, stroke } from '@tamasha/ui';
import { useEffect, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { MafiaArt, MurubbiArt, RickshawArt } from './art/CardArt';
import { DropText } from './Header';
import { spring, timing } from './motion';
import { usePress } from './press';
import { a11y, homeText } from './strings';

const c = colors('blackout');

type Tone = 'paper' | 'marigold' | 'sindoor';
const tones: Record<Tone, { bg: string; fg: string }> = {
  paper: { bg: c.paper, fg: c.ink },
  marigold: { bg: c.marigold, fg: c.ink },
  sindoor: { bg: c.sindoor, fg: c.paperBright },
};

const BN_DIGITS = '০১২৩৪৫৬৭৮৯';
export function digits(n: number, locale: Locale): string {
  const s = String(n);
  return locale === 'bn' ? s.replace(/\d/g, (d) => BN_DIGITS[Number(d)] ?? d) : s;
}

const modeText: Record<PlayMode, LocalizedText> = {
  'one-phone': { bn: 'এক ফোন', en: 'One phone' },
  'own-phones': { bn: 'সবার ফোন', en: 'Own phones' },
};

/** "৪-১০ জন" / "4-10 players". */
export function playersText(meta: GameMeta, locale: Locale): string {
  const range = `${digits(meta.players.min, locale)}-${digits(meta.players.max, locale)}`;
  return locale === 'bn' ? `${range} জন` : `${range} players`;
}

/** Players and setup, spoken in full: "4-10 players, One phone". */
function setupSpoken(meta: GameMeta, locale: Locale) {
  return `${playersText(meta, locale)}, ${meta.modes.map((m) => modeText[m][locale]).join(' / ')}`;
}

/**
 * A teal chip with the player count and a phone glyph for the setup (one phone,
 * or everyone's). Small cards show a person glyph and the range only; the
 * card's spoken label always carries the full wording.
 */
function SetupChip({ meta, locale, compact }: { meta: GameMeta; locale: Locale; compact?: boolean }) {
  const mode = meta.modes[0] ?? 'one-phone';
  const range = `${digits(meta.players.min, locale)}-${digits(meta.players.max, locale)}`;
  return (
    <View style={styles.chip} accessible={false} importantForAccessibility="no-hide-descendants">
      {compact ? (
        <Svg width={10} height={13} viewBox="0 0 10 13">
          <Circle cx={5} cy={3.5} r={2.6} fill={c.ink} />
          <Path d="M0.8 12.5Q1 7.2 5 7.2Q9 7.2 9.2 12.5Z" fill={c.ink} />
        </Svg>
      ) : null}
      <Text style={styles.chipText}>
        {compact ? range : `${playersText(meta, locale)} · ${modeText[mode][locale]}`}
      </Text>
      <Svg width={mode === 'own-phones' ? 16 : 9} height={13} viewBox={mode === 'own-phones' ? '0 0 16 13' : '0 0 9 13'}>
        <Rect x={1} y={1} width={7} height={11} rx={1.5} fill={c.paper} stroke={c.ink} strokeWidth={1.5} />
        {mode === 'own-phones' ? <Rect x={8} y={1} width={7} height={11} rx={1.5} fill={c.paper} stroke={c.ink} strokeWidth={1.5} /> : null}
      </Svg>
    </View>
  );
}

interface CardProps {
  tone: Tone;
  width: number;
  height: number;
  /** Degrees, ±1 at most (design system, GameCard). */
  tilt: number;
  label: string;
  onPress: () => void;
  /** Stagger as home arrives, ms. */
  enterDelay: number;
  children: ReactNode;
}

/**
 * A game card: radius 22, ink border, inner dashed line, hard 7px drop. It lands
 * with a little overshoot, and under the finger it sinks 5px into its drop and
 * straightens.
 * TODO(ui): replace with @tamasha/ui <GameCard> when it lands.
 */
function Card({ tone, width, height, tilt, label, onPress, enterDelay, children }: CardProps) {
  const reduced = useReducedMotion();
  const { gesture, progress } = usePress({ onPress });
  const arrive = useSharedValue(0);
  useEffect(() => {
    arrive.value = withDelay(enterDelay, reduced ? withTiming(1, timing.fade) : withSpring(1, spring.popIn));
  }, [arrive, enterDelay, reduced]);
  const outer = useAnimatedStyle(() => ({
    opacity: Math.min(1, arrive.value * 1.6),
    transform: reduced
      ? [{ rotate: `${tilt}deg` }]
      : [
          { translateY: (1 - arrive.value) * 28 },
          { scale: 0.94 + 0.06 * arrive.value },
          { rotate: `${tilt * (1 - progress.value)}deg` },
        ],
  }));
  const face = useAnimatedStyle(() => ({ transform: [{ translateY: progress.value * 5 }] }));
  const { bg, fg } = tones[tone];
  return (
    <GestureDetector gesture={gesture}>
      <Animated.View
        style={[{ width, height }, outer]}
        accessible
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityActions={[{ name: 'activate' }]}
        onAccessibilityAction={(e) => {
          if (e.nativeEvent.actionName === 'activate') onPress();
        }}
      >
        <View style={[styles.drop, { top: drop.paste, bottom: -drop.paste }]} />
        <Animated.View style={[styles.face, { backgroundColor: bg }, face]}>
          <View style={[styles.dash, { borderColor: fg }]} />
          {children}
        </Animated.View>
      </Animated.View>
    </GestureDetector>
  );
}

export interface GameCardsProps {
  locale: Locale;
  games: { ashtesi: GameMeta; murubbi: GameMeta; mafia: GameMeta };
  onOpen: (id: GameMeta['id']) => void;
}

/** Today's pick (large, cream) and two small cards (marigold, sindoor), placed as in the mock. */
export function GameCards({ locale, games, onOpen }: GameCardsProps) {
  const s = (t: LocalizedText) => t[locale];
  return (
    <>
      <View style={[styles.at, { left: 18, top: 324 }]}>
        <Card
          tone="paper"
          width={354}
          height={212}
          tilt={-0.8}
          enterDelay={60}
          label={`${a11y.play(games.ashtesi.name[locale])[locale]}. ${setupSpoken(games.ashtesi, locale)}`}
          onPress={() => onOpen('ashtesi')}
        >
          <View style={[styles.at, { right: 8, top: 44 }]}>
            <RickshawArt width={128} />
          </View>
          <View style={[styles.at, styles.row, { left: 18, top: 16 }]}>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{s(homeText.todaysGame)}</Text>
            </View>
            <SetupChip meta={games.ashtesi} locale={locale} />
          </View>
          <View style={[styles.at, { left: 18, top: 50 }]}>
            {[homeText.ashtesiLine1, homeText.ashtesiLine2].map((line) => (
              <DropText key={line.bn} style={styles.headline} face={c.sindoor} drops={[{ dx: 2, dy: 2, color: c.marigold }]}>
                {s(line)}
              </DropText>
            ))}
          </View>
          <Text style={[styles.at, styles.roman, { left: 18, top: 146 }]}>{s(homeText.ashtesiRoman)}</Text>
          <Text style={[styles.at, styles.tease, { left: 18, bottom: 14 }]}>{s(homeText.ashtesiTease)}</Text>
          <View style={[styles.at, styles.playPill, { right: 18, bottom: 12 }]}>
            <Text style={styles.playText}>{s(homeText.play)}</Text>
          </View>
        </Card>
      </View>

      <View style={[styles.at, { left: 18, top: 558 }]}>
        <Card
          tone="marigold"
          width={170}
          height={150}
          tilt={1}
          enterDelay={130}
          label={`${a11y.play(games.murubbi.name[locale])[locale]}. ${setupSpoken(games.murubbi, locale)}`}
          onPress={() => onOpen('murubbi')}
        >
          <View style={[styles.at, { right: 4, bottom: 0 }]}>
            <MurubbiArt width={92} />
          </View>
          <View style={[styles.at, { left: 14, top: 12 }]}>
            <Text style={styles.smallName}>{s(homeText.murubbiLine1)}</Text>
            <Text style={styles.smallName}>{s(homeText.murubbiLine2)}</Text>
          </View>
          <View style={[styles.at, { left: 14, bottom: 12, gap: 6, alignItems: 'flex-start' }]}>
            <SetupChip meta={games.murubbi} locale={locale} compact />
            <Text style={[styles.smallRoman, { color: c.ink, width: 70 }]}>{s(homeText.murubbiRoman)}</Text>
          </View>
        </Card>
      </View>

      <View style={[styles.at, { left: 202, top: 558 }]}>
        <Card
          tone="sindoor"
          width={170}
          height={150}
          tilt={-1}
          enterDelay={200}
          label={`${a11y.play(games.mafia.name[locale])[locale]}. ${setupSpoken(games.mafia, locale)}`}
          onPress={() => onOpen('mafia')}
        >
          <View style={[styles.at, { right: 0, bottom: 0 }]}>
            <MafiaArt width={100} />
          </View>
          <Text style={[styles.at, styles.mafiaName, { left: 14, top: 8 }]}>{s(homeText.mafia)}</Text>
          <View style={[styles.at, { left: 14, top: 58 }]}>
            <SetupChip meta={games.mafia} locale={locale} compact />
          </View>
          <Text style={[styles.at, styles.smallRoman, { left: 14, bottom: 12, color: c.paperBright }]}>{s(homeText.mafiaRoman)}</Text>
        </Card>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  at: { position: 'absolute' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  drop: { position: 'absolute', left: 0, right: 0, backgroundColor: c.ink, borderRadius: radius.card },
  face: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    borderRadius: radius.card,
    borderWidth: stroke.control,
    borderColor: c.ink,
    overflow: 'hidden',
  },
  dash: {
    position: 'absolute',
    left: 2,
    top: 2,
    right: 2,
    bottom: 2,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderRadius: 16,
    opacity: 0.45,
  },
  badge: { backgroundColor: c.sindoor, borderRadius: radius.round, paddingHorizontal: 12, paddingVertical: 2 },
  badgeText: { fontFamily: fonts.body, fontSize: 12, lineHeight: 17, color: c.paperBright },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
    backgroundColor: c.teal,
    borderRadius: radius.round,
    borderWidth: 1.5,
    borderColor: c.ink,
    paddingHorizontal: 7,
    paddingVertical: 1,
  },
  chipText: { fontFamily: fonts.body, fontSize: 12, lineHeight: 16, color: c.ink },
  headline: { fontFamily: fonts.display, fontSize: 42, lineHeight: 46, includeFontPadding: false },
  roman: { fontFamily: fonts.display, fontSize: 19, lineHeight: 24, color: c.ink },
  tease: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18, color: c.ink },
  playPill: { backgroundColor: c.ink, borderRadius: radius.round, paddingVertical: 5, paddingHorizontal: 18 },
  playText: { fontFamily: fonts.display, fontSize: 16, lineHeight: 22, color: c.paper },
  smallName: { fontFamily: fonts.display, fontSize: 21, lineHeight: 25, color: c.ink },
  mafiaName: { fontFamily: fonts.display, fontSize: 36, lineHeight: 46, color: c.paperBright },
  smallRoman: { fontFamily: fonts.body, fontSize: 12, lineHeight: 15 },
});
