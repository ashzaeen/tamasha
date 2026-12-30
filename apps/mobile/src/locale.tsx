import type { Locale } from '@tamasha/core';
import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import { readPref, writePref } from './prefs';

/** The বাং | EN switch. Bangla leads; the choice is remembered on the device. */
const LocaleContext = createContext<{ locale: Locale; setLocale: (l: Locale) => void }>({
  locale: 'bn',
  setLocale: () => {},
});

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setState] = useState<Locale>(() => (readPref('lang') === 'en' ? 'en' : 'bn'));
  const setLocale = useCallback((l: Locale) => {
    setState(l);
    writePref('lang', l);
  }, []);
  return <LocaleContext.Provider value={{ locale, setLocale }}>{children}</LocaleContext.Provider>;
}

export const useLocale = () => useContext(LocaleContext);
