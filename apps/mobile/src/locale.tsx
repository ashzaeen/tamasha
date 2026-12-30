import type { Locale } from '@tamasha/core';
import { createContext, useContext, useState, type ReactNode } from 'react';

/** The বাং | EN switch. Bangla leads. TODO(Core): remember the choice on the device. */
const LocaleContext = createContext<{ locale: Locale; setLocale: (l: Locale) => void }>({
  locale: 'bn',
  setLocale: () => {},
});

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>('bn');
  return <LocaleContext.Provider value={{ locale, setLocale }}>{children}</LocaleContext.Provider>;
}

export const useLocale = () => useContext(LocaleContext);
