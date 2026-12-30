import { colors, drop, radius, space, stroke, type } from '@tamasha/ui';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { GAMES } from '../games';
import { useLocale } from '../locale';

const c = colors('blackout');
const cardColors = [c.paper, c.marigold, c.sindoor];

/**
 * Home screen. Placeholder layout: the real one follows the home mock
 * (docs/design/mocks) and is owned by the Homepage owner.
 */
export default function Home() {
  const { locale, setLocale } = useLocale();
  return (
    <ScrollView contentContainerStyle={styles.screen}>
      <Text style={[locale === 'bn' ? type.logo : type.logoEn, styles.logo]}>{locale === 'bn' ? 'তামাশা' : 'Tamasha'}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={locale === 'bn' ? 'Switch to English' : 'বাংলায় দেখাও'}
        onPress={() => setLocale(locale === 'bn' ? 'en' : 'bn')}
        style={styles.lang}
      >
        <Text style={[type.label, styles.langText]}>বাং | EN</Text>
      </Pressable>
      {GAMES.map((game, i) => {
        const bg = cardColors[i % cardColors.length] ?? c.paper;
        const fg = bg === c.sindoor ? c.paperBright : c.ink;
        const { min, max } = game.meta.players;
        return (
          <Pressable
            key={game.meta.id}
            accessibilityRole="button"
            onPress={() => router.push(`/game/${game.meta.id}`)}
            style={({ pressed }) => [styles.card, { backgroundColor: bg, transform: [{ translateY: pressed ? 5 : 0 }] }]}
          >
            <Text style={[type.title, { color: fg }]}>{game.meta.name[locale]}</Text>
            <Text style={[type.body, { color: fg }]}>{game.meta.tagline[locale]}</Text>
            <Text style={[type.label, { color: fg }]}>
              {min}-{max} {locale === 'bn' ? 'জন' : 'players'}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { padding: space[4], gap: space[5], paddingTop: space[6] },
  logo: { color: c.marigold, textShadowColor: c.sindoor, textShadowOffset: { width: 3, height: 3 }, textShadowRadius: 0 },
  lang: { alignSelf: 'flex-start', minHeight: 44, justifyContent: 'center' },
  langText: { color: c.paper },
  card: {
    borderWidth: stroke.control,
    borderColor: c.ink,
    borderRadius: radius.card,
    padding: space[4],
    gap: space[1],
    shadowColor: c.ink,
    shadowOffset: { width: 0, height: drop.paste },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 0,
  },
});
