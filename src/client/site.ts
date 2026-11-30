/**
 * Progressive enhancement for every page. The site works without this file: the mobile menu is a <details>,
 * the theme follows the system, and code blocks can be selected by hand.
 */
import { ui } from '../i18n/client.ts';

const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Theme: system / light / dark, remembered per browser (the same key as tobbyo.com uses) */
function initTheme(): void {
  const root = document.documentElement;
  const read = (): string => { try { return localStorage.getItem('tb-theme') ?? 'system'; } catch { return 'system'; } };
  const sync = () => { const v = read(); $$('[data-theme-set]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.themeSet === v))); };
  document.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-theme-set]'); if (!b) return;
    const v = b.dataset.themeSet!;
    try { if (v === 'system') localStorage.removeItem('tb-theme'); else localStorage.setItem('tb-theme', v); } catch { /* storage unavailable */ }
    if (v === 'system') root.removeAttribute('data-theme'); else root.setAttribute('data-theme', v);
    sync();
  });
  sync();
}

/* Mobile menu: Escape closes it and returns focus; it closes when the screen grows to the desktop layout */
function initNav(): void {
  const mobile = $<HTMLDetailsElement>('[data-mobile-nav]');
  if (mobile) {
    mobile.addEventListener('toggle', () => document.documentElement.classList.toggle('nav-locked', mobile.open));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && mobile.open) { mobile.open = false; $('summary', mobile)?.focus(); } });
    matchMedia('(min-width: 861px)').addEventListener('change', (m) => { if (m.matches) mobile.open = false; });
  }
  // The header gains a hairline once the page scrolls.
  const header = $('[data-header]');
  if (header) {
    const s = document.createElement('div'); s.style.cssText = 'position:absolute;top:0;height:1px;width:1px'; document.body.prepend(s);
    new IntersectionObserver(([en]) => header.classList.toggle('is-scrolled', !en!.isIntersecting)).observe(s);
  }
}

/* Reveal: content is visible by default; motion is added only when it can play */
function initReveal(): void {
  const els = $$('.reveal, .station');
  if (reduced() || !('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('is-in')); return; }
  document.documentElement.classList.add('reveal-on');
  const io = new IntersectionObserver((entries) => { for (const en of entries) if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  els.forEach((e) => io.observe(e));
}

/* Copy buttons for static code blocks */
function initCode(): void {
  for (const fig of $$('figure.code')) {
    const T = ui();
    const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'code-copy'; btn.textContent = T.copy;
    btn.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText($('code', fig)?.textContent ?? ''); btn.textContent = T.copied; } catch { btn.textContent = T.selectAndCopy; }
      setTimeout(() => (btn.textContent = T.copy), 1600);
    });
    fig.append(btn);
  }
}

/* Development only (npm run dev): reload after every rebuild, and show a failed build on the page until it is fixed. */
declare const __ACADEMY_DEV__: boolean;
function initDevReload(): void {
  if (!__ACADEMY_DEV__ || typeof EventSource === 'undefined') return;
  let first = ''; const es = new EventSource('/__dev/reload');
  es.onmessage = (e) => {
    const m = JSON.parse(String(e.data)) as { id: string; ok: boolean; message: string };
    let bar = $('.dev-fail');
    if (!m.ok) {
      if (!bar) { bar = document.createElement('div'); bar.className = 'dev-fail'; bar.setAttribute('role', 'alert'); document.body.append(bar); }
      bar.replaceChildren(Object.assign(document.createElement('strong'), { textContent: 'The last change did not build. This page shows the previous version until it is fixed.' }),
        Object.assign(document.createElement('pre'), { textContent: m.message }));
      return;
    }
    bar?.remove();
    if (!first) first = m.id; else if (m.id !== first) location.reload();
  };
}

initTheme(); initNav(); initReveal(); initCode(); initDevReload();
