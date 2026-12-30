import { router, useLocalSearchParams } from 'expo-router';
import { findGame } from '../../games';
import { useLocale } from '../../locale';
import { gameRooms } from '../../net/rooms';

/** Hands the whole screen to a game module. */
export default function GameRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { locale } = useLocale();
  const game = findGame(id ?? '');
  if (!game) {
    router.replace('/');
    return null;
  }
  const { Screen } = game;
  return <Screen locale={locale} onExit={() => router.back()} rooms={gameRooms(game)} />;
}
