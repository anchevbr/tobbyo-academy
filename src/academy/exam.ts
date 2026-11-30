/**
 * Tobbyo Academy final exams: the question bank, drawing an attempt, and grading it.
 *
 * The bank (courses/<course>/exam.yaml) is read by the server only. The build never copies it
 * into the website; learners receive the questions and options of their own attempt, never the answers.
 * tools/verify.py runs every code question to confirm its answer.
 */
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { randomInt } from 'node:crypto';
import { parse as parseYaml } from 'yaml';
import { z } from 'zod';
import { Marked } from 'marked';
import hljs from 'highlight.js';

const questionSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/), module: z.string(), q: z.string().min(5), code: z.string().optional(),
  options: z.array(z.string().min(1)).min(2).max(5), answer: z.number().int().min(0),
  check: z.enum(['output', 'raises']).optional(), raises: z.string().optional(), expect: z.string().optional(),
}).refine((q) => q.answer < q.options.length, 'answer index out of range').refine((q) => new Set(q.options).size === q.options.length, 'options must differ');
const bankSchema = z.object({
  course: z.string(), minutes: z.number().int().min(10).max(240), pass_percent: z.number().int().min(1).max(100),
  draw: z.array(z.number().int().min(1)).min(1), questions: z.array(questionSchema).min(1),
});
const courseSchema = z.object({ title: z.string(), certificate: z.object({ open: z.boolean().default(false) }).passthrough().optional(), parts: z.array(z.object({ title: z.string(), modules: z.array(z.object({ id: z.string() })) })) });

export type ExamQuestion = { id: string; module: string; part: number; answer: number; html: string; options: string[] };
export type ExamPart = { number: number; title: string; draw: number; modules: string[] };
export type ExamBank = { course: string; courseTitle: string; minutes: number; passPercent: number; total: number; parts: ExamPart[]; questions: Map<string, ExamQuestion> };
/** One drawn question: its id and the order its options are shown in (order[shown] = original index). */
export type Drawn = { id: string; order: number[] };
export type PublicQuestion = { n: number; part: number; html: string; options: string[] };
export type ExamResult = { correct: number; total: number; percent: number; passed: boolean; passPercent: number; parts: { number: number; title: string; correct: number; total: number }[] };

const md = new Marked({ gfm: true });

/** Load and validate a course's exam bank. Returns null when the course has no exam. Throws on an invalid bank. */
export function loadExamBank(courseDir: string): ExamBank | null {
  const file = join(courseDir, 'exam.yaml');
  if (!existsSync(file)) return null;
  const course = courseSchema.parse(parseYaml(readFileSync(join(courseDir, 'course.yaml'), 'utf8')));
  const parsed = bankSchema.safeParse(parseYaml(readFileSync(file, 'utf8')));
  if (!parsed.success) throw new Error(`exam.yaml: ${parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ')}`);
  const bank = parsed.data;
  if (bank.draw.length !== course.parts.length) throw new Error(`exam.yaml: draw needs one number per part (${course.parts.length})`);
  const partOf = new Map(course.parts.flatMap((p, i) => p.modules.map((m) => [m.id, i + 1] as const)));
  const questions = new Map<string, ExamQuestion>();
  for (const q of bank.questions) {
    if (questions.has(q.id)) throw new Error(`exam.yaml: duplicate id ${q.id}`);
    const part = partOf.get(q.module);
    if (!part) throw new Error(`exam.yaml: ${q.id} has unknown module ${q.module}`);
    const code = q.code ? `<pre class="exam-code" tabindex="0"><code class="hljs">${hljs.highlight(q.code.replace(/\n$/, ''), { language: 'python' }).value}</code></pre>` : '';
    questions.set(q.id, { id: q.id, module: q.module, part, answer: q.answer, html: (md.parse(q.q) as string) + code, options: q.options.map((o) => md.parseInline(o) as string) });
  }
  const parts = course.parts.map((p, i) => ({ number: i + 1, title: p.title, draw: bank.draw[i]!, modules: p.modules.map((m) => m.id) }));
  for (const p of parts) {
    const available = [...questions.values()].filter((q) => q.part === p.number).length;
    if (available < p.draw) throw new Error(`exam.yaml: part ${p.number} has ${available} questions but draws ${p.draw}`);
  }
  return { course: bank.course, courseTitle: course.title, minutes: bank.minutes, passPercent: bank.pass_percent, total: bank.draw.reduce((a, b) => a + b, 0), parts, questions };
}

function shuffle<T>(items: T[], rand: (n: number) => number): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); [a[i], a[j]] = [a[j]!, a[i]!]; }
  return a;
}

/** Draw an attempt: for each part, questions spread evenly across its modules, shown in course order with shuffled options. */
export function drawExam(bank: ExamBank, rand: (n: number) => number = (n) => randomInt(n)): Drawn[] {
  const out: Drawn[] = [];
  for (const p of bank.parts) {
    const pools = shuffle(p.modules, rand).map((m) => shuffle([...bank.questions.values()].filter((q) => q.module === m), rand)).filter((pool) => pool.length);
    const picked: ExamQuestion[] = [];
    while (picked.length < p.draw && pools.some((pool) => pool.length)) for (const pool of pools) { if (picked.length < p.draw && pool.length) picked.push(pool.shift()!); }
    picked.sort((a, b) => p.modules.indexOf(a.module) - p.modules.indexOf(b.module));
    for (const q of picked) out.push({ id: q.id, order: shuffle([...q.options.keys()], rand) });
  }
  return out;
}

/** What the learner sees for an attempt: no ids, no answers. */
export function publicQuestions(bank: ExamBank, drawn: Drawn[]): PublicQuestion[] {
  return drawn.map((d, i) => { const q = bank.questions.get(d.id)!; return { n: i + 1, part: q.part, html: q.html, options: d.order.map((k) => q.options[k]!) }; });
}

/** Grade answers given as the index of the option as shown (null = unanswered). */
export function gradeExam(bank: ExamBank, drawn: Drawn[], answers: (number | null)[]): ExamResult {
  const parts = bank.parts.map((p) => ({ number: p.number, title: p.title, correct: 0, total: 0 }));
  let correct = 0;
  drawn.forEach((d, i) => {
    const q = bank.questions.get(d.id);
    if (!q) return;
    const part = parts[q.part - 1]!; part.total += 1;
    const shown = answers[i];
    if (typeof shown === 'number' && d.order[shown] === q.answer) { correct += 1; part.correct += 1; }
  });
  const total = drawn.length;
  return { correct, total, percent: Math.round((correct / total) * 100), passed: correct * 100 >= bank.passPercent * total, passPercent: bank.passPercent, parts };
}

/** A name as it will appear on a certificate, or null if it is not acceptable. */
export function cleanName(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const s = raw.normalize('NFC').replace(/\s+/gu, ' ').trim();
  if (s.length < 2 || s.length > 80) return null;
  return /^[\p{L}\p{M}][\p{L}\p{M} '’.-]*$/u.test(s) ? s : null;
}

/** The exam banks of every course whose final exam is open (certificate.open in course.yaml), keyed by course id. */
export function loadExamBanks(root: string): Map<string, ExamBank> {
  const banks = new Map<string, ExamBank>();
  if (!existsSync(root)) return banks;
  for (const d of readdirSync(root, { withFileTypes: true })) {
    if (!d.isDirectory() || !existsSync(join(root, d.name, 'course.yaml'))) continue;
    const course = courseSchema.parse(parseYaml(readFileSync(join(root, d.name, 'course.yaml'), 'utf8')));
    if (!course.certificate?.open) continue;
    const bank = loadExamBank(join(root, d.name));
    if (bank) banks.set(d.name, bank);
  }
  return banks;
}
