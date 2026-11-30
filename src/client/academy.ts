/** Tobbyo Academy: interactive lessons, exercises, quizzes, XP, streaks and module completion. */
import { Runtime, type GradeResult, type RunResult } from './academy-runtime.ts';
import { mountEditor } from './academy-editor.ts';
import { load, save, streak, touch, validate, type Progress } from './academy-progress.ts';

const root = document.querySelector<HTMLElement>('[data-academy]');
if (root) init(root);

function esc(s: string): string { return s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!); }
function parseJson<T>(el: Element | null): T { return JSON.parse(el?.textContent ?? 'null') as T; }

function init(root: HTMLElement): void {
  const course = root.dataset.course!;
  let p = load(course);
  const persist = () => { save(course, p); renderMeters(); };

  /* ---------- meters, course map, toasts ---------- */
  const total = Number(root.dataset.total ?? 0);
  function renderMeters(): void {
    const done = Object.keys(p.lessons).length;
    const pct = total ? Math.round((Math.min(done, total) / total) * 100) : 0;
    // The lesson player's bar sits outside the page's root, so the meters are looked up in the whole document.
    document.querySelectorAll<HTMLElement>('[data-meter]').forEach((m) => (m.style.width = `${pct}%`));
    document.querySelectorAll<HTMLElement>('[data-ring]').forEach((m) => m.style.setProperty('--p', String(pct)));
    document.querySelectorAll<HTMLElement>('[data-done-count]').forEach((m) => (m.textContent = `${Math.min(done, total)} of ${total}`));
    document.querySelectorAll<HTMLElement>('[data-xp-total]').forEach((m) => (m.textContent = `${p.xp} XP`));
    const s = streak(p.days);
    document.querySelectorAll<HTMLElement>('[data-streak]').forEach((m) => { m.textContent = s ? `${s}-day streak` : ''; m.hidden = !s; });
    root.querySelectorAll<HTMLElement>('[data-lesson-key]').forEach((li) => li.classList.toggle('is-done', !!p.lessons[li.dataset.lessonKey!]));
    // Each module, on the course page and in the player's sidebar: how many of its available lessons are done.
    root.querySelectorAll<HTMLElement>('[data-module-box]').forEach((m) => {
      const ls = [...m.querySelectorAll<HTMLElement>('[data-lesson-key]:not(.is-soon):not(.syl-lesson--soon)')];
      const d = ls.filter((l) => p.lessons[l.dataset.lessonKey!]).length;
      const out = m.querySelector<HTMLElement>('[data-module-progress]');
      if (out) out.textContent = ls.length && d ? `${d}/${ls.length} done` : '';
      m.classList.toggle('is-complete', ls.length > 0 && d === ls.length);
    });
    const line = root.querySelector<HTMLElement>('[data-progress-line]');
    if (line && done) { line.hidden = false; line.textContent = `${done} lessons complete · ${p.xp} XP${s ? ` · ${s}-day streak` : ''}`; }
    const cont = root.querySelector<HTMLAnchorElement>('[data-continue]');
    if (cont && done) {
      const next = [...root.querySelectorAll<HTMLAnchorElement>('.syl-lesson--available a')].find((a2) => !p.lessons[a2.closest<HTMLElement>('[data-lesson-key]')!.dataset.lessonKey!]);
      if (next) { cont.href = next.href; cont.firstChild!.textContent = 'Continue where you left off'; }
    }
  }
  const toast = root.querySelector<HTMLElement>('[data-toast]');
  let toastTimer = 0;
  function say(msg: string, big = false): void {
    if (!toast) return;
    toast.innerHTML = `${big ? '<span class="toast-lock" aria-hidden="true"><span></span></span>' : ''}<span>${esc(msg)}</span>`;
    toast.hidden = false; toast.classList.toggle('is-big', big); toast.classList.remove('is-out');
    clearTimeout(toastTimer); toastTimer = window.setTimeout(() => toast.classList.add('is-out'), big ? 4200 : 2600);
  }
  const award = (xp: number, why: string) => { p.xp += xp; touch(p); persist(); say(`+${xp} XP · ${why}`); };

  /* ---------- progress import/export (course page) ---------- */
  const status = root.querySelector<HTMLElement>('[data-data-status]');
  root.querySelector('[data-export]')?.addEventListener('click', () => {
    const blob = new Blob([JSON.stringify({ course, exported: new Date().toISOString(), progress: p }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `tobbyo-academy-${course}-progress.json`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
  root.querySelector<HTMLInputElement>('[data-import]')?.addEventListener('change', async (e) => {
    const f = (e.target as HTMLInputElement).files?.[0]; if (!f) return;
    try {
      const data = JSON.parse(await f.text()) as { course?: string; progress?: unknown };
      const next = validate(data.progress);
      if (!next || data.course !== course) throw new Error('not a progress file for this course');
      p = next; persist(); if (status) status.textContent = 'Progress imported.';
    } catch { if (status) status.textContent = 'That file could not be imported. Choose a progress file exported from this course.'; }
  });
  root.querySelector('[data-reset-progress]')?.addEventListener('click', () => {
    if (!window.confirm('Reset all progress for this course in this browser? This cannot be undone.')) return;
    p = validate({ v: 1, lessons: {}, exercises: {}, quiz: {}, xp: 0, days: [] })!; persist(); if (status) status.textContent = 'Progress reset.';
  });

  /* ---------- course content: expand or collapse every module at once ---------- */
  const expand = root.querySelector<HTMLButtonElement>('[data-expand-all]');
  expand?.addEventListener('click', () => {
    const open = expand.getAttribute('aria-pressed') !== 'true';
    root.querySelectorAll<HTMLDetailsElement>('.ac-modules details').forEach((d) => (d.open = open));
    expand.setAttribute('aria-pressed', String(open)); expand.textContent = open ? 'Collapse all modules' : 'Expand all modules';
  });
  // The player's sidebar starts scrolled to the current lesson.
  root.querySelector<HTMLElement>('.ac-side-lesson.is-current')?.scrollIntoView({ block: 'center', behavior: 'instant' as ScrollBehavior });
  if (root.querySelector('.ac-side-lesson.is-current')) window.scrollTo(0, 0);

  renderMeters();
  const lessonKey = root.dataset.lesson;
  if (!lessonKey) return;

  /* ---------- Python runtime ---------- */
  const w = window as unknown as { __TOBBYO_PYODIDE__?: string };
  const packages = (root.dataset.packages ?? '').split(' ').filter(Boolean);
  const runtime = new Runtime(w.__TOBBYO_PYODIDE__ ?? root.dataset.pyodide ?? '', root.dataset.worker ?? '', packages);
  const runtimeLine = root.querySelector<HTMLElement>('[data-runtime]');
  runtime.onState((s, detail) => {
    if (runtimeLine) runtimeLine.textContent = s === 'loading' ? (detail ?? 'Starting Python in your browser. The first time, this downloads the interpreter; after that it is cached.')
      : s === 'ready' ? 'Python is ready.' : s === 'unavailable' ? (detail ?? 'Running code is not available in this build. You can still read the lesson and the solutions.') : '';
    root.classList.toggle('py-ready', s === 'ready'); root.classList.toggle('py-unavailable', s === 'unavailable');
  });
  // Start Python as soon as the learner shows intent, so the first Run is quick.
  const warm = () => { void runtime.warm(); };
  root.addEventListener('pointerdown', (e) => { if ((e.target as Element).closest('.py-editor, [data-run], [data-check]')) warm(); }, { once: true });
  root.addEventListener('focusin', (e) => { if ((e.target as Element).closest('.py-editor')) warm(); });
  if ('requestIdleCallback' in window && root.querySelector('[data-py-cell], [data-exercise]')) window.requestIdleCallback(() => { if (document.visibilityState === 'visible') setTimeout(warm, 1500); });

  function showOutput(el: HTMLElement, r: RunResult): void {
    el.hidden = false;
    const out = r.output ? `<span class="out-text">${esc(r.output)}</span>` : '';
    const err = r.error ? `<span class="out-error">${esc(r.error.text)}</span>${r.error.hint ? `<span class="out-hint"><strong>Hint:</strong> ${esc(r.error.hint)}</span>` : ''}` : '';
    el.innerHTML = out + err || '<span class="out-empty">(no output)</span>';
  }
  // Each line of the Program input box answers one input() call, as if typed and followed by Enter.
  // An empty line (including an empty box) is an empty answer, exactly like pressing Enter on its own.
  const stdinOf = (box: Element): string[] => {
    const v = box.querySelector<HTMLTextAreaElement>('[data-stdin]')?.value;
    return v === undefined ? [] : v.replace(/\r/g, '').split('\n');
  };
  async function busy<T>(btns: HTMLButtonElement[], statusEl: HTMLElement | null, f: () => Promise<T>): Promise<T | null> {
    btns.forEach((b) => (b.disabled = true)); if (statusEl) statusEl.textContent = runtime.state === 'ready' ? 'Running…' : 'Starting Python…';
    try { return await f(); } catch { if (statusEl) statusEl.textContent = 'Python is not available right now.'; return null; }
    finally { btns.forEach((b) => (b.disabled = false)); if (statusEl && statusEl.textContent !== 'Python is not available right now.') statusEl.textContent = ''; }
  }

  /* ---------- runnable examples ---------- */
  root.querySelectorAll<HTMLElement>('[data-py-cell]').forEach((cell) => {
    const original = parseJson<string>(cell.querySelector('[data-original]'));
    const out = cell.querySelector<HTMLElement>('[data-output]')!;
    const runBtn = cell.querySelector<HTMLButtonElement>('[data-run]')!;
    const st = cell.querySelector<HTMLElement>('[data-status]');
    const ed = mountEditor(cell.querySelector('[data-editor]')!, () => void go());
    async function go(): Promise<void> {
      const r = await busy([runBtn], st, () => runtime.run(ed.get(), stdinOf(cell)));
      if (r) { showOutput(out, r); ed.markLine(r.error?.line ?? null); }
    }
    runBtn.addEventListener('click', () => void go());
    cell.querySelector('[data-reset]')!.addEventListener('click', () => { ed.set(original); out.hidden = true; });
  });

  /* ---------- exercises ---------- */
  const exIds = (root.dataset.exercises ?? '').split(' ').filter(Boolean);
  const completeBtn = root.querySelector<HTMLButtonElement>('[data-complete]');
  const completeText = root.querySelector<HTMLElement>('[data-complete-text]');
  const quizTotal = Number(root.dataset.quiz ?? 0);
  const exercises = new Map<string, boolean>();
  root.querySelectorAll<HTMLElement>('[data-exercise]').forEach((box) => {
    const id = box.dataset.exercise!; const xp = Number(box.dataset.xp ?? 20);
    const data = parseJson<{ tests: string; solution: string; starter: string; stdin: string[]; files?: Record<string, string> }>(box.querySelector('[data-exercise-data]'));
    const result = box.querySelector<HTMLElement>('[data-result]')!;
    const out = box.querySelector<HTMLElement>('[data-output]')!;
    const st = box.querySelector<HTMLElement>('[data-status]');
    const state = box.querySelector<HTMLElement>('[data-state]')!;
    const btns = [...box.querySelectorAll<HTMLButtonElement>('[data-check], [data-run]')];
    const draftKey = `tb-academy-draft:${course}:${id}`;
    let draft: string | null = null; try { draft = localStorage.getItem(draftKey); } catch { /* */ }
    const ed = mountEditor(box.querySelector('[data-editor]')!, () => void check());
    if (draft !== null) ed.set(draft);
    box.addEventListener('input', () => { try { localStorage.setItem(draftKey, ed.get()); } catch { /* */ } });
    const prior = p.exercises[id];
    const mark = (done: boolean, viaSolution = false) => {
      exercises.set(id, done); box.classList.toggle('is-passed', done);
      state.textContent = done ? (viaSolution ? 'Solved with the solution' : 'Passed') : '';
      updateCompletion();
    };
    if (prior) mark(true, !!prior.solution);
    async function check(): Promise<void> {
      const r = await busy(btns, st, () => runtime.grade(ed.get(), data.tests, stdinOf(box), data.files ?? {}));
      if (!r) return;
      ed.markLine(r.error?.line ?? null);
      if (r.output || r.error) showOutput(out, r); else out.hidden = true;
      if (r.passed) {
        result.className = 'ex-result is-pass';
        result.innerHTML = `<strong>All ${r.checks} checks passed.</strong> ${!p.exercises[id] ? `+${xp} XP` : 'Nice, still correct.'}`;
        if (!p.exercises[id]) { p.exercises[id] = { at: Date.now() }; award(xp, 'exercise complete'); }
        mark(true, !!p.exercises[id]?.solution);
      } else {
        result.className = 'ex-result is-fail';
        result.innerHTML = `<strong>Not yet.</strong> ${esc((r as GradeResult).failure ?? 'Some checks did not pass.')}`;
      }
    }
    box.querySelector('[data-check]')!.addEventListener('click', () => void check());
    box.querySelector('[data-run]')!.addEventListener('click', async () => {
      const r = await busy(btns, st, () => runtime.run(ed.get(), stdinOf(box), data.files ?? {}));
      if (r) { showOutput(out, r); ed.markLine(r.error?.line ?? null); }
    });
    box.querySelector('[data-reset]')!.addEventListener('click', () => { ed.set(data.starter); out.hidden = true; result.textContent = ''; try { localStorage.removeItem(draftKey); } catch { /* */ } });
    const hints = [...box.querySelectorAll<HTMLElement>('[data-hints] > li')];
    box.querySelector('[data-hint]')?.addEventListener('click', (e) => {
      const next = hints.find((h) => h.hidden); if (next) { next.hidden = false; next.setAttribute('tabindex', '-1'); next.focus(); }
      if (!hints.some((h) => h.hidden)) (e.currentTarget as HTMLButtonElement).disabled = true;
    });
    box.querySelector('[data-solution]')!.addEventListener('click', () => {
      if (!p.exercises[id] && !window.confirm('Show the solution? You can still finish the lesson, but you will not earn XP for this exercise.')) return;
      ed.set(data.solution);
      if (!p.exercises[id]) { p.exercises[id] = { at: Date.now(), solution: true }; touch(p); persist(); mark(true, true); }
      result.className = 'ex-result'; result.innerHTML = 'Here is one solution. Run it, read it line by line, then try changing it.';
    });
  });

  /* ---------- quizzes ---------- */
  root.querySelectorAll<HTMLElement>('[data-quiz-q]').forEach((q) => {
    const qid = q.dataset.quizQ!; const answer = Number(q.dataset.answer);
    const fb = q.querySelector<HTMLElement>('[data-feedback]')!;
    const explain = q.querySelector<HTMLTemplateElement>('[data-explain]')!.innerHTML;
    const opts = [...q.querySelectorAll<HTMLButtonElement>('[data-option]')];
    const reveal = (chosen: number) => {
      opts.forEach((o, j) => { o.setAttribute('aria-pressed', String(j === chosen)); o.classList.toggle('is-right', j === answer); o.classList.toggle('is-wrong', j === chosen && j !== answer); });
      fb.hidden = false; fb.innerHTML = `<strong>${chosen === answer ? 'Correct.' : `Not quite: the answer is ${'ABCDEF'[answer]}.`}</strong> ${explain}`;
      q.classList.add('is-answered');
    };
    if (p.quiz[qid]) reveal(answer);
    opts.forEach((o, j) => o.addEventListener('click', () => {
      const first = !p.quiz[qid];
      reveal(j);
      if (first) { p.quiz[qid] = { at: Date.now(), first: j === answer }; if (j === answer) award(5, 'correct first time'); else { touch(p); persist(); } }
      updateCompletion();
    }));
  });

  /* ---------- lesson completion ---------- */
  function updateCompletion(): void {
    if (!completeBtn || !completeText) return;
    const exDone = exIds.filter((x) => p.exercises[x]).length;
    const qDone = root.querySelectorAll('[data-quiz-q].is-answered').length;
    const ready = exDone === exIds.length && qDone >= quizTotal;
    if (p.lessons[lessonKey!]) { completeText.textContent = 'Lesson complete. On to the next one.'; completeBtn.disabled = true; completeBtn.classList.add('is-done'); return; }
    completeBtn.disabled = !ready;
    completeText.textContent = ready ? 'Everything done. Lock in this lesson.' : `To finish: ${exIds.length ? `${exDone}/${exIds.length} exercises` : ''}${exIds.length && quizTotal ? ' and ' : ''}${quizTotal ? `${qDone}/${quizTotal} quiz questions` : ''}.`;
  }
  completeBtn?.addEventListener('click', () => {
    if (p.lessons[lessonKey!]) return;
    p.lessons[lessonKey!] = Date.now();
    award(10, 'lesson complete');
    const mod = root.dataset.module!;
    const inModule = [...root.querySelectorAll<HTMLElement>(`.map-module.is-current .map-lesson:not(.is-soon)`)].map((li) => li.dataset.lessonKey!);
    if (inModule.length && inModule.every((k) => p.lessons[k])) { p.xp += 50; persist(); say(`Module complete · station ${mod.slice(1)} locked · +50 XP`, true); }
    updateCompletion(); renderMeters();
    root.querySelector<HTMLAnchorElement>('[data-next-lesson]')?.focus();
  });
  updateCompletion();
}
