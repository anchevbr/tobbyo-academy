/**
 * Static build of Tobbyo Academy. Usage: `node tools/build.ts` (production) or `BUILD_MODE=preview node tools/build.ts`.
 * Output: dist/ (production), dist-preview/ (preview) or BUILD_OUT. The server (server/server.ts) serves it and runs the
 * exam API. Every step is deterministic; the only download is a Pyodide package a lesson needs (cached in .cache/).
 */
import { mkdirSync, rmSync, writeFileSync, readFileSync, cpSync, existsSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join, resolve } from 'node:path';
import { brotliCompressSync, gzipSync, constants as zc } from 'node:zlib';
import * as esbuild from 'esbuild';
import { academy, BUILD_MODE } from '../config/academy.ts';
import { loadAcademy } from '../src/academy/content.ts';
import { buildPages } from '../src/pages/routes.ts';
import { academyAssets } from '../src/pages/academy.ts';
import { documentHtml, INLINE_SCRIPT, type Assets } from '../src/pages/layout.ts';
import { absolute, type Ctx, type Page } from '../src/pages/site.ts';
import { builtLocales, localKey, pageStrings, SOURCE_LOCALE, type Locale } from '../src/i18n/index.ts';
import { raw } from '../src/lib/html.ts';
import { vendorPackages, type Lock } from './pyodide-packages.ts';

const ROOT = new URL('..', import.meta.url).pathname;
const OUT = process.env.BUILD_OUT ? resolve(process.env.BUILD_OUT) : join(ROOT, BUILD_MODE === 'preview' ? 'dist-preview' : 'dist');
const DEV = process.env.DEV === '1';
const started = performance.now();
const hash = (s: string | Uint8Array, n = 10) => createHash('sha256').update(s).digest('hex').slice(0, n);
const write = (rel: string, data: string | Uint8Array) => { const f = join(OUT, rel); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, data); };
const xml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

/* 1. Courses and pages, in every language of this build (unreviewed languages only in preview builds) */
const locales = builtLocales(BUILD_MODE === 'preview');
const coursesIn = new Map<Locale, ReturnType<typeof loadAcademy>>(locales.map((l) => [l, loadAcademy(undefined, l)]));
const courses = coursesIn.get(SOURCE_LOCALE)!;
const pages = new Map<string, Page>();
for (const l of locales) for (const [k, p] of buildPages(coursesIn.get(l)!, l)) pages.set(k, p);

/* 2. Static files */
cpSync(join(ROOT, 'public'), OUT, { recursive: true });
write('site.webmanifest', JSON.stringify({ name: academy.name, short_name: 'Academy', start_url: '/', icons: [
  { src: '/android-chrome-192x192.png', sizes: '192x192', type: 'image/png' }, { src: '/android-chrome-512x512.png', sizes: '512x512', type: 'image/png' },
  { src: '/maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }], theme_color: '#15171C', background_color: '#F4F0EA', display: 'standalone' }, null, 2));

/* 3. CSS: self-hosted fonts, brand tokens (without the remote font import), Academy styles */
const fontFiles = existsSync(join(ROOT, 'public/fonts')) ? readdirSync(join(ROOT, 'public/fonts')) : [];
const fontFaces: string[] = [];
const commissioner = fontFiles.filter((f) => /^Commissioner.*\.woff2$/.test(f));
for (const f of commissioner) {
  const w = /Bold/.test(f) ? 700 : /SemiBold/.test(f) ? 600 : /Medium/.test(f) ? 500 : 400;
  fontFaces.push(`@font-face{font-family:'Commissioner';src:url('/fonts/${f}') format('woff2');font-weight:${/Variable/.test(f) ? '100 900' : w};font-style:normal;font-display:swap}`);
}
if (fontFiles.includes('JetBrainsMono-Regular.subset.woff')) {
  fontFaces.push(`@font-face{font-family:'JetBrains Mono';src:url('/fonts/JetBrainsMono-Regular.subset.woff') format('woff');font-weight:400 500;font-style:normal;font-display:swap}`);
}
const tokens = readFileSync(join(ROOT, 'src/styles/tobbyo-tokens.css'), 'utf8').replace(/@import url\([^)]*\);\n?/g, '');
const cssSource = [fontFaces.join('\n'), tokens, readFileSync(join(ROOT, 'src/styles/academy.css'), 'utf8')].join('\n');
const cssResult = await esbuild.transform(cssSource, { loader: 'css', minify: true, target: ['chrome110', 'firefox115', 'safari16'], logLevel: 'silent' });
// A broken stylesheet (an unclosed block) would silently drop every rule after it: fail the build instead.
if (cssResult.warnings.length) throw new Error(`CSS: ${cssResult.warnings.map((w) => `${w.text} (line ${w.location?.line ?? '?'})`).join('; ')}`);
const css = cssResult.code;
const cssName = `/assets/academy.${hash(css)}.css`;
write(cssName, css);

/* 4. JavaScript: the shell, the lesson runtime, the exam and certificate pages */
const js = await esbuild.build({
  entryPoints: { site: join(ROOT, 'src/client/site.ts'), academy: join(ROOT, 'src/client/academy.ts'), exam: join(ROOT, 'src/client/academy-exam.ts') },
  bundle: true, format: 'esm', minify: true, target: ['es2022'], write: false, outdir: '/assets', entryNames: '[name].[hash]', splitting: true, chunkNames: 'chunk.[hash]',
  legalComments: 'none', define: { __ACADEMY_DEV__: JSON.stringify(DEV) },
});
const jsNames: Record<string, string> = {};
for (const f of js.outputFiles) {
  const rel = f.path.slice(f.path.indexOf('/assets/'));
  write(rel, f.contents);
  const base = rel.split('/').pop()!.split('.')[0]!;
  if (base === 'site' || base === 'academy' || base === 'exam') jsNames[base] = rel;
}
// The Python worker is a classic script (it loads Pyodide with importScripts).
const worker = await esbuild.build({ entryPoints: [join(ROOT, 'src/client/academy-worker.ts')], bundle: true, format: 'iife', minify: true, target: ['es2022'],
  write: false, outdir: '/assets', entryNames: 'academy-worker.[hash]', loader: { '.py': 'text' }, legalComments: 'none' });
const workerFile = worker.outputFiles[0]!; const workerRel = workerFile.path.slice(workerFile.path.indexOf('/assets/'));
write(workerRel, workerFile.contents);
academyAssets.worker = workerRel;

/* 5. Pyodide (CPython compiled to WebAssembly), self-hosted, versioned and precompressed. Absent when npm could not fetch it. */
const pyodideDir = join(ROOT, 'node_modules/pyodide');
if (existsSync(join(pyodideDir, 'pyodide.js'))) {
  const ver = (JSON.parse(readFileSync(join(pyodideDir, 'package.json'), 'utf8')) as { version: string }).version;
  for (const f of readdirSync(pyodideDir).filter((x) => /\.(js|mjs|wasm|zip|json|whl|tar)$/.test(x) && x !== 'package.json' && !x.endsWith('.d.ts'))) {
    const buf = readFileSync(join(pyodideDir, f));
    write(`pyodide/${ver}/${f}`, buf);
    if (buf.length > 1024 && !DEV) {
      write(`pyodide/${ver}/${f}.br`, brotliCompressSync(buf, { params: { [zc.BROTLI_PARAM_QUALITY]: 9, [zc.BROTLI_PARAM_SIZE_HINT]: buf.length } }));
      write(`pyodide/${ver}/${f}.gz`, gzipSync(buf, { level: 9 }));
    }
  }
  academyAssets.pyodide = `/pyodide/${ver}/`;
  // Packages that published lessons need (e.g. numpy), downloaded once from the Pyodide release, sha256-checked, cached.
  const needed = [...new Set([...coursesIn.values()].flat().flatMap((c) => c.lessons.filter((l) => l.available).flatMap((l) => l.packages)))];
  if (needed.length) {
    const lock = JSON.parse(readFileSync(join(pyodideDir, 'pyodide-lock.json'), 'utf8')) as Lock;
    const r = await vendorPackages({ lock, names: needed, version: ver, cacheDir: join(ROOT, '.cache/pyodide-packages') });
    for (const f of r.files) write(`pyodide/${ver}/${f.file}`, f.bytes);
    console.log(`Pyodide packages: ${r.files.map((f) => `${f.name} ${f.version}${f.cached ? '' : ' (downloaded)'}`).join(', ') || 'none'}`);
    for (const p of r.problems) console.warn(`WARNING: Pyodide package not self-hosted, lessons that need it will say so: ${p}`);
  }
} else {
  console.warn('WARNING: node_modules/pyodide is missing: pages are built, but code cannot run in the browser until `npm install` fetches it.');
}

/* 6. Pages */
const preloads = commissioner.length ? raw(commissioner.slice(0, 2).map((f) => `<link rel="preload" href="/fonts/${f}" as="font" type="font/woff2" crossorigin>`).join('')) : raw('');
const assets: Assets = { css: cssName, js: jsNames.site!, academyJs: jsNames.academy!, examJs: jsNames.exam!, fontPreloads: preloads };
const ctxFor = (p: Page): Ctx => ({
  page: p, courses: coursesIn.get(p.locale)!, locale: p.locale, t: pageStrings(p.locale),
  link: (key) => pages.get(localKey(p.locale, key))?.url ?? null,
  sourceLink: (key) => pages.get(localKey(SOURCE_LOCALE, key))?.url ?? null,
  // The same page in the other languages: only real translations (hreflang must not point at a different page).
  alternates: p.kind === 'notfound' ? [] : locales.filter((l) => l !== p.locale)
    .map((l) => ({ locale: l, url: pages.get(localKey(l, p.neutral))?.url ?? '' })).filter((x) => x.url),
});
let bytes = 0;
for (const p of pages.values()) {
  const out = documentHtml(ctxFor(p), assets);
  bytes += out.length;
  // Each language has its own "not found" page: /404.html, /el/404.html.
  write(p.kind === 'notfound' ? `${p.key.slice(1)}.html` : `${p.url}index.html`, out);
}

/* 7. Sitemap and robots.txt */
const indexable = (p: Page) => !p.noindex && p.kind !== 'notfound';
const urls = [...pages.values()].filter(indexable).sort((a, b) => a.url.localeCompare(b.url))
  .map((p) => `<url><loc>${xml(absolute(p.url))}</loc>${p.lastmod ? `<lastmod>${p.lastmod}</lastmod>` : ''}</url>`);
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);
write('robots.txt', BUILD_MODE === 'preview' ? '# Preview build: not for indexing.\nUser-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${academy.url}/sitemap.xml\n`);

/* 8. Security headers, shared by static hosts (_headers) and the Node server (headers.json) */
const scriptHash = createHash('sha256').update(INLINE_SCRIPT).digest('base64');
const csp = [
  "default-src 'self'", `script-src 'self' 'sha256-${scriptHash}'`, "style-src 'self' 'unsafe-inline'", "img-src 'self' data: blob:", "font-src 'self'",
  "connect-src 'self'", "worker-src 'self'", "form-action 'self'", "frame-ancestors 'none'", "base-uri 'self'", "object-src 'none'", "manifest-src 'self'", 'upgrade-insecure-requests',
].join('; ');
// The Python worker and the runtime files get their own policy: WebAssembly compilation, no DOM, same-origin only.
const workerCsp = ["default-src 'self'", "script-src 'self' 'wasm-unsafe-eval' 'unsafe-eval'", "connect-src 'self'", "object-src 'none'", "base-uri 'none'"].join('; ');
const headers: Record<string, string> = {
  'Content-Security-Policy': csp,
  'Strict-Transport-Security': 'max-age=31536000',
  'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()',
  'Cross-Origin-Opener-Policy': 'same-origin', 'Cross-Origin-Resource-Policy': 'same-origin',
  ...(BUILD_MODE === 'preview' ? { 'X-Robots-Tag': 'noindex, nofollow' } : {}),
};
write('headers.json', JSON.stringify({ global: headers, immutable: ['/assets/', '/fonts/', '/pyodide/'], worker: { csp: workerCsp, paths: ['/pyodide/', '/assets/academy-worker.'] } }, null, 2));
write('_headers', `/*\n${Object.entries(headers).map(([k, v]) => `  ${k}: ${v}`).join('\n')}\n/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n/fonts/*\n  Cache-Control: public, max-age=31536000, immutable\n/pyodide/*\n  Cache-Control: public, max-age=31536000, immutable\n  Content-Security-Policy: ${workerCsp}\n/assets/academy-worker.*\n  Content-Security-Policy: ${workerCsp}\n`);

/* 9. Build manifest for tests and reports */
write('build-manifest.json', JSON.stringify({
  mode: BUILD_MODE, locales, courses: courses.map((c) => c.id), pages: pages.size, indexable: [...pages.values()].filter(indexable).length,
  css: { file: cssName, bytes: Buffer.byteLength(css) }, js: Object.fromEntries(js.outputFiles.map((f) => [f.path.slice(f.path.indexOf('/assets/')), f.contents.byteLength])),
  pyodide: academyAssets.pyodide || null,
  routes: [...pages.values()].filter((p) => p.kind !== 'notfound').map((p) => ({ url: p.url, key: p.key, locale: p.locale, kind: p.kind, status: p.status, noindex: p.noindex })),
}, null, 2));

console.log(`Built ${pages.size} pages (${[...pages.values()].filter(indexable).length} indexable) of ${courses.length} course${courses.length === 1 ? '' : 's'} in ${locales.join(', ')}, ${BUILD_MODE} mode → ${OUT.replace(ROOT, '')} · CSS ${(Buffer.byteLength(css) / 1024).toFixed(1)} KB · HTML ${(bytes / 1024 / 1024).toFixed(2)} MB · ${Math.round(performance.now() - started)} ms`);
