/** Automated accessibility rules, shared by the page-by-page audit and the tests of interactive states. */
/** Runs inside the page. Returns rule violations. */
export function audit(): { rule: string; detail: string }[] {
  const out: { rule: string; detail: string }[] = [];
  const visible = (e: Element) => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && !e.closest('[hidden], [aria-hidden="true"], details:not([open]) > :not(summary)'); };
  const name = (e: Element): string => {
    const l = e.getAttribute('aria-label'); if (l) return l;
    const lb = e.getAttribute('aria-labelledby'); if (lb) return lb.split(' ').map((id) => document.getElementById(id)?.textContent ?? '').join(' ');
    if (e instanceof HTMLInputElement || e instanceof HTMLTextAreaElement || e instanceof HTMLSelectElement) { const lab = e.id ? document.querySelector(`label[for="${e.id}"]`) : null; return (lab?.textContent ?? e.closest('label')?.textContent ?? '').trim(); }
    return (e.textContent ?? '').trim() || [...e.querySelectorAll('img[alt], svg[aria-label]')].map((i) => i.getAttribute('alt') ?? i.getAttribute('aria-label')).join(' ');
  };
  if (!document.documentElement.lang) out.push({ rule: 'html-lang', detail: 'missing' });
  if (document.querySelectorAll('main').length !== 1) out.push({ rule: 'landmark-main', detail: String(document.querySelectorAll('main').length) });
  if (document.querySelectorAll('h1').length !== 1) out.push({ rule: 'single-h1', detail: String(document.querySelectorAll('h1').length) });
  let prev = 1;
  for (const h of document.querySelectorAll('main h1, main h2, main h3, main h4, main h5, main h6')) { const lvl = Number(h.tagName[1]); if (lvl > prev + 1) out.push({ rule: 'heading-order', detail: `${h.tagName} after h${prev}: ${h.textContent?.slice(0, 40)}` }); prev = lvl; }
  const ids = new Map<string, number>(); document.querySelectorAll('[id]').forEach((e) => ids.set(e.id, (ids.get(e.id) ?? 0) + 1));
  for (const [id, n] of ids) if (n > 1) out.push({ rule: 'duplicate-id', detail: id });
  for (const e of document.querySelectorAll('[aria-controls], [aria-describedby], [aria-labelledby]')) for (const attr of ['aria-controls', 'aria-describedby', 'aria-labelledby']) { const v = e.getAttribute(attr); if (v) for (const id of v.split(/\s+/)) if (!document.getElementById(id)) out.push({ rule: 'aria-reference', detail: `${attr}=${id}` }); }
  for (const img of document.querySelectorAll('img')) if (!img.hasAttribute('alt')) out.push({ rule: 'img-alt', detail: img.src });
  for (const s of document.querySelectorAll('svg[role="img"]')) if (!s.getAttribute('aria-label') && !s.getAttribute('aria-labelledby') && !s.querySelector('title')) out.push({ rule: 'svg-name', detail: s.outerHTML.slice(0, 60) });
  for (const c of document.querySelectorAll('input:not([type=hidden]), textarea, select')) { if (c.closest('.hp')) continue; if (!name(c)) out.push({ rule: 'control-label', detail: (c as HTMLInputElement).name }); }
  for (const c of document.querySelectorAll('a[href], button, summary, [role="tab"]')) { if (!visible(c)) continue; if (!name(c).trim()) out.push({ rule: 'interactive-name', detail: c.outerHTML.slice(0, 80) }); }
  // WCAG 2.2 target size (minimum): 24×24 CSS px for controls that are not inline text links.
  for (const c of document.querySelectorAll('button, summary, .btn, .pref-btn, .chip-btn, .icon-btn, [role="tab"], .search-trigger, input[type=checkbox], input[type=radio]')) {
    if (!visible(c)) continue; const r = c.getBoundingClientRect();
    if ((r.width < 24 || r.height < 24) && !c.closest('label')) out.push({ rule: 'target-size', detail: `${Math.round(r.width)}×${Math.round(r.height)} ${c.outerHTML.slice(0, 60)}` });
  }
  // Text contrast against the effective background colour.
  const parse = (c: string) => { const m = c.match(/[\d.]+/g)?.map(Number) ?? [0, 0, 0, 1]; return { r: m[0]!, g: m[1]!, b: m[2]!, a: m[3] ?? 1 }; };
  const lum = ({ r, g, b }: { r: number; g: number; b: number }) => { const f = (v: number) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const bgOf = (e: Element | null): { r: number; g: number; b: number } | null => {
    for (let n = e; n; n = n.parentElement) { const s = getComputedStyle(n); if (s.backgroundImage !== 'none' && !s.backgroundImage.includes('gradient')) return null; const c = parse(s.backgroundColor); if (c.a >= 0.99) return c; if (c.a > 0.05) return null; }
    return { r: 255, g: 255, b: 255 };
  };
  const seen = new Set<string>();
  for (const e of document.querySelectorAll('body *')) {
    if (!(e instanceof HTMLElement) || !visible(e) || e.closest('svg, .boot, [disabled], .is-unavailable')) continue;
    const own = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim().length > 1); if (!own) continue;
    const s = getComputedStyle(e); const fg = parse(s.color); const bg = bgOf(e); if (!bg || fg.a < 0.99) continue;
    const L1 = lum(fg), L2 = lum(bg); const ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
    const size = parseFloat(s.fontSize); const bold = Number(s.fontWeight) >= 700; const large = size >= 24 || (bold && size >= 18.66);
    if (ratio < (large ? 3 : 4.5)) { const key = `${s.color}/${bg.r},${bg.g},${bg.b}/${e.className}`; if (!seen.has(key)) { seen.add(key); out.push({ rule: 'contrast', detail: `${ratio.toFixed(2)}:1 "${e.textContent!.trim().slice(0, 30)}" .${e.className}` }); } }
  }
  return out;
}
