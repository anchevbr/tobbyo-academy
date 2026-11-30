/**
 * Lesson Markdown → HTML. Three fenced block types become interactive:
 *   ```python run      editable, runnable example (static, highlighted code without JavaScript);
 *                      add `error` if it must fail, `input` to give it a Program input box: the code, a line
 *                      `--- input ---`, then one line per input() call
 *   ```exercise        YAML: title, prompt, starter, solution, tests, hints, stdin, files, xp, checkpoint
 *   ```quiz            YAML list: q, options, answer (index), explain
 * Ordinary ```python blocks stay static.
 */
import { Marked, type Tokens } from 'marked';
import hljs from 'highlight.js';
import { parse as parseYaml } from 'yaml';
import { z } from 'zod';
import { escape, slugify } from '../lib/html.ts';
import { pagesEn, type PageStrings } from '../i18n/pages.en.ts';

export type Exercise = { id: string; title: string; xp: number; starter: string; solution: string; tests: string; stdin: string[]; hints: string[]; checkpoint: boolean; files: Record<string, string> };
const exerciseSchema = z.object({
  title: z.string(), prompt: z.string(), starter: z.string().default(''), solution: z.string(), tests: z.string(),
  hints: z.array(z.string()).default([]), stdin: z.array(z.union([z.string(), z.number()]).transform(String)).default([]),
  xp: z.number().int().positive().optional(), checkpoint: z.boolean().default(false), starter_passes: z.boolean().default(false),
  files: z.record(z.string(), z.string()).default({}),
});
const quizSchema = z.array(z.object({ q: z.string(), options: z.array(z.string()).min(2).max(6), answer: z.number().int().min(0), explain: z.string() }))
  .refine((qs) => qs.every((q) => q.answer < q.options.length), 'answer index out of range');

const hl = (code: string) => hljs.highlight(code, { language: 'python' }).value;
const json = (v: unknown) => JSON.stringify(v).replace(/</g, '\\u003c');

function editor(code: string, label: string): string {
  const lines = Math.max(code.split('\n').length, 3);
  return `<div class="py-editor" data-editor style="--rows:${Math.min(lines, 24)}"><div class="py-gutter" aria-hidden="true" data-gutter></div><pre class="py-highlight" aria-hidden="true"><code class="hljs" data-highlight>${hl(code)}\n</code></pre><textarea class="py-input js-only" data-input spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off" aria-label="${escape(label)}">${escape(code)}</textarea></div>`;
}

/** t: the interface text around the lesson (button labels and the like), in the lesson's language. */
export function renderLesson(src: string, lessonKey: string, t: PageStrings['lesson'] = pagesEn.lesson): { html: string; headings: string[]; exercises: Exercise[]; quizCount: number } {
  const headings: string[] = [];
  const exercises: Exercise[] = [];
  let quizCount = 0; let cells = 0;
  const used = new Set<string>();
  const inline = new Marked({ gfm: true });
  const md = (s: string) => inline.parse(s) as string;
  const marked = new Marked({ gfm: true });
  marked.use({
    renderer: {
      heading(this: { parser: { parseInline: (t: Tokens.Generic[]) => string } }, { tokens, depth, text }: Tokens.Heading) {
        let id = slugify(text) || 'section'; let n = 2; const b = id;
        while (used.has(id)) id = `${b}-${n++}`;
        used.add(id); if (depth === 2) headings.push(text);
        return `<h${depth} id="${id}">${this.parser.parseInline(tokens)}</h${depth}>\n`;
      },
      html({ text }: Tokens.HTML | Tokens.Tag) { return escape(text); },
      link({ href, title, text }: Tokens.Link) {
        const ext = /^https?:\/\//.test(href);
        return `<a href="${escape(href)}"${title ? ` title="${escape(title)}"` : ''}${ext ? ' rel="noopener" target="_blank"' : ''}>${text}${ext ? `<span class="sr-only">${escape(t.newTab)}</span>` : ''}</a>`;
      },
      code({ text, lang }: Tokens.Code) {
        const [kind = '', ...flags] = (lang ?? '').trim().split(/\s+/);
        if (kind === 'python' && flags.includes('run')) {
          cells += 1;
          // `python run input`: the code, then a line `--- input ---`, then one program-input line per input() call
          const [code = text, stdinText = ''] = flags.includes('input') ? text.split(/\n--- input ---\n?/) : [text];
          const cid = `${lessonKey}-cell${cells}`;
          const stdinBox = flags.includes('input') ? `<div class="ex-stdin js-only"><label for="${cid}-stdin">${escape(t.programInput)} <span class="field-opt">${escape(t.programInputNote)}</span></label><textarea id="${cid}-stdin" data-stdin rows="${Math.min(stdinText.split('\n').length + 1, 6)}" spellcheck="false">
${escape(stdinText)}</textarea></div>` : '';
          text = code;
          return `<div class="py-cell" data-py-cell${flags.includes('error') ? ' data-expect-error' : ''}>${stdinBox}${editor(text, t.exampleLabel(cells))}
<div class="py-bar js-only"><button type="button" class="btn btn--primary btn--sm" data-run>${escape(t.run)}</button><button type="button" class="btn btn--ghost btn--sm" data-reset>${escape(t.reset)}</button><span class="py-kbd" aria-hidden="true">${escape(t.shortcut)}</span><span class="py-status" data-status role="status"></span></div>
<pre class="py-output" data-output hidden></pre><script type="application/json" data-original>${json(text)}</script></div>\n`;
        }
        if (kind === 'exercise') {
          const raw0 = exerciseSchema.parse(parseYaml(text));
          const trim = (x: string) => x.replace(/\s+$/, '');
          const e = { ...raw0, starter: trim(raw0.starter), solution: trim(raw0.solution) };
          const id = `${lessonKey}-${exercises.length + 1}`;
          const xp = e.xp ?? (e.checkpoint ? 50 : 20);
          exercises.push({ id, title: e.title, xp, starter: e.starter, solution: e.solution, tests: e.tests, stdin: e.stdin, hints: e.hints, checkpoint: e.checkpoint, files: e.files });
          // Files the exercise provides: created in the program's working folder before each run, and shown here.
          const fileList = Object.entries(e.files).map(([name, body]) => `<details class="ex-file"><summary><span class="ex-file-name">${escape(name)}</span> <span class="field-opt">${escape(t.fileLines(body.split('\n').filter(Boolean).length))}</span></summary><pre><code>${escape(body)}</code></pre></details>`).join('');
          const files = fileList ? `<div class="ex-files"><p class="ex-files-label">${escape(t.files)}</p>${fileList}</div>` : '';
          const stdin = e.stdin.length ? `<div class="ex-stdin js-only"><label for="${id}-stdin">${escape(t.programInput)} <span class="field-opt">${escape(t.programInputNote)}</span></label><textarea id="${id}-stdin" data-stdin rows="${Math.min(e.stdin.length + 1, 6)}" spellcheck="false">
${escape(e.stdin.join('\n'))}</textarea></div>` : '';
          return `<section class="exercise${e.checkpoint ? ' exercise--checkpoint' : ''}" data-exercise="${id}" data-xp="${xp}" aria-labelledby="${id}-title">
<header class="exercise-head"><p class="exercise-kicker">${escape(e.checkpoint ? t.checkpoint : t.exercise)} <span class="xp-chip">${xp} XP</span></p><h3 class="h4" id="${id}-title">${escape(e.title)}</h3><span class="exercise-state" data-state></span></header>
<div class="exercise-prompt">${md(e.prompt)}</div>${files}${stdin}
${editor(e.starter, t.yourCode(e.title))}
<div class="py-bar js-only"><button type="button" class="btn btn--primary btn--sm" data-check>${escape(t.check)}</button><button type="button" class="btn btn--secondary btn--sm" data-run>${escape(t.run)}</button>${e.hints.length ? `<button type="button" class="btn btn--ghost btn--sm" data-hint>${escape(t.hint)}</button>` : ''}<button type="button" class="btn btn--ghost btn--sm" data-reset>${escape(t.reset)}</button><button type="button" class="btn btn--ghost btn--sm ex-solution-btn" data-solution>${escape(t.showSolution)}</button><span class="py-status" data-status role="status"></span></div>
<div class="ex-result" data-result role="status" aria-live="polite"></div>
${e.hints.length ? `<ol class="ex-hints" data-hints>${e.hints.map((h) => `<li hidden>${md(h)}</li>`).join('')}</ol>` : ''}
<pre class="py-output" data-output hidden></pre>
<noscript><details class="ex-noscript"><summary>${escape(t.showASolution)}</summary><pre><code class="hljs">${hl(e.solution)}</code></pre></details></noscript>
<script type="application/json" data-exercise-data>${json({ id, tests: e.tests, solution: e.solution, starter: e.starter, hints: e.hints.length, stdin: e.stdin, files: e.files })}</script></section>\n`;
        }
        if (kind === 'quiz') {
          const qs = quizSchema.parse(parseYaml(text));
          const qid = (i: number) => `${lessonKey}-q${quizCount + i + 1}`;
          const out = `<section class="quiz" aria-label="${escape(t.quickCheck)}"><p class="exercise-kicker">${escape(t.quickCheck)} <span class="xp-chip">${qs.length * 5} XP</span></p><ol class="quiz-list">${qs.map((q, i) => `<li class="quiz-q" data-quiz-q="${qid(i)}" data-answer="${q.answer}"><div class="quiz-text">${md(q.q)}</div>
<div class="quiz-options" role="group" aria-label="${escape(t.answers)}">${q.options.map((o, j) => `<button type="button" class="quiz-option js-only" data-option="${j}" aria-pressed="false"><span class="quiz-letter">${'ABCDEF'[j]}</span><span>${inline.parseInline(o) as string}</span></button>`).join('')}</div>
<ol class="quiz-static" type="A">${q.options.map((o) => `<li>${inline.parseInline(o) as string}</li>`).join('')}</ol>
<p class="quiz-feedback" data-feedback aria-live="polite" hidden></p><template data-explain>${md(q.explain)}</template>
<details class="quiz-answer-static"><summary>${escape(t.showAnswer)}</summary><p>${escape(t.answerIs('ABCDEF'[q.answer]!))}</p>${md(q.explain)}</details></li>`).join('')}</ol></section>\n`;
          quizCount += qs.length;
          return out;
        }
        const language = hljs.getLanguage(kind) ? kind : undefined;
        const body = language ? hljs.highlight(text, { language }).value : escape(text);
        return `<figure class="code"><figcaption>${escape(language ?? 'text')}</figcaption><pre tabindex="0"><code class="hljs">${body}</code></pre></figure>\n`;
      },
    },
  });
  return { html: marked.parse(src) as string, headings, exercises, quizCount };
}
