/** The built Academy, served by the real server: pages at the root of its own origin, links back to tobbyo.com, headers. */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { AddressInfo } from 'node:net';
import { createApp } from '../../server/server.ts';
import { builtLocales, type Locale } from '../../src/i18n/index.ts';

const root = new URL('../../dist/', import.meta.url).pathname;
const manifest = JSON.parse(readFileSync(join(root, 'build-manifest.json'), 'utf8')) as { locales: Locale[]; routes: { url: string; kind: string; locale: string }[] };
const server = createApp({ root, dataDir: mkdtempSync(join(tmpdir(), 'tb-site-')), log: false });
let base = '';
before(async () => { await new Promise<void>((r) => server.listen(0, '127.0.0.1', r)); base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`; });
after(async () => { await new Promise<void>((r) => server.close(() => r())); });
const get = async (path: string, headers: Record<string, string> = {}) => { const r = await fetch(base + path, { redirect: 'manual', headers }); return { status: r.status, headers: r.headers, body: await r.text() }; };

test('every page is built at the root of the Academy origin, with the same addresses academy.tobbyo.com has today', () => {
  const urls = manifest.routes.map((r) => r.url);
  for (const u of ['/', '/python-ai/', '/python-ai/m01/welcome/', '/python-ai/exam/', '/certificate/']) assert.ok(urls.includes(u), u);
  assert.ok(manifest.routes.filter((r) => r.kind === 'lesson').length >= 100);
  for (const u of urls) assert.ok(existsSync(join(root, u, 'index.html')), u);
  assert.ok(!urls.some((u) => u.startsWith('/en/')), 'no main-site paths');
});

test('a production build has only the reviewed languages; English pages say lang="en"', async () => {
  assert.deepEqual(manifest.locales, builtLocales(false));
  for (const r of manifest.routes) assert.ok((manifest.locales as string[]).includes(r.locale), r.url);
  if (!(manifest.locales as string[]).includes('el')) {
    assert.ok(!manifest.routes.some((r) => r.url.startsWith('/el/')), 'no Greek pages until a native speaker has reviewed them');
    assert.equal((await get('/el/')).status, 404);
  }
  assert.match((await get('/')).body, /<html lang="en"/);
});

test('pages: canonical on the Academy origin, one h1, the shell links back to tobbyo.com', async () => {
  const home = await get('/');
  assert.equal(home.status, 200);
  assert.match(home.body, /<link rel="canonical" href="https:\/\/academy\.tobbyo\.com\/">/);
  assert.match(home.body, /<title>Tobbyo Academy: free courses in Python and AI<\/title>/);
  assert.match(home.body, /href="https:\/\/tobbyo\.com\/en\/"/, 'header and footer link to the main site');
  assert.equal((home.body.match(/<h1[ >]/g) ?? []).length, 1);
  const lesson = await get('/python-ai/m01/welcome/');
  assert.equal(lesson.status, 200);
  assert.match(lesson.body, /<link rel="canonical" href="https:\/\/academy\.tobbyo\.com\/python-ai\/m01\/welcome\/">/);
  assert.match(lesson.body, /<header class="ac-player-bar"/, 'lessons open in the player, with its own bar');
  assert.doesNotMatch(lesson.body, /class="site-header"/);
  assert.match(lesson.body, /<a href="\/python-ai\/" class="ac-player-course">Python and AI/);
  const lessons = manifest.routes.filter((r) => r.kind === 'lesson').length;
  assert.equal((lesson.body.match(/data-lesson-key=/g) ?? []).length, lessons, 'the sidebar lists every lesson of the course');
  assert.match(lesson.body, /class="map-lesson ac-side-lesson is-current"/);
  assert.match(lesson.body, /data-worker="\/assets\/academy-worker\.[\w-]+\.js"/);
  assert.doesNotMatch(lesson.body, /href="\/en\//, 'no links to main-site paths on this origin');
});

test('the course page: title band, what you will learn, course content, requirements, instructor, enrol card', async () => {
  const course = await get('/python-ai/');
  for (const part of ['class="ac-band"', "What you'll learn", 'Course content', 'Requirements', 'Who this course is for', 'Instructor', 'This course includes', 'data-continue'])
    assert.ok(course.body.includes(part.replace("'", '&#39;')) || course.body.includes(part), part);
  assert.match(course.body, /\d+h( \d+m)? total length/);
  assert.doesNotMatch(course.body, /rating|students enrolled|reviews/i, 'no ratings or numbers that do not exist');
  const home = await get('/');
  assert.match(home.body, /class="ac-row"/); assert.match(home.body, /<p class="ac-row-price">Free<\/p>/);
});

test('the legal links stay hidden until those pages are published on tobbyo.com', async () => {
  const exam = await get('/python-ai/exam/');
  assert.doesNotMatch(exam.body, /privacy notice<\/a>/);
  assert.doesNotMatch(exam.body, /Privacy notice/);
});

test('server: redirects to the trailing slash, a branded 404, health check, sitemap and robots', async () => {
  const r = await get('/python-ai'); assert.equal(r.status, 301); assert.equal(r.headers.get('location'), '/python-ai/');
  const nf = await get('/nope/'); assert.equal(nf.status, 404); assert.match(nf.body, /This page is not here/);
  assert.equal((await get('/healthz')).body, 'ok');
  const sm = await get('/sitemap.xml'); assert.match(sm.body, /<loc>https:\/\/academy\.tobbyo\.com\/python-ai\/m01\/welcome\/<\/loc>/);
  assert.doesNotMatch(sm.body, /certificate/, 'the verification page is not indexed');
  assert.match((await get('/robots.txt')).body, /Sitemap: https:\/\/academy\.tobbyo\.com\/sitemap\.xml/);
  assert.equal((await get('/api/nothing')).status, 404);
  assert.equal((await get('/.env')).status, 404);
  assert.equal((await get('/../package.json')).status, 404);
});

test('headers: a strict page policy, and WebAssembly allowed only for the Python worker', async () => {
  const page = await get('/');
  const csp = page.headers.get('content-security-policy')!;
  assert.match(csp, /script-src 'self' 'sha256-/); assert.doesNotMatch(csp, /unsafe-eval/);
  assert.equal(page.headers.get('x-frame-options'), 'DENY');
  const worker = manifest.routes.length && (readFileSync(join(root, 'python-ai/m01/welcome/index.html'), 'utf8').match(/data-worker="([^"]+)"/)?.[1] ?? '');
  const w = await get(worker as string);
  assert.equal(w.status, 200); assert.match(w.headers.get('content-security-policy')!, /'wasm-unsafe-eval'/);
  assert.match(w.headers.get('cache-control')!, /immutable/);
});
