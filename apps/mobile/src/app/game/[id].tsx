import { router, useLocalSearchParams } from 'expo-router';
import { LostScreen } from '../../empty/LostScreen';
import { findGame } from '../../games';
import { useLocale } from '../../locale';
import { gameRooms } from '../../net/rooms';
import { useSettings } from '../../state/settings';

/** Hands the whole screen to a game module. */
export default function GameRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { locale } = useLocale();
  const { familyFriendly } = useSettings();
  const game = findGame(id ?? '');
  // An old or mistyped link: the sleeping cat, not a silent jump home.
  if (!game) return <LostScreen unknownGame />;
  const { Screen } = game;
  return <Screen locale={locale} onExit={() => router.back()} rooms={gameRooms(game)} familyFriendly={familyFriendly} />;
}
