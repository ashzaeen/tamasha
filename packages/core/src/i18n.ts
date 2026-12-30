/** The two interface languages. Bangla leads. */
export type Locale = 'bn' | 'en';

export const LOCALES: readonly Locale[] = ['bn', 'en'];

/**
 * Text shown to players. Every user-facing string carries both languages,
 * so nothing is ever hardcoded in one language (PRD: Expansion readiness).
 */
export type LocalizedText = Readonly<Record<Locale, string>>;

export function t(text: LocalizedText, locale: Locale): string {
  return text[locale];
}
