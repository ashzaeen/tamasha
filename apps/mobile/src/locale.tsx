import type { Locale } from '@tamasha/core';
import { useEffect, type ReactNode } from 'react';
import { hydrateSettings, setLocale, useSettings } from './state/settings';

/**
 * The বাং | EN switch. Bangla leads. The choice is remembered on the device
 * through the shared settings store (src/state/settings.ts).
 */
export function LocaleProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    hydrateSettings();
  }, []);
  return children;
}

export function useLocale(): { locale: Locale; setLocale: (l: Locale) => void } {
  const { locale } = useSettings();
  return { locale, setLocale };
}
