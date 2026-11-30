/** The Academy exam and certificate API, through the real server over HTTP. */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { AddressInfo } from 'node:net';
import { createApp } from '../../server/server.ts';
import { loadExamBank } from '../../src/academy/exam.ts';

const bank = loadExamBank(new URL('../../courses/python-ai/', import.meta.url).pathname)!;
const banks = new Map([['python-ai', bank]]);
const root = new URL('../../dist/', import.meta.url).pathname;
const dataDir = mkdtempSync(join(tmpdir(), 'tb-academy-'));
const server = createApp({ root, dataDir, log: false, academyBanks: banks, examStartsPerDay: 50 });
const strict = createApp({ root, dataDir: mkdtempSync(join(tmpdir(), 'tb-academy-rl-')), log: false, academyBanks: banks, examStartsPerDay: 2 });
let base = ''; let strictBase = '';
before(async () => {
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r)); base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  await new Promise<void>((r) => strict.listen(0, '127.0.0.1', r)); strictBase = `http://127.0.0.1:${(strict.address() as AddressInfo).port}`;
});
after(async () => { await new Promise<void>((r) => server.close(() => r())); await new Promise<void>((r) => strict.close(() => r())); });

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
const post = async (path: string, body: unknown, at = base): Promise<{ status: number; data: Json }> => {
  const r = await fetch(at + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  return { status: r.status, data: (await r.json()) as Json };
};
const attemptFile = (id: string) => join(dataDir, 'academy', 'attempts', `${id}.json`);
/** The test can read the stored attempt, so it knows which shown option is correct. */
const rightAnswers = (id: string): number[] => {
  const a = JSON.parse(readFileSync(attemptFile(id), 'utf8')) as { questions: { id: string; order: number[] }[] };
  return a.questions.map((q) => q.order.indexOf(bank.questions.get(q.id)!.answer));
};

test('starting an attempt returns 40 questions and an end time, but no answers', async () => {
  const t0 = Date.now();
  const r = await post('/api/academy/exam/start', { course: 'python-ai' });
  assert.equal(r.status, 201);
  assert.equal(r.data.questions.length, 40); assert.equal(r.data.total, 40); assert.equal(r.data.minutes, 60);
  assert.deepEqual([1, 2, 3].map((p) => r.data.questions.filter((q: Json) => q.part === p).length), [13, 13, 14]);
  const left = Date.parse(r.data.expiresAt) - t0; assert.ok(left > 59 * 60_000 && left <= 60 * 60_000 + 1000);
  assert.doesNotMatch(JSON.stringify(r.data), /"answer"|"order"|"module"/);
  assert.match(r.data.attempt, /^[A-Za-z0-9_-]{24}$/);
  const mode = statSync(attemptFile(r.data.attempt)).mode & 0o777; assert.equal(mode, 0o600, 'attempt files are private');
  const again = await post('/api/academy/exam/resume', { attempt: r.data.attempt });
  assert.equal(again.status, 200); assert.deepEqual(again.data.questions, r.data.questions, 'resume shows the same questions');
});

test('a pass gives a one-time claim; the certificate is issued once and can be verified', async () => {
  const s = await post('/api/academy/exam/start', { course: 'python-ai' });
  const answers = rightAnswers(s.data.attempt);
  const sub = await post('/api/academy/exam/submit', { attempt: s.data.attempt, answers });
  assert.equal(sub.status, 200);
  assert.equal(sub.data.result.correct, 40); assert.equal(sub.data.result.passed, true);
  assert.match(sub.data.claim, /^[A-Za-z0-9_-]{24}\.[A-Za-z0-9_-]{32}$/);
  assert.ok(!readFileSync(attemptFile(s.data.attempt), 'utf8').includes(sub.data.claim.split('.')[1]), 'only a hash of the claim is stored');
  const twice = await post('/api/academy/exam/submit', { attempt: s.data.attempt, answers });
  assert.equal(twice.status, 409, 'an attempt is marked once');

  assert.equal((await post('/api/academy/certificate', { claim: sub.data.claim, name: '<b>x</b>' })).status, 422);
  assert.equal((await post('/api/academy/certificate', { claim: `${s.data.attempt}.${'A'.repeat(32)}`, name: 'Ana Pérez' })).status, 404, 'a forged claim is refused');
  const c = await post('/api/academy/certificate', { claim: sub.data.claim, name: '  Ana   Pérez ' });
  assert.equal(c.status, 201);
  assert.match(c.data.id, /^TA-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}$/);
  assert.equal(c.data.url, `/certificate/?id=${c.data.id}`);
  const dup = await post('/api/academy/certificate', { claim: sub.data.claim, name: 'Someone Else' });
  assert.equal(dup.status, 409); assert.equal(dup.data.id, c.data.id, 'the same pass never makes a second certificate');

  const v = await fetch(`${base}/api/academy/certificate/${c.data.id.toLowerCase()}`);
  assert.equal(v.status, 200);
  const cert = (await v.json()) as Json;
  assert.equal(cert.name, 'Ana Pérez'); assert.equal(cert.percent, 100); assert.equal(cert.courseTitle, bank.courseTitle);
  assert.ok(!('attempt' in cert) && !('correct' in cert));
  assert.equal((await fetch(`${base}/api/academy/certificate/TA-0000-0000-0000`)).status, 404);
  assert.equal((await fetch(`${base}/api/academy/certificate/..%2F..%2Fetc`)).status, 404);
  assert.equal((await fetch(`${base}/api/academy/certificate/${c.data.id}`, { method: 'POST' })).status, 405);
});

test('a fail gives no claim; invalid answers and unknown attempts are refused', async () => {
  const s = await post('/api/academy/exam/start', { course: 'python-ai' });
  const right = rightAnswers(s.data.attempt);
  assert.equal((await post('/api/academy/exam/submit', { attempt: s.data.attempt, answers: right.slice(1) })).status, 422);
  assert.equal((await post('/api/academy/exam/submit', { attempt: s.data.attempt, answers: right.map(() => 9) })).status, 422);
  const failing = right.map((a, i) => (i < 20 ? (a + 1) % s.data.questions[i].options.length : a));
  const sub = await post('/api/academy/exam/submit', { attempt: s.data.attempt, answers: failing });
  assert.equal(sub.status, 200); assert.equal(sub.data.result.correct, 20); assert.equal(sub.data.result.passed, false);
  assert.equal(sub.data.claim, undefined);
  assert.equal((await post('/api/academy/exam/submit', { attempt: 'x'.repeat(24), answers: [] })).status, 404);
  assert.equal((await post('/api/academy/exam/start', { course: 'nope' })).status, 404);
  assert.equal((await fetch(`${base}/api/academy/exam/start`, { method: 'POST', body: 'not json' })).status, 400);
});

test('answers after the time limit are not accepted', async () => {
  const s = await post('/api/academy/exam/start', { course: 'python-ai' });
  const f = attemptFile(s.data.attempt); const a = JSON.parse(readFileSync(f, 'utf8'));
  a.expiresAt = Date.now() - 3 * 60_000; writeFileSync(f, JSON.stringify(a));
  const sub = await post('/api/academy/exam/submit', { attempt: s.data.attempt, answers: rightAnswers(s.data.attempt) });
  assert.equal(sub.status, 410);
  assert.equal((await post('/api/academy/exam/resume', { attempt: s.data.attempt })).status, 410);
});

test('starts are limited per network address', async () => {
  assert.equal((await post('/api/academy/exam/start', { course: 'python-ai' }, strictBase)).status, 201);
  assert.equal((await post('/api/academy/exam/start', { course: 'python-ai' }, strictBase)).status, 201);
  const third = await post('/api/academy/exam/start', { course: 'python-ai' }, strictBase);
  assert.equal(third.status, 429); assert.equal(third.data.error, 'too_many_attempts'); assert.ok(third.data.retryAfter > 0);
});

test('the question bank never reaches the built site', () => {
  const files: string[] = [];
  const walk = (d: string) => { for (const e of readdirSync(d, { withFileTypes: true })) { const p = join(d, e.name); if (e.isDirectory()) walk(p); else files.push(p); } };
  walk(root);
  assert.ok(!files.some((f) => f.endsWith('exam.yaml')));
  const samples = [...bank.questions.values()].slice(0, 40).map((q) => q.html.replace(/<[^>]+>/g, '').trim().slice(0, 60)).filter((s) => s.length > 30);
  const pages = files.filter((f) => /\.(html|json|js|txt|xml)$/.test(f) && !f.includes(`${'/'}pyodide${'/'}`));
  for (const f of pages) { const body = readFileSync(f, 'utf8'); for (const s of samples) assert.ok(!body.includes(s), `${f} contains exam text: ${s}`); }
  assert.ok(existsSync(join(root, 'python-ai/exam/index.html')));
});
