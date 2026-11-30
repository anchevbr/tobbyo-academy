/**
 * The Academy's pages: a page is a key (its path without the trailing slash), a URL and a render function.
 * Every page lives at the root of the Academy's own origin; links to the main site are absolute.
 */
import { academy, BUILD_MODE } from '../../config/academy.ts';
import type { SafeHtml } from '../lib/html.ts';
import type { Course } from '../academy/content.ts';

export type Crumb = { label: string; url: string };
export type PageKind = 'academy' | 'course' | 'lesson' | 'exam' | 'certificate' | 'notfound';
export type Page = {
  key: string; url: string; title: string; description: string; kind: PageKind;
  noindex: boolean; status: string; lastmod?: string | undefined; headings: string[]; jsonld: object[]; crumbs: Crumb[];
  render: (ctx: Ctx) => SafeHtml;
  /** Replaces the site header (the lesson player has its own bar). */
  header?: ((ctx: Ctx) => SafeHtml) | undefined;
};
export type Ctx = {
  page: Page; courses: Course[];
  /** URL of a page of this site by key, or null when that page is not built (so there are no dead links). */
  link: (key: string) => string | null;
};

export const urlOf = (key: string): string => (key === '/' ? '/' : `${key}/`);
export const absolute = (path: string): string => (/^https?:\/\//.test(path) ? path : `${academy.url}${path}`);
export const isPreview = BUILD_MODE === 'preview';

/** The organisation behind the Academy, described on the main site. */
export const ORG = { '@type': 'Organization', '@id': `${academy.mainSite}/#organization`, name: 'Tobbyo', url: `${academy.mainSite}/` };
