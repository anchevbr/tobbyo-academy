/**
 * The languages of the Academy's interface and courses.
 *
 * English is the source language: its pages live at the root of the origin (/, /python-ai/, …). Every other language
 * lives under its own prefix (/el/, /el/python-ai/, …). A language that a native speaker has not reviewed yet
 * (`reviewed: false`) is built only in preview builds, so it can be checked without being published.
 */
export const LOCALES = ['en', 'el'] as const;
export type Locale = (typeof LOCALES)[number];
export const SOURCE_LOCALE: Locale = 'en';

export type LocaleInfo = {
  /** The language's own name, for the language switcher. */
  name: string;
  /** Value of <html lang> and hreflang. */
  htmlLang: string;
  /** Open Graph locale. */
  ogLocale: string;
  /** Locale for Intl date formatting. */
  dateLocale: string;
  /** Path prefix of this language's pages: '' for the source language, '/el' for Greek. */
  prefix: string;
  /** True once a native speaker has reviewed the interface and the published lessons: then it is built in production. */
  reviewed: boolean;
};

export const LOCALE_INFO: Record<Locale, LocaleInfo> = {
  en: { name: 'English', htmlLang: 'en', ogLocale: 'en_GB', dateLocale: 'en-GB', prefix: '', reviewed: true },
  el: { name: 'Ελληνικά', htmlLang: 'el', ogLocale: 'el_GR', dateLocale: 'el-GR', prefix: '/el', reviewed: false },
};

export const isLocale = (x: string): x is Locale => (LOCALES as readonly string[]).includes(x);

/** The languages a build contains: reviewed ones always, the others only in preview builds. */
export const builtLocales = (preview: boolean): Locale[] => LOCALES.filter((l) => LOCALE_INFO[l].reviewed || preview);

/** The language of a path on this site, from its prefix ('/el/…' is Greek; everything else is the source language). */
export function localeOfPath(path: string): Locale {
  for (const l of LOCALES) {
    const p = LOCALE_INFO[l].prefix;
    if (p && (path === p || path.startsWith(`${p}/`))) return l;
  }
  return SOURCE_LOCALE;
}

/** A page key in a language: '/python-ai' becomes '/el/python-ai' in Greek; '/' becomes '/el'. */
export const localKey = (locale: Locale, key: string): string => {
  const p = LOCALE_INFO[locale].prefix;
  return p ? (key === '/' ? p : `${p}${key}`) : key;
};

/** The language-neutral key of a page key: '/el/python-ai' becomes '/python-ai'; '/el' becomes '/'. */
export const neutralKey = (key: string): string => {
  const p = LOCALE_INFO[localeOfPath(key)].prefix;
  return p ? key.slice(p.length) || '/' : key;
};
