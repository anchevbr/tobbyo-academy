/**
 * Tobbyo Academy content: one folder per course under courses/, each with its syllabus (course.yaml, in the source
 * language, English), its lessons in one folder per language (en/<module>/<lesson>.md; a translation adds el/… with the
 * same file names) and, optionally, its final exam bank (exam.yaml). Lessons listed in the syllabus without a published
 * file are shown as "coming soon", never linked.
 */
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { parse as parseYaml } from 'yaml';
import { z } from 'zod';
import { BUILD_MODE } from '../../config/academy.ts';
import { renderLesson, type Exercise } from './render.ts';
import { loadExamBank } from './exam.ts';

export const COURSES_DIR = new URL('../../courses/', import.meta.url).pathname;
const status = z.enum(['draft', 'in-review', 'published', 'planned']);

const syllabusLesson = z.object({ id: z.string().regex(/^[a-z0-9-]+$/), title: z.string(), minutes: z.number().int().min(5).max(120) });
const syllabusModule = z.object({ id: z.string().regex(/^m\d{2}$/), title: z.string(), summary: z.string(), lessons: z.array(syllabusLesson).min(1) });
const syllabusPart = z.object({ id: z.string(), title: z.string(), summary: z.string(), modules: z.array(syllabusModule).min(1) });
const courseSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/), status, title: z.string(), short: z.string(), description: z.string().max(220), summary: z.string(),
  level: z.string(), audience: z.array(z.string()), outcomes: z.array(z.string()), parts: z.array(syllabusPart).min(1),
  /** What a learner needs before starting, and a few paragraphs about the course, for the course page. */
  requirements: z.array(z.string()).default([]), about: z.array(z.string()).default([]),
  certificate: z.object({ title: z.string(), note: z.string(), open: z.boolean().default(false) }),
  /** The course thumbnail, drawn from brand elements (src/templates/course-thumbnail.ts). */
  thumbnail: z.object({ number: z.number().int().min(1).max(99), tagline: z.string().min(3).max(44), motif: z.enum(['network', 'modules']).default('modules') }),
});
const lessonFront = z.object({
  title: z.string(), status, description: z.string().min(10).max(220), objectives: z.array(z.string()).min(1),
  packages: z.array(z.string()).default([]), updated: z.union([z.string(), z.date()]).transform((v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v)).optional(),
});

export type Lesson = {
  id: string; moduleId: string; partId: string; title: string; minutes: number; status: 'draft' | 'in-review' | 'published' | 'planned';
  description: string; objectives: string[]; packages: string[]; html: string; headings: string[]; exercises: Exercise[]; quizCount: number;
  available: boolean; index: number; updated?: string | undefined;
};
export type Module = { id: string; partId: string; title: string; summary: string; number: number; lessons: Lesson[]; minutes: number };
export type Part = { id: string; title: string; summary: string; number: number; modules: Module[]; minutes: number };
/** The final exam's rules (the questions themselves stay on the server). Null when the course has no exam bank. */
export type ExamInfo = { minutes: number; passPercent: number; total: number; draw: number[]; bankSize: number };
export type Course = z.infer<typeof courseSchema> & { partsResolved: Part[]; lessons: Lesson[]; minutes: number; availableMinutes: number; exam: ExamInfo | null };

const visible = (s: Lesson['status']) => (BUILD_MODE === 'preview' ? s !== 'planned' : s === 'published');

export function loadCourse(id: string, root = COURSES_DIR, locale = SOURCE_LOCALE): Course {
  const dir = join(root, id);
  const lessonsDir = join(dir, locale);
  const course = courseSchema.parse(parseYaml(readFileSync(join(dir, 'course.yaml'), 'utf8')));
  const lessons: Lesson[] = [];
  const seen = new Set<string>();
  let moduleNumber = 0;
  const partsResolved: Part[] = course.parts.map((p, pi) => {
    const modules: Module[] = p.modules.map((m) => {
      moduleNumber += 1;
      const ls: Lesson[] = m.lessons.map((l) => {
        const key = `${m.id}/${l.id}`;
        if (seen.has(key)) throw new Error(`${id}: duplicate lesson ${key}`);
        seen.add(key);
        const file = join(lessonsDir, m.id, `${l.id}.md`);
        const base = { id: l.id, moduleId: m.id, partId: p.id, title: l.title, minutes: l.minutes, index: lessons.length };
        if (!existsSync(file)) return { ...base, status: 'planned' as const, description: '', objectives: [], packages: [], html: '', headings: [], exercises: [], quizCount: 0, available: false };
        const src = readFileSync(file, 'utf8');
        const m2 = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(src);
        if (!m2) throw new Error(`${id}/${key}: missing frontmatter`);
        const front = lessonFront.safeParse(parseYaml(m2[1]!));
        if (!front.success) throw new Error(`${id}/${key}: ${front.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ')}`);
        if (front.data.title !== l.title) throw new Error(`${id}/${key}: title "${front.data.title}" differs from the syllabus "${l.title}"`);
        const r = renderLesson(m2[2]!, `${m.id}-${l.id}`);
        return { ...base, ...front.data, html: r.html, headings: r.headings, exercises: r.exercises, quizCount: r.quizCount, available: visible(front.data.status) };
      });
      lessons.push(...ls);
      return { id: m.id, partId: p.id, title: m.title, summary: m.summary, number: moduleNumber, lessons: ls, minutes: ls.reduce((a, l) => a + l.minutes, 0) };
    });
    return { id: p.id, title: p.title, summary: p.summary, number: pi + 1, modules, minutes: modules.reduce((a, m) => a + m.minutes, 0) };
  });
  // Files that are not in the syllabus are almost always a mistake.
  for (const m of course.parts.flatMap((p) => p.modules)) {
    const mdir = join(lessonsDir, m.id);
    if (!existsSync(mdir)) continue;
    for (const f of readdirSync(mdir).filter((x) => x.endsWith('.md'))) if (!seen.has(`${m.id}/${f.slice(0, -3)}`)) throw new Error(`${id}: ${m.id}/${f} is not in course.yaml`);
  }
  const minutes = lessons.reduce((a, l) => a + l.minutes, 0);
  const bank = loadExamBank(dir); // validates the whole bank, so a broken exam fails the build
  const exam = bank ? { minutes: bank.minutes, passPercent: bank.passPercent, total: bank.total, draw: bank.parts.map((p) => p.draw), bankSize: bank.questions.size } : null;
  return { ...course, partsResolved, lessons, minutes, availableMinutes: lessons.filter((l) => l.available).reduce((a, l) => a + l.minutes, 0), exam };
}

export function loadAcademy(root = COURSES_DIR): Course[] {
  if (!existsSync(root)) return [];
  return readdirSync(root, { withFileTypes: true }).filter((d) => d.isDirectory() && existsSync(join(root, d.name, 'course.yaml')))
    .map((d) => loadCourse(d.name, root)).filter((c) => BUILD_MODE === 'preview' || c.status === 'published');
}
/** The language lessons are written in first; translations sit next to it (courses/<course>/<locale>/…). */
export const SOURCE_LOCALE = 'en';
/** Page keys are paths without the trailing slash: '/' (the catalogue), '/<course>', '/<course>/<module>/<lesson>', '/<course>/exam', '/certificate'. */
export const coursePath = (c: { id: string }): string => `/${c.id}`;
export const lessonPath = (c: { id: string }, l: { moduleId: string; id: string }): string => `/${c.id}/${l.moduleId}/${l.id}`;
/** The final exam page exists only when the course has an exam bank and its certificate is open. */
export const examOpen = (c: Course): boolean => !!c.exam && c.certificate.open;
export const examPath = (c: { id: string }): string => `/${c.id}/exam`;
export const hours = (minutes: number): string => (minutes < 90 ? `${minutes} min` : `${Math.round(minutes / 6) / 10} h`);
/** A length as hours and minutes, the way course lengths are usually written: 45 min, 2h 15m, 57h 50m. */
export const duration = (minutes: number): string => (minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)}h${minutes % 60 ? ` ${minutes % 60}m` : ''}`);
