/**
 * Tobbyo Academy API: final exams graded on the server, and certificates anyone can verify.
 *
 *   POST /api/academy/exam/start     { course }            → a new attempt: its questions (never the answers) and end time
 *   POST /api/academy/exam/resume    { attempt }           → the same attempt again, after a reload
 *   POST /api/academy/exam/submit    { attempt, answers }  → the result; a one-time claim code when the learner passed
 *   POST /api/academy/certificate    { claim, name }       → issues the certificate and returns its id
 *   GET  /api/academy/certificate/ID                       → the public facts of a certificate, for verification
 *
 * Attempts are stored under DATA_DIR/academy/attempts with a random id and no personal data; those without a
 * certificate are deleted after 30 days. Certificates (name, course, date, score) are stored under
 * DATA_DIR/academy/certificates and kept so they can be verified. Rate limits use a hash of the network address,
 * held in memory only.
 */
import type { IncomingMessage, ServerResponse } from 'node:http';
import { mkdirSync, readFileSync, writeFileSync, existsSync, readdirSync, unlinkSync, renameSync } from 'node:fs';
import { join } from 'node:path';
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { RateLimiter } from './rate-limit.ts';
import { cleanName, drawExam, gradeExam, publicQuestions, type Drawn, type ExamBank, type ExamResult } from '../src/academy/exam.ts';

export type AcademyOptions = {
  dataDir: string; banks: Map<string, ExamBank>;
  /** Exam starts allowed per network address in 24 hours. */
  startsPerDay?: number; now?: () => number;
  /** Where certificates are verified (the certificate page of this site). */
  certificateBase?: string;
};
type Attempt = {
  id: string; course: string; startedAt: number; expiresAt: number; questions: Drawn[];
  submittedAt?: number; result?: ExamResult; claimHash?: string; claimExpiresAt?: number; certificate?: string;
};
export type Certificate = { id: string; course: string; courseTitle: string; name: string; correct: number; total: number; percent: number; passPercent: number; minutes: number; issuedAt: string };

const GRACE_MS = 2 * 60_000;           // network delay allowed after the time limit
const CLAIM_MS = 7 * 24 * 3600_000;    // how long a pass can be turned into a certificate
const KEEP_ATTEMPTS_MS = 30 * 24 * 3600_000;
const ATTEMPT_ID = /^[A-Za-z0-9_-]{24}$/;
const CLAIM = /^([A-Za-z0-9_-]{24})\.([A-Za-z0-9_-]{32})$/;
const CROCKFORD = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
export const CERTIFICATE_ID = /^TA-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}$/;

export function certificatePath(id: string, base = '/certificate/'): string { return `${base}?id=${id}`; }

export function createAcademyApi(o: AcademyOptions) {
  const now = o.now ?? Date.now;
  const attemptsDir = join(o.dataDir, 'academy', 'attempts');
  const certsDir = join(o.dataDir, 'academy', 'certificates');
  const starts = new RateLimiter(o.startsPerDay ?? 3, 24 * 3600_000);
  const claims = new RateLimiter(10, 3600_000);
  const lookups = new RateLimiter(120, 600_000);
  const sha = (s: string) => createHash('sha256').update(s).digest('hex');

  const ensureDirs = () => { mkdirSync(attemptsDir, { recursive: true, mode: 0o700 }); mkdirSync(certsDir, { recursive: true, mode: 0o700 }); };
  const writeJson = (file: string, data: unknown) => { const tmp = `${file}.tmp`; writeFileSync(tmp, JSON.stringify(data), { mode: 0o600 }); renameSync(tmp, file); };
  const loadAttempt = (id: unknown): Attempt | null => {
    if (typeof id !== 'string' || !ATTEMPT_ID.test(id)) return null;
    const f = join(attemptsDir, `${id}.json`);
    return existsSync(f) ? (JSON.parse(readFileSync(f, 'utf8')) as Attempt) : null;
  };
  const saveAttempt = (a: Attempt) => { ensureDirs(); writeJson(join(attemptsDir, `${a.id}.json`), a); };
  const newCertificateId = (): string => {
    for (;;) {
      const bytes = randomBytes(12);
      const chars = [...bytes].map((b) => CROCKFORD[b & 31]).join('');
      const id = `TA-${chars.slice(0, 4)}-${chars.slice(4, 8)}-${chars.slice(8, 12)}`;
      if (!existsSync(join(certsDir, `${id}.json`))) return id;
    }
  };
  const attemptPayload = (a: Attempt, bank: ExamBank) => ({
    attempt: a.id, course: a.course, startedAt: new Date(a.startedAt).toISOString(), expiresAt: new Date(a.expiresAt).toISOString(),
    minutes: bank.minutes, passPercent: bank.passPercent, total: a.questions.length,
    parts: bank.parts.map((p) => ({ number: p.number, title: p.title })), questions: publicQuestions(bank, a.questions),
  });

  /** Delete attempts older than 30 days that did not lead to a certificate. */
  function cleanup(): number {
    if (!existsSync(attemptsDir)) return 0;
    let removed = 0;
    for (const f of readdirSync(attemptsDir).filter((x) => x.endsWith('.json'))) {
      try {
        const a = JSON.parse(readFileSync(join(attemptsDir, f), 'utf8')) as Attempt;
        if (!a.certificate && now() - a.startedAt > KEEP_ATTEMPTS_MS) { unlinkSync(join(attemptsDir, f)); removed += 1; }
      } catch { /* a damaged file is left for a person to look at */ }
    }
    return removed;
  }

  async function readJson(req: IncomingMessage): Promise<Record<string, unknown> | null> {
    if (!String(req.headers['content-type'] ?? '').startsWith('application/json')) return null;
    const chunks: Buffer[] = []; let size = 0;
    for await (const c of req) { size += (c as Buffer).length; if (size > 16 * 1024) return null; chunks.push(c as Buffer); }
    try { const v = JSON.parse(Buffer.concat(chunks).toString('utf8')) as unknown; return v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : null; } catch { return null; }
  }
  function send(res: ServerResponse, status: number, data: unknown, extra: Record<string, string> = {}): number {
    res.statusCode = status; res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.setHeader('Cache-Control', 'no-store');
    for (const [k, v] of Object.entries(extra)) res.setHeader(k, v);
    res.end(JSON.stringify(data));
    return status;
  }
  const limited = (res: ServerResponse, retryAfter: number, error = 'rate_limited') => send(res, 429, { ok: false, error, retryAfter }, { 'Retry-After': String(retryAfter) });

  /** Handle /api/academy/*; returns the HTTP status sent. */
  async function handle(req: IncomingMessage, res: ServerResponse, path: string, ipKey: string): Promise<number> {
    const route = path.replace(/^\/api\/academy/, '');
    const certMatch = /^\/certificate\/([^/]+)$/.exec(route);
    if (certMatch) {
      if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, { ok: false, error: 'method_not_allowed' }, { Allow: 'GET' });
      const rl = lookups.hit(`cert:${ipKey}`); if (!rl.ok) return limited(res, rl.retryAfter);
      const id = certMatch[1]!.toUpperCase();
      const f = join(certsDir, `${id}.json`);
      if (!CERTIFICATE_ID.test(id) || !existsSync(f)) return send(res, 404, { ok: false, error: 'not_found' });
      const c = JSON.parse(readFileSync(f, 'utf8')) as Certificate;
      return send(res, 200, { ok: true, id: c.id, name: c.name, course: c.course, courseTitle: c.courseTitle, issuedAt: c.issuedAt, percent: c.percent, total: c.total, passPercent: c.passPercent, minutes: c.minutes });
    }
    const routes = ['/exam/start', '/exam/resume', '/exam/submit', '/certificate'];
    if (!routes.includes(route)) return send(res, 404, { ok: false, error: 'not_found' });
    if (req.method !== 'POST') return send(res, 405, { ok: false, error: 'method_not_allowed' }, { Allow: 'POST' });
    const body = await readJson(req);
    if (!body) return send(res, 400, { ok: false, error: 'bad_request' });

    if (route === '/exam/start') {
      const bank = typeof body.course === 'string' ? o.banks.get(body.course) : undefined;
      if (!bank) return send(res, 404, { ok: false, error: 'unknown_course' });
      const rl = starts.hit(`start:${ipKey}`); if (!rl.ok) return limited(res, rl.retryAfter, 'too_many_attempts');
      const t = now();
      const a: Attempt = { id: randomBytes(18).toString('base64url'), course: bank.course, startedAt: t, expiresAt: t + bank.minutes * 60_000, questions: drawExam(bank) };
      saveAttempt(a);
      return send(res, 201, { ok: true, ...attemptPayload(a, bank) });
    }

    if (route === '/exam/resume' || route === '/exam/submit') {
      const a = loadAttempt(body.attempt);
      const bank = a ? o.banks.get(a.course) : undefined;
      if (!a || !bank) return send(res, 404, { ok: false, error: 'unknown_attempt' });
      if (a.result) return send(res, 409, { ok: false, error: 'already_submitted', result: a.result });
      if (now() > a.expiresAt + GRACE_MS) return send(res, 410, { ok: false, error: 'time_is_up' });
      if (route === '/exam/resume') return send(res, 200, { ok: true, ...attemptPayload(a, bank) });
      const answers = body.answers;
      const valid = Array.isArray(answers) && answers.length === a.questions.length
        && answers.every((x, i) => x === null || (Number.isInteger(x) && (x as number) >= 0 && (x as number) < a.questions[i]!.order.length));
      if (!valid) return send(res, 422, { ok: false, error: 'invalid_answers' });
      const result = gradeExam(bank, a.questions, answers as (number | null)[]);
      a.submittedAt = now(); a.result = result;
      let claim: string | undefined;
      if (result.passed) { const secret = randomBytes(24).toString('base64url'); claim = `${a.id}.${secret}`; a.claimHash = sha(secret); a.claimExpiresAt = a.submittedAt + CLAIM_MS; }
      saveAttempt(a);
      return send(res, 200, { ok: true, result, ...(claim ? { claim, claimExpiresAt: new Date(a.claimExpiresAt!).toISOString() } : {}) });
    }

    // route === '/certificate': turn a pass into a certificate
    const rl = claims.hit(`claim:${ipKey}`); if (!rl.ok) return limited(res, rl.retryAfter);
    const m = typeof body.claim === 'string' ? CLAIM.exec(body.claim) : null;
    const a = m ? loadAttempt(m[1]) : null;
    const bank = a ? o.banks.get(a.course) : undefined;
    const ok = !!(m && a && bank && a.result?.passed && a.claimHash && timingSafeEqual(Buffer.from(a.claimHash), Buffer.from(sha(m[2]!))));
    if (!ok) return send(res, 404, { ok: false, error: 'invalid_claim' });
    if (a!.certificate) return send(res, 409, { ok: false, error: 'already_issued', id: a!.certificate, url: certificatePath(a!.certificate, o.certificateBase) });
    if (now() > a!.claimExpiresAt!) return send(res, 410, { ok: false, error: 'claim_expired' });
    const name = cleanName(body.name);
    if (!name) return send(res, 422, { ok: false, error: 'invalid_name' });
    ensureDirs();
    const cert: Certificate = { id: newCertificateId(), course: a!.course, courseTitle: bank!.courseTitle, name, correct: a!.result!.correct, total: a!.result!.total,
      percent: a!.result!.percent, passPercent: bank!.passPercent, minutes: bank!.minutes, issuedAt: new Date(now()).toISOString() };
    writeJson(join(certsDir, `${cert.id}.json`), cert);
    a!.certificate = cert.id; saveAttempt(a!);
    return send(res, 201, { ok: true, id: cert.id, url: certificatePath(cert.id, o.certificateBase) });
  }

  return { handle, cleanup };
}
