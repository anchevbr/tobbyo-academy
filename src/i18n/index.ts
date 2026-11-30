/** The interface text of the built pages, by language. */
import { pagesEn, type PageStrings } from './pages.en.ts';
import { pagesEl } from './pages.el.ts';
import type { Locale } from './locales.ts';

export * from './locales.ts';
export type { PageStrings } from './pages.en.ts';

const PAGES: Record<Locale, PageStrings> = { en: pagesEn, el: pagesEl };
export const pageStrings = (locale: Locale): PageStrings => PAGES[locale];
