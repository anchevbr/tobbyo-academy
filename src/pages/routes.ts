/** Every page of the Academy: the catalogue, each course, its published lessons, its final exam, and the certificate check. */
import { academy } from '../../config/academy.ts';
import { coursePath, lessonPath, examOpen, examPath, type Course } from '../academy/content.ts';
import { academyLanding, coursePage, lessonPage, playerBar, examPage, certificatePage, notFoundPage } from './academy.ts';
import { absolute, urlOf, ORG, type Crumb, type Page } from './site.ts';

/** Course ids that would clash with the site's own paths. */
const RESERVED = new Set(['certificate', 'api', 'assets', 'fonts', 'icons', 'brand', 'patterns', 'og', 'pyodide', 'healthz', '404']);

type Base = Omit<Page, 'url' | 'noindex' | 'status' | 'headings' | 'jsonld' | 'crumbs'> & Partial<Pick<Page, 'noindex' | 'status' | 'headings' | 'jsonld' | 'lastmod' | 'header'>>;
const mk = (p: Base): Page => ({ noindex: false, status: 'published', headings: [], jsonld: [], crumbs: [], url: urlOf(p.key), ...p });

export function buildPages(courses: Course[]): Map<string, Page> {
  const pages = new Map<string, Page>();
  const add = (p: Page) => { if (pages.has(p.key)) throw new Error(`Duplicate page ${p.key}`); pages.set(p.key, p); };
  add(mk({ key: '/', title: academy.name, kind: 'academy', description: academy.description, render: (ctx) => academyLanding(ctx, courses) }));
  for (const c of courses) {
    if (RESERVED.has(c.id)) throw new Error(`Course id "${c.id}" is reserved for the site's own pages; choose another folder name.`);
    const key = coursePath(c);
    add(mk({ key, title: c.title, description: c.description, kind: 'course', render: (ctx) => coursePage(ctx, c),
      jsonld: [{ '@type': 'Course', name: c.title, description: c.description, provider: ORG, inLanguage: 'en', isAccessibleForFree: true, educationalLevel: c.level,
        teaches: c.outcomes, offers: { '@type': 'Offer', price: 0, priceCurrency: 'EUR', category: 'Free' },
        hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'online', courseWorkload: `PT${Math.round(c.minutes / 60)}H` } }] }));
    for (const l of c.lessons.filter((x) => x.available)) {
      add(mk({ key: lessonPath(c, l), title: `${l.title} · ${c.short}`, description: l.description, kind: 'lesson',
        status: l.status, headings: l.headings, lastmod: l.updated, render: (ctx) => lessonPage(ctx, c, l), header: (ctx) => playerBar(ctx, c),
        jsonld: [{ '@type': 'LearningResource', name: l.title, description: l.description, learningResourceType: 'Lesson', inLanguage: 'en', isAccessibleForFree: true,
          timeRequired: `PT${l.minutes}M`, teaches: l.objectives, isPartOf: { '@type': 'Course', name: c.title, url: absolute(urlOf(key)) }, provider: ORG }] }));
    }
    if (examOpen(c)) {
      add(mk({ key: examPath(c), title: `Final exam · ${c.short}`, kind: 'exam', render: (ctx) => examPage(ctx, c),
        description: `The final exam of ${c.short}: ${c.exam!.total} questions in ${c.exam!.minutes} minutes. Pass it to earn a free certificate of completion.` }));
    }
  }
  if (courses.some(examOpen)) {
    add(mk({ key: '/certificate', title: 'Verify a certificate', kind: 'certificate', noindex: true,
      description: 'Check a Tobbyo Academy certificate of completion by its ID.', render: (ctx) => certificatePage(ctx) }));
  }
  add(mk({ key: '/404', title: 'Page not found', description: 'This page does not exist.', kind: 'notfound', noindex: true, render: notFoundPage }));
  // Breadcrumbs: Academy › course › page (each step that exists as a page).
  for (const p of pages.values()) p.crumbs = crumbs(pages, p);
  return pages;
}

function crumbs(pages: Map<string, Page>, p: Page): Crumb[] {
  if (p.key === '/' || p.kind === 'notfound') return [];
  const out: Crumb[] = [{ label: 'Academy', url: '/' }];
  const parts = p.key.split('/').filter(Boolean);
  for (let i = 1; i < parts.length; i++) {
    const parent = pages.get('/' + parts.slice(0, i).join('/'));
    if (parent) out.push({ label: parent.title, url: parent.url });
  }
  out.push({ label: p.kind === 'lesson' ? p.title.replace(/ · [^·]+$/, '') : p.title, url: p.url });
  return out;
}
