import { AnekBangla_800ExtraBold } from '@expo-google-fonts/anek-bangla';
import { HindSiliguri_700Bold } from '@expo-google-fonts/hind-siliguri';
import { colors } from '@tamasha/ui';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { LocaleProvider } from '../locale';

export default function RootLayout() {
  const [loaded] = useFonts({ AnekBangla_800ExtraBold, HindSiliguri_700Bold });
  if (!loaded) return null;
  return (
    <LocaleProvider>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors('blackout').night } }} />
    </LocaleProvider>
  );
}
