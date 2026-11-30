/**
 * Academy end-to-end tests. Pyodide cannot be downloaded in every environment, so the browser loads a
 * stand-in runtime that forwards each request to the same harness running on CPython (tests/e2e/python-bridge).
 * Everything else (worker, editor, exercises, quizzes, progress) is the production code.
 */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer, type Server } from 'node:http';
import { spawn } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { AddressInfo } from 'node:net';
import type { Browser, Page } from 'playwright';
import { launch } from './helpers.ts';
import { createApp } from '../../server/server.ts';

const HARNESS = new URL('../../src/academy/harness.py', import.meta.url).pathname;
const FAKE_PYODIDE = `self.loadPyodide = async function () { var g = {}; return {
  globals: { set: function (k, v) { g[k] = v; } }, loadPackage: async function () {},
  runPython: function (code) { if (code.indexOf('find_spec') !== -1) return '[]'; if (code.indexOf('_tobbyo_entry(') !== 0) return undefined;
    var x = new XMLHttpRequest(); x.open('POST', '/__test/python', false); x.send(g._tobbyo_payload); return x.responseText; } }; };`;
let server: Server; let base = ''; let browser: Browser;

before(async () => {
  const app = createApp({ root: new URL('../../dist/', import.meta.url).pathname, dataDir: mkdtempSync(join(tmpdir(), 'tb-ac-')), log: false });
  const handler = app.listeners('request')[0] as (req: import('node:http').IncomingMessage, res: import('node:http').ServerResponse) => void;
  server = createServer(async (req, res) => {
    if (req.url === '/__test/pyodide/pyodide.js') { res.setHeader('content-type', 'text/javascript'); res.end(FAKE_PYODIDE); return; }
    if (req.url === '/__test/python' && req.method === 'POST') {
      let body = ''; for await (const c of req) body += c;
      // Longer than the browser's 10 s limit, so the browser's own time limit is what the tests exercise.
      const py = spawn('python3', [HARNESS], { timeout: 15000 }); let out = ''; let err = '';
      py.stdout.on('data', (d) => (out += d)); py.stderr.on('data', (d) => (err += d)); py.stdin.end(body);
      py.on('close', () => { if (res.writableEnded) return; res.setHeader('content-type', 'application/json'); res.end(out || JSON.stringify({ output: '', error: { type: 'Bridge', message: err, line: null, text: err || 'bridge failed', hint: '' } })); });
      req.on('close', () => py.kill()); return;
    }
    handler(req, res);
  });
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  browser = await launch();
});
after(async () => { await browser.close(); await new Promise<void>((r) => server.close(() => r())); });

async function lesson(path: string): Promise<{ page: Page; errors: string[]; close: () => Promise<void> }> {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.addInitScript(() => { (window as unknown as { __TOBBYO_PYODIDE__: string }).__TOBBYO_PYODIDE__ = '/__test/pyodide/'; try { sessionStorage.setItem('tb-academy-intro', '1'); } catch { /* */ } });
  const page = await ctx.newPage(); const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e))); page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(base + path, { waitUntil: 'networkidle' });
  return { page, errors, close: () => ctx.close() };
}

test('course page lists the syllabus and links only available lessons', async () => {
  const { page, close } = await lesson('/python-ai/');
  assert.match(await page.locator('h1').innerText(), /Python and AI/);
  assert.ok((await page.locator('.syl-lesson--available a').count()) >= 5);
  assert.equal(await page.locator('.syl-lesson--soon a').count(), 0, 'coming-soon lessons are not links');
  await close();
});

test('a runnable example runs real Python and shows its output', async () => {
  const { page, errors, close } = await lesson('/python-ai/m01/python-as-a-calculator/');
  const cell = page.locator('[data-py-cell]').first();
  await cell.locator('[data-run]').click();
  await page.waitForFunction(() => !document.querySelector('[data-py-cell] [data-output]')?.hasAttribute('hidden'));
  assert.match(await cell.locator('[data-output]').innerText(), /10\n4\n21\n2\.3333333333333335/);
  // Edit the code: type into the editor and run with Ctrl+Enter
  await cell.locator('[data-input]').fill('print(6 * 7)');
  await cell.locator('[data-input]').press('Control+Enter');
  await page.waitForFunction(() => /42/.test(document.querySelector('[data-py-cell] [data-output]')?.textContent ?? ''));
  assert.deepEqual(errors, []);
  await close();
});

test('errors are shown with the line marked and a plain-language hint', async () => {
  const { page, close } = await lesson('/python-ai/m01/when-things-go-wrong/');
  const cell = page.locator('[data-py-cell]').first();
  await cell.locator('[data-run]').click();
  await page.waitForFunction(() => /NameError/.test(document.querySelector('[data-py-cell] [data-output]')?.textContent ?? ''));
  const out = await cell.locator('[data-output]').innerText();
  assert.match(out, /Line one works\.\nLine two works too\./, 'the lines before the error ran');
  assert.match(out, /NameError: name 'pritn' is not defined/); assert.match(out, /Hint: Python does not know this name/);
  assert.equal(await cell.locator('.py-gutter .is-error').innerText(), '3');
  await close();
});

test('exercise: wrong answer, hint, right answer, XP, quiz and lesson completion', async () => {
  const { page, close } = await lesson('/python-ai/m01/welcome/');
  const ex = page.locator('[data-exercise]').first();
  await ex.locator('[data-check]').click();
  await page.waitForFunction(() => document.querySelector('[data-exercise] [data-result]')?.classList.contains('is-fail'));
  assert.match(await ex.locator('[data-result]').innerText(), /Not yet/);
  await ex.locator('[data-hint]').click();
  assert.ok(await ex.locator('[data-hints] li').first().isVisible());
  await ex.locator('[data-input]').fill('print("I am ready to learn Python")');
  await ex.locator('[data-check]').click();
  await page.waitForFunction(() => document.querySelector('[data-exercise] [data-result]')?.classList.contains('is-pass'));
  assert.match(await ex.locator('[data-result]').innerText(), /All 2 checks passed.*\+20 XP/);
  assert.equal(await page.locator('[data-complete]').isDisabled(), true, 'the second exercise and the quiz are still to do');
  const ex2 = page.locator('[data-exercise]').nth(1);
  await ex2.locator('[data-input]').fill('print("My name is Sam")\nprint("I like football")');
  await ex2.locator('[data-check]').click();
  await page.waitForFunction(() => document.querySelectorAll('[data-exercise] [data-result]')[1]?.classList.contains('is-pass'));
  // Six questions: the second one wrong on purpose (no XP for it), the others right the first time (+5 XP each).
  for (const [q, option] of [[0, 0], [1, 0], [2, 1], [3, 1], [4, 1], [5, 1]] as const) await page.locator('[data-quiz-q]').nth(q).locator(`[data-option="${option}"]`).click();
  assert.match(await page.locator('[data-quiz-q]').nth(1).locator('[data-feedback]').innerText(), /Not quite: the answer is B/);
  assert.equal(await page.locator('[data-complete]').isDisabled(), false);
  await page.locator('[data-complete]').click();
  const xp = await page.locator('[data-xp-total]').innerText();
  assert.equal(xp, '75 XP', '2 exercises × 20 + 5 quiz answers × 5 + 10 for the lesson');
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('tb-academy:python-ai') ?? '{}'));
  assert.ok(stored.lessons['m01/welcome']); assert.equal(stored.xp, 75);
  await page.reload({ waitUntil: 'networkidle' });
  assert.equal(await page.locator('[data-complete]').isDisabled(), true, 'stays complete after reload');
  assert.ok(await page.locator('.map-lesson.is-done').count() >= 1);
  await close();
});

test('an infinite loop is stopped by the time limit and Python recovers', async () => {
  const { page, close } = await lesson('/python-ai/m01/first-program/');
  const cell = page.locator('[data-py-cell]').first();
  await cell.locator('[data-input]').fill('while True:\n    pass');
  await cell.locator('[data-run]').click();
  await page.waitForFunction(() => /ran for more than 10 seconds/.test(document.querySelector('[data-py-cell] [data-output]')?.textContent ?? ''), null, { timeout: 20000 });
  await cell.locator('[data-input]').fill('print("recovered")');
  await cell.locator('[data-run]').click();
  await page.waitForFunction(() => /recovered/.test(document.querySelector('[data-py-cell] [data-output]')?.textContent ?? ''), null, { timeout: 20000 });
  await close();
});

test('without the runtime, lessons still read well and say why code cannot run', async () => {
  const ctx = await browser.newContext(); const page = await ctx.newPage();
  await page.addInitScript(() => { try { sessionStorage.setItem('tb-academy-intro', '1'); } catch { /* */ } });
  await page.goto(base + '/python-ai/m01/welcome/', { waitUntil: 'networkidle' });
  await page.locator('[data-exercise] [data-input]').first().click();
  await page.waitForFunction(() => /not available/.test(document.querySelector('[data-runtime]')?.textContent ?? ''));
  assert.equal(await page.locator('[data-exercise] [data-check]').first().isVisible(), false);
  assert.equal(await page.locator('[data-exercise] [data-solution]').first().isVisible(), true);
  await ctx.close();
});

test('program input: each line of the box answers one input() call, and an empty box is an empty answer', async () => {
  const { page, errors, close } = await lesson('/python-ai/m02/types-and-input/');
  const cell = page.locator('[data-py-cell]').first();
  const out = () => cell.locator('[data-output]').innerText();
  await cell.locator('[data-run]').click();
  await page.waitForFunction(() => /Nice to meet you/.test(document.querySelector('[data-py-cell] [data-output]')?.textContent ?? ''));
  assert.match(await out(), /What is your name\? Lily\nNice to meet you, Lily!/);
  await cell.locator('[data-stdin]').fill('Grace');
  await cell.locator('[data-run]').click();
  await page.waitForFunction(() => /Grace!/.test(document.querySelector('[data-py-cell] [data-output]')?.textContent ?? ''));
  await cell.locator('[data-stdin]').fill('');
  await cell.locator('[data-run]').click();
  await page.waitForFunction(() => /Nice to meet you, !/.test(document.querySelector('[data-py-cell] [data-output]')?.textContent ?? ''));
  assert.doesNotMatch(await out(), /EOFError/);
  assert.deepEqual(errors, []);
  await close();
});

test('a multi-function checkpoint is graded in the browser, with its own XP value', async () => {
  const { page, errors, close } = await lesson('/python-ai/m06/checkpoint-gradebook/');
  const ex = page.locator('[data-exercise]').last(); // the checkpoint comes after the warm-ups
  const solution = await ex.locator('[data-exercise-data]').evaluate((el) => JSON.parse(el.textContent ?? '{}').solution as string);
  await ex.locator('[data-check]').click();
  await page.waitForFunction(() => [...document.querySelectorAll('[data-exercise]')].at(-1)?.querySelector('[data-result]')?.classList.contains('is-fail'));
  assert.match(await ex.locator('[data-result]').innerText(), /parse_line/, 'the first failing check names the function');
  await ex.locator('[data-input]').fill(solution);
  await ex.locator('[data-check]').click();
  await page.waitForFunction(() => [...document.querySelectorAll('[data-exercise]')].at(-1)?.querySelector('[data-result]')?.classList.contains('is-pass'), null, { timeout: 20000 });
  assert.match(await ex.locator('[data-result]').innerText(), /\+80 XP/);
  assert.deepEqual(errors, []);
  await close();
});

test('exercise files are listed, created for each run, and importable as modules', async () => {
  const { page, errors, close } = await lesson('/python-ai/m09/modules-and-imports/');
  const ex = page.locator('[data-exercise]').first();
  assert.equal(await ex.locator('.ex-file-name').innerText(), 'pricing.py');
  const solution = await ex.locator('[data-exercise-data]').evaluate((el) => JSON.parse(el.textContent ?? '{}').solution as string);
  await ex.locator('[data-input]').fill(solution);
  await ex.locator('[data-check]').click();
  await page.waitForFunction(() => document.querySelector('[data-exercise] [data-result]')?.classList.contains('is-pass'), null, { timeout: 20000 });
  await ex.locator('[data-run]').click();
  await page.waitForFunction(() => /12\.00\n2\.00/.test(document.querySelector('[data-exercise] [data-output]')?.textContent ?? ''));
  assert.deepEqual(errors, []);
  await close();
});
