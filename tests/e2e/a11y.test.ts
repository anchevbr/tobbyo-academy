/**
 * Automated accessibility checks over every built page, in light and dark themes.
 * These complement, and never replace, manual testing with keyboards and screen readers (see docs/TESTING.md).
 * Writes reports/accessibility.json.
 */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { start } from './helpers.ts';
import { audit } from './audit.ts';

type Finding = { page: string; theme: string; rule: string; detail: string };
let env: Awaited<ReturnType<typeof start>>;
before(async () => { env = await start(); });
after(async () => { await env.stop(); });

test('automated accessibility checks pass on every page, in light and dark themes', async () => {
  const manifest = JSON.parse(readFileSync(new URL('../../dist/build-manifest.json', import.meta.url), 'utf8')) as { routes: { url: string }[] };
  const findings: Finding[] = [];
  for (const theme of ['light', 'dark'] as const) {
    const ctx = await env.browser.newContext({ viewport: { width: 1280, height: 900 }, colorScheme: theme });
    await ctx.addInitScript(() => { try { sessionStorage.setItem('tb-academy-intro', '1'); } catch { /* */ } });
    const page = await ctx.newPage();
    for (const r of manifest.routes) {
      await page.goto(env.base + r.url, { waitUntil: 'load' });
      await page.evaluate(() => document.querySelectorAll('.reveal, .station').forEach((e) => e.classList.add('is-in')));
      await page.waitForTimeout(30);
      for (const f of await page.evaluate(audit)) findings.push({ page: r.url, theme, ...f });
    }
    await ctx.close();
  }
  mkdirSync(new URL('../../reports/', import.meta.url), { recursive: true });
  const summary = Object.entries(findings.reduce<Record<string, number>>((a, f) => ({ ...a, [f.rule]: (a[f.rule] ?? 0) + 1 }), {}));
  writeFileSync(new URL('../../reports/accessibility.json', import.meta.url), JSON.stringify({ generated: new Date().toISOString(), pagesChecked: manifest.routes.length, themes: ['light', 'dark'], summary: Object.fromEntries(summary), findings }, null, 2));
  assert.deepEqual(findings.slice(0, 15), []);
});
