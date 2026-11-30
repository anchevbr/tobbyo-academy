/**
 * A small code editor: a transparent textarea over syntax-highlighted code, with a line-number gutter.
 * Tab indents (Escape, then Tab, moves focus out, as in most code editors), Enter keeps indentation,
 * Ctrl/⌘ + Enter runs.
 */
import hljs from 'highlight.js/lib/core';
import python from 'highlight.js/lib/languages/python';
hljs.registerLanguage('python', python);

export type Editor = { get(): string; set(code: string): void; focus(): void; markLine(line: number | null): void };

export function mountEditor(root: HTMLElement, onRun: () => void): Editor {
  const input = root.querySelector<HTMLTextAreaElement>('[data-input]')!;
  const code = root.querySelector<HTMLElement>('[data-highlight]')!;
  const gutter = root.querySelector<HTMLElement>('[data-gutter]')!;
  let escaped = false; let marked: number | null = null;
  const paint = () => {
    code.innerHTML = `${hljs.highlight(input.value, { language: 'python' }).value}\n`;
    const n = input.value.split('\n').length;
    gutter.innerHTML = Array.from({ length: n }, (_, i) => `<span${marked === i + 1 ? ' class="is-error"' : ''}>${i + 1}</span>`).join('');
    root.style.setProperty('--rows', String(Math.min(Math.max(n, 3), 24)));
  };
  const sync = () => { code.parentElement!.scrollTop = input.scrollTop; code.parentElement!.scrollLeft = input.scrollLeft; gutter.scrollTop = input.scrollTop; };
  const insert = (text: string) => {
    const { selectionStart: s, selectionEnd: e, value } = input;
    input.value = value.slice(0, s) + text + value.slice(e);
    input.selectionStart = input.selectionEnd = s + text.length;
    input.dispatchEvent(new Event('input'));
  };
  input.addEventListener('input', () => { marked = null; paint(); });
  input.addEventListener('scroll', sync);
  input.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); onRun(); return; }
    if (e.key === 'Escape') { escaped = true; return; }
    if (e.key === 'Tab' && !escaped && !e.ctrlKey && !e.altKey && !e.metaKey) {
      e.preventDefault();
      const { selectionStart: s, value } = input;
      if (e.shiftKey) { // dedent the current line
        const ls = value.lastIndexOf('\n', s - 1) + 1;
        const m = /^ {1,4}/.exec(value.slice(ls)); if (!m) return;
        input.value = value.slice(0, ls) + value.slice(ls + m[0].length);
        input.selectionStart = input.selectionEnd = Math.max(ls, s - m[0].length);
        input.dispatchEvent(new Event('input'));
      } else insert('    ');
      return;
    }
    escaped = false;
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      const { selectionStart: s, value } = input;
      const line = value.slice(value.lastIndexOf('\n', s - 1) + 1, s);
      const indent = /^\s*/.exec(line)![0] + (/:\s*$/.test(line) ? '    ' : '');
      insert(`\n${indent}`);
    }
  });
  paint();
  return {
    get: () => input.value,
    set: (v: string) => { input.value = v; marked = null; paint(); },
    focus: () => input.focus(),
    markLine: (line) => { marked = line; paint(); },
  };
}
