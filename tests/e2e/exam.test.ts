/** The final exam and the certificate page in a real browser, against the real server and question bank. */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import type { Browser, Page } from 'playwright';
import { launch } from './helpers.ts';
import { createApp } from '../../server/server.ts';
import { loadExamBank } from '../../src/academy/exam.ts';
import { audit } from './audit.ts';

const bank = loadExamBank(new URL('../../courses/python-ai/', import.meta.url).pathname)!;
const dataDir = mkdtempSync(join(tmpdir(), 'tb-exam-'));
let server: Server; let base = ''; let browser: Browser;
before(async () => {
  server = createApp({ root: new URL('../../dist/', import.meta.url).pathname, dataDir, log: false, academyBanks: new Map([['python-ai', bank]]), examStartsPerDay: 20 });
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  browser = await launch();
});
after(async () => { await browser.close(); await new Promise<void>((r) => server.close(() => r())); });

const EXAM = '/python-ai/exam/';
/** The shown option index that is correct for each question of an attempt (read from the server's own record). */
async function rightAnswers(page: Page): Promise<number[]> {
  const id = await page.evaluate(() => JSON.parse(localStorage.getItem('tb-academy-exam:python-ai')!).attempt as string);
  const a = JSON.parse(readFileSync(join(dataDir, 'academy', 'attempts', `${id}.json`), 'utf8')) as { questions: { id: string; order: number[] }[] };
  return a.questions.map((q) => q.order.indexOf(bank.questions.get(q.id)!.answer));
}
const pick = (page: Page, n: number, option: number) => page.locator(`#q${n} input[type=radio]`).nth(option).check();

/** A page without the arrival intro (tests/e2e/intro.test.ts covers it). */
const newPage = async (): Promise<Page> => { const p = await browser.newPage(); await p.addInitScript(() => { try { sessionStorage.setItem('tb-academy-intro', '1'); } catch { /* */ } }); return p; };

test('take the exam, pass, issue a certificate and verify it', async () => {
  const page = await newPage();
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(base + EXAM);
  assert.match(await page.locator('h1').textContent() ?? '', /final exam/i);
  await page.getByRole('button', { name: 'Start the exam' }).click();
  await page.locator('#q40').waitFor();
  assert.equal(await page.locator('fieldset.exam-q').count(), 40);
  assert.equal(await page.locator('h3.exam-part').count(), 3);
  assert.match(await page.locator('[data-exam-clock]').textContent() ?? '', /^(59|60):\d\d$/);
  assert.deepEqual(await page.evaluate(audit), [], 'the running exam passes the accessibility rules');
  await page.emulateMedia({ colorScheme: 'dark' }); await page.waitForTimeout(400); // let colour transitions finish before measuring contrast
  assert.deepEqual(await page.evaluate(audit), [], 'and in the dark theme');
  await page.emulateMedia({ colorScheme: 'light' });
  const right = await rightAnswers(page);
  for (let i = 0; i < 20; i++) await pick(page, i + 1, right[i]!);
  assert.equal(await page.locator('[data-exam-answered]').textContent(), '20 of 40 answered');

  // A reload keeps the attempt, the answers and the clock.
  await page.reload();
  await page.locator('#q40').waitFor();
  assert.equal(await page.locator('[data-exam-answered]').textContent(), '20 of 40 answered');
  assert.ok(await page.locator('#q1 input[type=radio]').nth(right[0]!).isChecked());

  // Submitting with blanks asks for confirmation first, without a dialog.
  await page.getByRole('button', { name: 'Submit my answers' }).click();
  assert.match(await page.locator('[data-exam-warning]').textContent() ?? '', /20 questions are unanswered/);
  for (let i = 20; i < 40; i++) await pick(page, i + 1, right[i]!);
  await page.getByRole('button', { name: 'Submit my answers' }).click();
  await page.locator('[data-exam-result] h2').waitFor();
  assert.equal(await page.locator('[data-exam-result] h2').textContent(), 'You passed the final exam');
  assert.match(await page.locator('.exam-score').textContent() ?? '', /40 of 40 correct \(100%\)/);

  assert.deepEqual(await page.evaluate(audit), [], 'the result passes the accessibility rules');
  await page.getByLabel('Your name, as it should appear on the certificate').fill('Ελένη Ana-María');
  await page.getByRole('button', { name: 'Issue my certificate' }).click();
  const link = page.getByRole('link', { name: 'View and print your certificate' });
  await link.waitFor();
  await link.click();
  await page.locator('[data-cert]:not([hidden])').waitFor();
  assert.equal(await page.locator('[data-cert-name]').textContent(), 'Ελένη Ana-María');
  assert.match(await page.locator('[data-cert-status]').textContent() ?? '', /^Valid certificate/);
  assert.match(await page.locator('[data-cert-note]').textContent() ?? '', /not an accredited academic qualification/);
  assert.deepEqual(await page.evaluate(audit), [], 'the certificate passes the accessibility rules');
  await page.emulateMedia({ colorScheme: 'dark' }); await page.waitForTimeout(400); // let colour transitions finish before measuring contrast
  assert.deepEqual(await page.evaluate(audit), [], 'and in the dark theme');
  const id = await page.locator('[data-cert-id]').textContent();
  assert.match(id ?? '', /^TA-/);

  // Coming back to the exam page shows the result and the certificate, not a new attempt.
  await page.goto(base + EXAM);
  await page.locator('[data-exam-result]:not([hidden])').waitFor();
  assert.ok(await page.getByRole('link', { name: 'View and print your certificate' }).isVisible());
  assert.deepEqual(errors, []);
  await page.close();
});

test('a failed attempt shows the score by part and offers a new attempt', async () => {
  const page = await newPage();
  await page.goto(base + EXAM);
  await page.getByRole('button', { name: 'Start the exam' }).click();
  await page.locator('#q40').waitFor();
  const right = await rightAnswers(page);
  for (let i = 0; i < 40; i++) {
    const count = await page.locator(`#q${i + 1} input[type=radio]`).count();
    await pick(page, i + 1, i < 30 ? (right[i]! + 1) % count : right[i]!);
  }
  await page.getByRole('button', { name: 'Submit my answers' }).click();
  await page.locator('[data-exam-result] h2').waitFor();
  assert.equal(await page.locator('[data-exam-result] h2').textContent(), 'Not passed this time');
  assert.equal(await page.locator('.exam-parts tbody tr').count(), 3);
  assert.equal(await page.getByLabel('Your name, as it should appear on the certificate').count(), 0);
  await page.getByRole('button', { name: 'Start a new attempt' }).click();
  await page.locator('#q40').waitFor();
  assert.equal(await page.locator('[data-exam-answered]').textContent(), '0 of 40 answered');
  await page.close();
});

test('the certificate page explains unknown and malformed IDs', async () => {
  const page = await newPage();
  await page.goto(base + '/certificate/?id=TA-0000-0000-0000');
  await page.locator('[data-cert-status]').filter({ hasText: 'No certificate' }).waitFor();
  assert.ok(await page.locator('[data-cert]').isHidden());
  await page.goto(base + '/certificate/?id=<script>');
  assert.match(await page.locator('[data-cert-status]').textContent() ?? '', /not a valid certificate ID/);
  await page.close();
});
