import type { GameMeta, Locale, LocalizedText, PlayMode } from '@tamasha/core';
import { colors, drop, fonts, GameCard, MafiaArt, MurubbiArt, radius, RickshawArt } from '@tamasha/ui';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { memo, type ReactNode } from 'react';
import { a11y, homeText } from './strings';

const c = colors('blackout');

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
    <View style={styles.chip} aria-hidden>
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

export interface GameCardsProps {
  locale: Locale;
  games: { ashtesi: GameMeta; murubbi: GameMeta; mafia: GameMeta };
  onOpen: (id: GameMeta['id']) => void;
}

/**
 * Card art with the setup chip riding along in the same slot, so the chip sinks
 * with the card. `chipLeft` and `chipTop` place it relative to the art box.
 */
function ArtWithChip({ art, chip, w, h, chipLeft, chipTop }: { art: ReactNode; chip: ReactNode; w: number; h: number; chipLeft: number; chipTop: number }) {
  return (
    <View style={{ width: w, height: h }}>
      {art}
      <View style={[styles.at, { left: chipLeft, top: chipTop }]}>{chip}</View>
    </View>
  );
}

/**
 * Today's pick (large, cream) and two small cards (marigold, sindoor), placed as in the mock.
 * Memoised: the card art is the heaviest drawing on home, so a new bubble line or
 * a blackout must not redraw it. Pass a stable `games` and `onOpen`.
 */
export const GameCards = memo(function GameCards({ locale, games, onOpen }: GameCardsProps) {
  const s = (t: LocalizedText) => t[locale];
  const label = (m: GameMeta) => `${a11y.play(m.name[locale])[locale]}. ${setupSpoken(m, locale)}`;
  return (
    <>
      <View style={[styles.at, { left: 18, top: 324, width: 354 }]}>
        <GameCard
          size="large"
          tone="paper"
          tilt={-0.8}
          enterDelay={60}
          badge={s(homeText.todaysGame)}
          title={`${s(homeText.ashtesiLine1)}\n${s(homeText.ashtesiLine2)}`}
          subtitle={s(homeText.ashtesiRoman)}
          tagline={s(homeText.ashtesiTease)}
          playLabel={s(homeText.play)}
          art={
            // The chip sits right of the badge, above the art.
            <ArtWithChip art={<RickshawArt />} chip={<SetupChip meta={games.ashtesi} locale={locale} />} w={128} h={118} chipLeft={-208 + (locale === 'en' ? 34 : 0) + 120} chipTop={-30} />
          }
          accessibilityLabel={label(games.ashtesi)}
          onPress={() => onOpen('ashtesi')}
        />
      </View>
      <View style={[styles.at, { left: 18, top: 558, width: 170, height: 150 + drop.paste }]}>
        <GameCard
          tone="marigold"
          tilt={1}
          enterDelay={130}
          title={`${s(homeText.murubbiLine1)}\n${s(homeText.murubbiLine2)}`}
          subtitle={s(homeText.murubbiRoman)}
          art={<ArtWithChip art={<MurubbiArt />} chip={<SetupChip meta={games.murubbi} locale={locale} compact />} w={92} h={74} chipLeft={-68} chipTop={-6} />}
          accessibilityLabel={label(games.murubbi)}
          onPress={() => onOpen('murubbi')}
        />
      </View>
      <View style={[styles.at, { left: 202, top: 558, width: 170, height: 150 + drop.paste }]}>
        <GameCard
          tone="sindoor"
          tilt={-1}
          enterDelay={200}
          title={s(homeText.mafia)}
          subtitle={s(homeText.mafiaRoman)}
          art={<ArtWithChip art={<MafiaArt />} chip={<SetupChip meta={games.mafia} locale={locale} compact />} w={100} h={84} chipLeft={-56} chipTop={-8} />}
          accessibilityLabel={label(games.mafia)}
          onPress={() => onOpen('mafia')}
        />
      </View>
    </>
  );
});

const styles = StyleSheet.create({
  at: { position: 'absolute' },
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
});
