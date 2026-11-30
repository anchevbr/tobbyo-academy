/** Languages: the interface dictionaries, translated syllabus text and lessons, and the pages of a second language. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, copyFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { loadCourse, COURSES_DIR } from '../../src/academy/content.ts';
import { buildPages } from '../../src/pages/routes.ts';
import { documentHtml } from '../../src/pages/layout.ts';
import { raw } from '../../src/lib/html.ts';
import { pagesEn } from '../../src/i18n/pages.en.ts';
import { pagesEl } from '../../src/i18n/pages.el.ts';
import { clientEn } from '../../src/i18n/client.en.ts';
import { clientEl } from '../../src/i18n/client.el.ts';
import { LOCALES, LOCALE_INFO, builtLocales, localeOfPath, localKey, neutralKey, pageStrings, type Locale } from '../../src/i18n/index.ts';
import type { Ctx, Page } from '../../src/pages/site.ts';

/** Every key of a dictionary, as dotted paths, so two languages can be compared. */
function keys(o: object, prefix = ''): string[] {
  return Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' && !Array.isArray(v) ? keys(v as object, `${prefix}${k}.`) : [`${prefix}${k}`]));
}

test('every language has every interface text, with the same shape as English', () => {
  assert.deepEqual(keys(pagesEl).sort(), keys(pagesEn).sort());
  assert.deepEqual(keys(clientEl).sort(), keys(clientEn).sort());
  for (const [k, v] of Object.entries(clientEn)) assert.equal(typeof (clientEl as Record<string, unknown>)[k], typeof v, k);
  assert.equal(pagesEl.landing.principles.length, pagesEn.landing.principles.length);
  assert.equal(pagesEl.course.steps.length, pagesEn.course.steps.length);
  assert.equal(pagesEl.course.faqItems(true, 81, 3).length, pagesEn.course.faqItems(true, 81, 3).length);
  // Plurals and numbers are built by each language, not glued from English.
  assert.equal(pagesEn.lessons(1), '1 lesson'); assert.equal(pagesEn.lessons(3), '3 lessons');
  assert.equal(pagesEl.lessons(1), '1 μάθημα'); assert.equal(pagesEl.lessons(3), '3 μαθήματα');
  assert.equal(pagesEn.duration(135), '2h 15m'); assert.equal(pagesEl.duration(135), '2 ώρ. 15 λεπ.');
});

test('languages: English at the root, the others under their prefix; unreviewed ones only in preview builds', () => {
  assert.equal(LOCALE_INFO.en.prefix, '');
  assert.equal(localKey('el', '/'), '/el'); assert.equal(localKey('el', '/python-ai'), '/el/python-ai'); assert.equal(localKey('en', '/python-ai'), '/python-ai');
  assert.equal(neutralKey('/el/python-ai/m01/welcome'), '/python-ai/m01/welcome'); assert.equal(neutralKey('/el'), '/');
  assert.equal(localeOfPath('/el/python-ai/'), 'el'); assert.equal(localeOfPath('/elephants/'), 'en'); assert.equal(localeOfPath('/'), 'en');
  for (const l of LOCALES) assert.ok(builtLocales(true).includes(l));
  assert.deepEqual(builtLocales(false), LOCALES.filter((l) => LOCALE_INFO[l].reviewed));
  assert.ok(builtLocales(false).includes('en'));
  assert.equal(pagesEn.shell.unreviewed, '', 'the source language needs no draft notice');
  if (!LOCALE_INFO.el.reviewed) assert.ok(pagesEl.shell.unreviewed, 'an unreviewed language says so on every page');
});

/** A copy of the real course with a small Greek translation: the syllabus text of module 1 and its first lesson. */
function greekCopy(): string {
  const root = mkdtempSync(join(tmpdir(), 'tb-i18n-'));
  const dir = join(root, 'python-ai');
  mkdirSync(join(dir, 'el', 'm01'), { recursive: true });
  copyFileSync(join(COURSES_DIR, 'python-ai', 'course.yaml'), join(dir, 'course.yaml'));
  copyFileSync(join(COURSES_DIR, 'python-ai', 'exam.yaml'), join(dir, 'exam.yaml'));
  writeFileSync(join(dir, 'el', 'course.yaml'), [
    'title: "Python και τεχνητή νοημοσύνη"',
    'modules:',
    '  m01: { title: "Τα πρώτα βήματα", summary: "Τι είναι ένα πρόγραμμα." }',
    'lessons:',
    '  m01/welcome: "Καλώς ήρθες"',
  ].join('\n'));
  writeFileSync(join(dir, 'el', 'm01', 'welcome.md'), [
    '---', 'title: "Καλώς ήρθες"', 'status: published', 'description: "Το πρώτο μάθημα του σεμιναρίου, στα ελληνικά."', 'objectives:', '  - "Να τρέξεις το πρώτο σου πρόγραμμα"', '---',
    'Γεια σου!', '', '```python run', 'print("Γεια σου")', '```', '',
    '```exercise', 'title: Πρώτη άσκηση', 'prompt: Τύπωσε 1.', 'starter: ""', 'solution: print(1)', 'tests: check(output.strip() == "1", "Τύπωσε 1.")', 'hints: ["Χρησιμοποίησε print."]', '```', '',
  ].join('\n'));
  return root;
}

test('a translation lays its syllabus text over course.yaml and renders its lessons with its own interface text', () => {
  const root = greekCopy();
  const el = loadCourse('python-ai', root, 'el');
  const en = loadCourse('python-ai', root, 'en');
  assert.equal(el.locale, 'el');
  assert.equal(el.title, 'Python και τεχνητή νοημοσύνη');
  assert.equal(el.short, en.short, 'what the translation leaves out stays in English');
  const m01 = el.partsResolved[0]!.modules[0]!;
  assert.equal(m01.title, 'Τα πρώτα βήματα');
  const welcome = el.lessons.find((l) => l.id === 'welcome')!;
  assert.equal(welcome.title, 'Καλώς ήρθες'); assert.ok(welcome.available);
  assert.match(welcome.html, />Τρέξε</); assert.match(welcome.html, />Έλεγξε την απάντησή μου</);
  assert.doesNotMatch(welcome.html, />Run</);
  assert.equal(el.lessons.filter((l) => l.available).length, 1, 'untranslated lessons are "coming soon" in Greek');
  assert.doesNotMatch(en.title, /τεχνητή/, 'the English copy keeps the English syllabus');
});

test('a translation that names a lesson or module that does not exist is refused', () => {
  const root = greekCopy();
  writeFileSync(join(root, 'python-ai', 'el', 'course.yaml'), 'lessons:\n  m01/nope: "Τίποτα"\n');
  assert.throws(() => loadCourse('python-ai', root, 'el'), /m01\/nope.*not in course\.yaml/);
});

test('Greek pages: under /el/, lang="el", Greek interface, links stay in Greek, and the exam links to the English one', () => {
  const root = greekCopy();
  const cIn: Record<Locale, ReturnType<typeof loadCourse>[]> = { en: [loadCourse('python-ai', root, 'en')], el: [loadCourse('python-ai', root, 'el')] };
  const pages = new Map<string, Page>([...buildPages(cIn.en, 'en'), ...buildPages(cIn.el, 'el')]);
  for (const k of ['/el', '/el/python-ai', '/el/python-ai/m01/welcome', '/el/certificate', '/el/404']) assert.ok(pages.has(k), k);
  assert.ok(!pages.has('/el/python-ai/exam'), 'the exam is built only in the language of its question bank');
  assert.ok(!pages.has('/el/python-ai/m01/what-is-a-program'), 'untranslated lessons have no Greek page');
  const assets = { css: '/a.css', js: '/a.js', academyJs: '/b.js', examJs: '/c.js', fontPreloads: raw('') };
  const ctxFor = (p: Page): Ctx => ({
    page: p, courses: cIn[p.locale], locale: p.locale, t: pageStrings(p.locale),
    link: (key) => pages.get(localKey(p.locale, key))?.url ?? null,
    sourceLink: (key) => pages.get(localKey('en', key))?.url ?? null,
    alternates: (['en', 'el'] as Locale[]).filter((l) => l !== p.locale).map((l) => ({ locale: l, url: pages.get(localKey(l, p.neutral))?.url ?? '' })).filter((x) => x.url),
  });
  const course = documentHtml(ctxFor(pages.get('/el/python-ai')!), assets);
  assert.match(course, /<html lang="el"/);
  assert.match(course, /<link rel="alternate" hreflang="en" href="https:\/\/academy\.tobbyo\.com\/python-ai\/">/);
  assert.match(course, /Περιεχόμενο σεμιναρίου/);
  assert.match(course, /href="\/el\/python-ai\/m01\/welcome\/"/, 'the translated lesson is linked in Greek');
  assert.match(course, /<a href="\/python-ai\/exam\/" hreflang="en" lang="en">Τελική εξέταση<\/a>/);
  assert.match(course, /μόνο στα αγγλικά/);
  assert.doesNotMatch(course, /href="\/python-ai\/m01\//, 'no links from Greek pages to English lessons');
  const lesson = documentHtml(ctxFor(pages.get('/el/python-ai/m01/welcome')!), assets);
  assert.match(lesson, /<html lang="el"/);
  assert.match(lesson, /Ενότητα 1: Τα πρώτα βήματα · Μάθημα 1 από 7/);
  const home = documentHtml(ctxFor(pages.get('/python-ai')!), assets);
  assert.match(home, /<a href="\/el\/python-ai\/" hreflang="el" lang="el">Ελληνικά<\/a>/, 'English pages offer the Greek translation');
  const crumbs = pages.get('/el/python-ai/m01/welcome')!.crumbs;
  assert.deepEqual(crumbs.map((c) => c.url), ['/el/', '/el/python-ai/', '/el/python-ai/m01/welcome/']);
});
