// @app/config/locales.ts

export type SupportedLocale = (typeof appLocale)[number];

/** Front-end UI supported locales. */
// prettier-ignore
export const appLocale = [
  'en',
  'zh-hans', 'zh-hant'
] as const;

const appLocaleMap: Record<SupportedLocale, string> = {
  en: 'English',
  'zh-hans': '简体中文',
  'zh-hant': '繁體中文',
};

/** Maps virtual locales to the physical locale that backs them. */
const virtualLocaleMap: Record<string, string> = {
  'zh-hant': 'zh-hans',
};

// Generate the router regex from the supported locale list.
export const appLocaleRegex = appLocale.join('|');

/** Adds virtual locales backed by an online converter to physical metadata. */
export function getAvailableLocale(locales: readonly string[]): string[] {
  const available = [...new Set(locales)];

  for (const [virtualLocale, physicalLocale] of Object.entries(
    virtualLocaleMap,
  )) {
    const index = available.indexOf(physicalLocale);
    if (index !== -1 && !available.includes(virtualLocale)) {
      available.splice(index + 1, 0, virtualLocale);
    }
  }

  return available;
}

/** Resolves an automatically converted locale to its physical content locale. */
export function getContentLocale(locale: string): string {
  return virtualLocaleMap[locale] ?? locale;
}

/**
 * Returns the locale used in request URLs.
 * Virtual locales are requested as-is in production so nginx can proxy them
 * to the zh converter; in dev they fall back to the physical locale.
 */
export function getRequestLocale(locale: string): string {
  const physical = getContentLocale(locale);
  if (physical === locale) return locale;
  //@ts-ignore
  return locale;
}

/** Returns a stable display label for a locale code. */
export function getLocaleName(locale: string): string {
  return (appLocaleMap as Record<string, string>)[locale] ?? locale;
}
