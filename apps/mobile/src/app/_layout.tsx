import { AnekBangla_800ExtraBold } from '@expo-google-fonts/anek-bangla';
import { HindSiliguri_700Bold } from '@expo-google-fonts/hind-siliguri';
import { colors } from '@tamasha/ui';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { LocaleProvider } from '../locale';

export default function RootLayout() {
  const [loaded] = useFonts({ AnekBangla_800ExtraBold, HindSiliguri_700Bold });
  if (!loaded) return null;
  return (
    // Gesture handler root: every key and card in @tamasha/ui presses through it.
    <GestureHandlerRootView style={{ flex: 1 }}>
      <LocaleProvider>
        <StatusBar style="light" />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors('blackout').night } }} />
      </LocaleProvider>
    </GestureHandlerRootView>
  );
}
