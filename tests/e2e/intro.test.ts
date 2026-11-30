/**
 * The arrival intro (about 2.5 seconds): every time a visitor arrives from tobbyo.com, once per session otherwise, never
 * between the Academy's own pages, never with reduced motion or on the certificate check. It can be skipped and must
 * leave the page fully usable behind it.
 */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { start } from './helpers.ts';

let env: Awaited<ReturnType<typeof start>>;
before(async () => { env = await start(); });
after(async () => { await env.stop(); });
const playing = (p: Page) => p.evaluate(() => document.documentElement.classList.contains('ac-intro-play'));

test('plays on the first page of a session, then gets out of the way, and not again in that session', async () => {
  const ctx = await env.browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await ctx.newPage(); const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(env.base + '/python-ai/');
  assert.equal(await playing(page), true);
  assert.equal(await page.locator('.ac-boot').isVisible(), true);
  assert.match(await page.locator('.ac-boot-url').textContent() ?? '', /^academy\.tobbyo\.com$/);
  assert.equal(await page.locator('.ac-boot').getAttribute('aria-hidden'), 'true');
  await page.waitForFunction(() => !document.documentElement.classList.contains('ac-intro-play'), undefined, { timeout: 4000 });
  assert.equal(await page.locator('.ac-boot').isVisible(), false);
  await page.getByRole('link', { name: 'See the course content' }).click(); // the page behind is usable
  await page.goto(env.base + '/');
  assert.equal(await playing(page), false, 'once per session');
  assert.deepEqual(errors, [], 'no script or CSP errors');
  await ctx.close();
});

test('plays again every time the visitor comes from tobbyo.com, but not when moving inside the Academy', async () => {
  const ctx = await env.browser.newContext();
  const page = await ctx.newPage();
  await page.goto(env.base + '/', { referer: 'https://tobbyo.com/' });
  assert.equal(await playing(page), true);
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => !document.documentElement.classList.contains('ac-intro-play'), undefined, { timeout: 1000 });
  await page.goto(env.base + '/python-ai/', { referer: env.base + '/' });
  assert.equal(await playing(page), false, 'not between the Academy\'s own pages');
  await page.goto(env.base + '/python-ai/', { referer: 'https://www.tobbyo.com/en/' });
  assert.equal(await playing(page), true, 'again when coming back from the main site');
  await page.goto(env.base + '/', { referer: 'https://tobbyo.com.evil.example/' });
  assert.equal(await playing(page), false, 'only the main site counts');
  await ctx.close();
});

test('any key or click skips it at once', async () => {
  const ctx = await env.browser.newContext();
  const page = await ctx.newPage();
  await page.goto(env.base + '/');
  assert.equal(await playing(page), true);
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => !document.documentElement.classList.contains('ac-intro-play'), undefined, { timeout: 1000 });
  await ctx.close();
});

test('never with reduced motion, nor on the certificate check', async () => {
  const calm = await env.browser.newContext({ reducedMotion: 'reduce' });
  const p1 = await calm.newPage(); await p1.goto(env.base + '/');
  assert.equal(await playing(p1), false);
  await calm.close();
  const ctx = await env.browser.newContext();
  const p2 = await ctx.newPage(); await p2.goto(env.base + '/certificate/?id=TA-0000-0000-0000');
  assert.equal(await playing(p2), false);
  await p2.goto(env.base + '/');
  assert.equal(await playing(p2), true, 'the certificate check does not use up the session\'s intro');
  await ctx.close();
});
