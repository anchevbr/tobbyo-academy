/**
 * The Academy's pages: a page is a key (its path without the trailing slash), a URL and a render function.
 * Every page lives at the root of the Academy's own origin; links to the main site are absolute.
 */
import { academy, BUILD_MODE } from '../../config/academy.ts';
import type { SafeHtml } from '../lib/html.ts';
import type { Course } from '../academy/content.ts';
import type { Locale, PageStrings } from '../i18n/index.ts';

export type Crumb = { label: string; url: string };
export type PageKind = 'academy' | 'course' | 'lesson' | 'exam' | 'certificate' | 'notfound';
export type Page = {
  /** The page's path without the trailing slash, with its language prefix ('/el/python-ai'); '/' and '/el' are catalogues. */
  key: string; url: string; title: string; description: string; kind: PageKind;
  /** The language of the page, and its key without the language prefix (the same for every translation of a page). */
  locale: Locale; neutral: string;
  noindex: boolean; status: string; lastmod?: string | undefined; headings: string[]; jsonld: object[]; crumbs: Crumb[];
  render: (ctx: Ctx) => SafeHtml;
  /** Replaces the site header (the lesson player has its own bar). */
  header?: ((ctx: Ctx) => SafeHtml) | undefined;
};
export type Ctx = {
  page: Page; courses: Course[];
  /** The page's language and its interface text. */
  locale: Locale; t: PageStrings;
  /** URL of a page in the same language, by its language-neutral key ('/python-ai'), or null when it is not built (no dead links). */
  link: (key: string) => string | null;
  /** URL of a page in the source language (English), for what is not translated yet, such as the final exam. */
  sourceLink: (key: string) => string | null;
  /** The same page in the other languages of this build, for hreflang and the language switcher. */
  alternates: { locale: Locale; url: string }[];
};

export const urlOf = (key: string): string => (key === '/' ? '/' : `${key}/`);
export const absolute = (path: string): string => (/^https?:\/\//.test(path) ? path : `${academy.url}${path}`);
export const isPreview = BUILD_MODE === 'preview';

/** The organisation behind the Academy, described on the main site. */
export const ORG = { '@type': 'Organization', '@id': `${academy.mainSite}/#organization`, name: 'Tobbyo', url: `${academy.mainSite}/` };
