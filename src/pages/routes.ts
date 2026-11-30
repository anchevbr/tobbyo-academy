/**
 * Every page of the Academy, in one language: the catalogue, each course, its published lessons, its final exam, and
 * the certificate check. English pages sit at the root of the origin; another language's pages sit under its prefix
 * (/el/…). The final exam is built only in the language of its question bank (English).
 */
import { academy } from '../../config/academy.ts';
import { coursePath, lessonPath, examInThisLanguage, examPath, examOpen, type Course } from '../academy/content.ts';
import { LOCALES, LOCALE_INFO, localKey, pageStrings, type Locale } from '../i18n/index.ts';
import { academyLanding, coursePage, lessonPage, playerBar, examPage, certificatePage, notFoundPage } from './academy.ts';
import { absolute, urlOf, ORG, type Crumb, type Page } from './site.ts';

/** Course ids that would clash with the site's own paths, or with a language prefix. */
const RESERVED = new Set(['certificate', 'api', 'assets', 'fonts', 'icons', 'brand', 'patterns', 'og', 'pyodide', 'healthz', '404', ...LOCALES]);

type Base = Omit<Page, 'url' | 'noindex' | 'status' | 'headings' | 'jsonld' | 'crumbs' | 'key' | 'locale' | 'neutral'> & { key: string } & Partial<Pick<Page, 'noindex' | 'status' | 'headings' | 'jsonld' | 'lastmod' | 'header'>>;

export function buildPages(courses: Course[], locale: Locale = 'en'): Map<string, Page> {
  const t = pageStrings(locale);
  const lang = LOCALE_INFO[locale].htmlLang;
  const pages = new Map<string, Page>();
  const mk = (p: Base): Page => {
    const key = localKey(locale, p.key);
    return { noindex: false, status: 'published', headings: [], jsonld: [], crumbs: [], ...p, key, neutral: p.key, locale, url: urlOf(key) };
  };
  const add = (p: Page) => { if (pages.has(p.key)) throw new Error(`Duplicate page ${p.key}`); pages.set(p.key, p); };
  add(mk({ key: '/', title: academy.name, kind: 'academy', description: t.shell.description, render: (ctx) => academyLanding(ctx, courses) }));
  for (const c of courses) {
    if (RESERVED.has(c.id)) throw new Error(`Course id "${c.id}" is reserved for the site's own pages; choose another folder name.`);
    const key = coursePath(c);
    add(mk({ key, title: c.title, description: c.description, kind: 'course', render: (ctx) => coursePage(ctx, c),
      jsonld: [{ '@type': 'Course', name: c.title, description: c.description, provider: ORG, inLanguage: lang, isAccessibleForFree: true, educationalLevel: c.level,
        teaches: c.outcomes, offers: { '@type': 'Offer', price: 0, priceCurrency: 'EUR', category: 'Free' },
        hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'online', courseWorkload: `PT${Math.round(c.minutes / 60)}H` } }] }));
    for (const l of c.lessons.filter((x) => x.available)) {
      add(mk({ key: lessonPath(c, l), title: `${l.title} · ${c.short}`, description: l.description, kind: 'lesson',
        status: l.status, headings: l.headings, lastmod: l.updated, render: (ctx) => lessonPage(ctx, c, l), header: (ctx) => playerBar(ctx, c),
        jsonld: [{ '@type': 'LearningResource', name: l.title, description: l.description, learningResourceType: 'Lesson', inLanguage: lang, isAccessibleForFree: true,
          timeRequired: `PT${l.minutes}M`, teaches: l.objectives, isPartOf: { '@type': 'Course', name: c.title, url: absolute(urlOf(localKey(locale, key))) }, provider: ORG }] }));
    }
    if (examInThisLanguage(c)) {
      add(mk({ key: examPath(c), title: t.exam.pageTitle(c.short), kind: 'exam', render: (ctx) => examPage(ctx, c),
        description: t.exam.pageDescription(c.short, c.exam!.total, c.exam!.minutes) }));
    }
  }
  if (courses.some(examOpen)) {
    add(mk({ key: '/certificate', title: t.verifyCertificate, kind: 'certificate', noindex: true,
      description: t.certificate.description, render: (ctx) => certificatePage(ctx) }));
  }
  add(mk({ key: '/404', title: t.notFound.title, description: t.notFound.description, kind: 'notfound', noindex: true, render: notFoundPage }));
  // Breadcrumbs: Academy › course › page (each step that exists as a page in this language).
  for (const p of pages.values()) p.crumbs = crumbs(pages, p, locale);
  return pages;
}

function crumbs(pages: Map<string, Page>, p: Page, locale: Locale): Crumb[] {
  if (p.neutral === '/' || p.kind === 'notfound') return [];
  const home = pages.get(localKey(locale, '/'))!;
  const out: Crumb[] = [{ label: pageStrings(locale).shell.crumbHome, url: home.url }];
  const parts = p.neutral.split('/').filter(Boolean);
  for (let i = 1; i < parts.length; i++) {
    const parent = pages.get(localKey(locale, '/' + parts.slice(0, i).join('/')));
    if (parent) out.push({ label: parent.title, url: parent.url });
  }
  out.push({ label: p.kind === 'lesson' ? p.title.replace(/ · [^·]+$/, '') : p.title, url: p.url });
  return out;
}
