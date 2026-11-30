/** Learner progress, kept only in this browser (localStorage). Export and import let learners move it. */
export type Progress = {
  v: 1; lessons: Record<string, number>; exercises: Record<string, { at: number; solution?: boolean }>;
  quiz: Record<string, { at: number; first: boolean }>; xp: number; days: string[];
};
const empty = (): Progress => ({ v: 1, lessons: {}, exercises: {}, quiz: {}, xp: 0, days: [] });
const key = (course: string) => `tb-academy:${course}`;
export const today = (d = new Date()): string => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export function load(course: string): Progress {
  try { const p = JSON.parse(localStorage.getItem(key(course)) ?? 'null') as Progress | null; return p && p.v === 1 ? { ...empty(), ...p } : empty(); } catch { return empty(); }
}
export function save(course: string, p: Progress): void { try { localStorage.setItem(key(course), JSON.stringify(p)); } catch { /* storage full or blocked: progress lasts for this visit */ } }
export function validate(x: unknown): Progress | null {
  if (!x || typeof x !== 'object') return null;
  const p = x as Progress;
  if (p.v !== 1 || typeof p.xp !== 'number' || typeof p.lessons !== 'object' || !Array.isArray(p.days)) return null;
  return { ...empty(), ...p };
}
/** Consecutive days with activity, ending today or yesterday. */
export function streak(days: string[], now = new Date()): number {
  const set = new Set(days); let n = 0; const d = new Date(now);
  if (!set.has(today(d))) d.setDate(d.getDate() - 1);
  while (set.has(today(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
export function touch(p: Progress): void { const t = today(); if (!p.days.includes(t)) p.days = [...p.days.slice(-400), t]; }
