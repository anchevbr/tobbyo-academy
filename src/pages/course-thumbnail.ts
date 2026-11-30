/**
 * Course thumbnails, drawn from the brand's own elements (direction A · Frame):
 * a Graphite panel textured with the 4-slot extrusion profile, a Kiln Bright kicker bar, the course title,
 * a motif built from profile cells joined by rails, and the course route as a rail with one station per module,
 * ending in the final exam. Kiln Bright is used because the panel is dark. Every course gets one automatically
 * from its syllabus, so the thumbnails stay consistent as courses are added.
 */
import { raw, escape, type SafeHtml } from '../lib/html.ts';
import type { Course } from '../academy/content.ts';
import { pageStrings } from '../i18n/index.ts';

const C = { graphite: '#15171C', graphite2: '#1E2026', cell: '#1A1C22', line: '#353841', stone: '#4A4E58', muted: '#B9B6B0', bone: '#F4F0EA', kiln: '#FF7A45' };
const SANS = "Commissioner, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif";
const MONO = "'JetBrains Mono', SFMono-Regular, Consolas, 'Liberation Mono', Menlo, monospace";

/** The brand's 4-slot extrusion profile (100 × 100 units), as in public/patterns/tobbyo_profile-4-slot.svg. */
function profile(x: number, y: number, size: number, fill: string, cavity: string): string {
  const s = size / 100;
  const slot = (deg: number) => `<g transform="rotate(${deg} 50 50)" fill="${cavity}"><rect x="41.5" y="82" width="17" height="18"/><path d="M26 82V71L33 64H67L74 71V82Z"/></g>`;
  return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M6 0H94A6 6 0 0 1 100 6V94A6 6 0 0 1 94 100H6A6 6 0 0 1 0 94V6A6 6 0 0 1 6 0Z" fill="${fill}"/>${[0, 90, 180, 270].map(slot).join('')}</g>`;
}

/** Split a title into at most two lines and pick a size that fits the left column. */
function titleLines(text: string): { lines: string[]; size: number } {
  if (text.length <= 14) return { lines: [text], size: 54 };
  const words = text.split(' ');
  let best = [text]; let diff = Infinity;
  for (let i = 1; i < words.length; i++) {
    const a = words.slice(0, i).join(' '); const b = words.slice(i).join(' ');
    if (Math.abs(a.length - b.length) < diff) { diff = Math.abs(a.length - b.length); best = [a, b]; }
  }
  const longest = Math.max(...best.map((l) => l.length));
  return { lines: best, size: Math.max(30, Math.min(48, Math.floor(620 / longest))) };
}

function networkMotif(): string {
  const layers = [3, 4, 2]; const xs = [430, 506, 582]; const node = 26;
  const pos = layers.map((n, li) => Array.from({ length: n }, (_, i) => ({ x: xs[li]!, y: 146 + (i - (n - 1) / 2) * 50 })));
  const active = [1, 2, 0]; // the highlighted route through the network
  let edges = '';
  for (let li = 0; li < layers.length - 1; li++) for (const [ai, a] of pos[li]!.entries()) for (const [bi, b] of pos[li + 1]!.entries()) {
    const on = active[li] === ai && active[li + 1] === bi;
    edges += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${on ? C.kiln : C.line}" stroke-width="${on ? 2.5 : 1.25}"/>`;
  }
  const nodes = pos.flatMap((layer, li) => layer.map((p, i) => profile(p.x - node / 2, p.y - node / 2, node, active[li] === i && li === layers.length - 1 ? C.kiln : active[li] === i ? C.muted : C.stone, C.graphite)));
  return edges + nodes.join('');
}

function modulesMotif(): string {
  const cells: string[] = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
    if ((r === 0 && c === 3) || (r === 2 && c === 0)) continue;
    cells.push(profile(420 + c * 46, 70 + r * 46, 38, r === 1 && c === 2 ? C.kiln : C.stone, C.graphite));
  }
  return `<line x1="420" y1="207" x2="596" y2="207" stroke="${C.line}" stroke-width="1.5"/>` + cells.join('');
}

/** The course route: one station per module, parts separated, ending in the final exam. */
function rail(c: Course): string {
  const t = pageStrings(c.locale).thumb;
  const parts = c.partsResolved.map((p) => p.modules.length);
  const total = parts.reduce((a, b) => a + b, 0) + (parts.length - 1) * 1.5 + 1.5;
  const x0 = 40; const x1 = 600; const step = (x1 - x0 - 14) / total; const y = 286;
  let out = `<line x1="${x0}" y1="${y}" x2="${x1}" y2="${y}" stroke="${C.line}" stroke-width="1.5"/>`;
  let x = x0;
  parts.forEach((n, pi) => {
    out += `<text x="${x}" y="${y - 16}" font-family="${MONO}" font-size="10" letter-spacing="1" fill="${C.muted}">${escape(t.part(pi + 1))}</text>`;
    for (let i = 0; i < n; i++) { out += `<rect x="${x}" y="${y - 5}" width="10" height="10" fill="${C.graphite}" stroke="${C.stone}" stroke-width="1.5"/>`; x += step; }
    x += step * 1.5;
  });
  out += `<text x="${x1}" y="${y - 16}" font-family="${MONO}" font-size="10" letter-spacing="1" fill="${C.kiln}" text-anchor="end">${escape(t.exam)}</text>`;
  out += `<path transform="translate(${x1 - 16} ${y - 8})" d="M0 0H16V16H10.3V7.6H5.7V16H0Z" fill="${C.kiln}"/>`;
  return out;
}

/**
 * The thumbnail as inline SVG (16:9). Decorative by default, because it sits next to the course title;
 * pass `label` when it stands alone.
 */
export function courseThumbnail(c: Course, opts: { cls?: string; label?: string } = {}): SafeHtml {
  const id = `ct-${c.id}`;
  const { lines, size } = titleLines(c.short);
  const lessons = c.lessons.length;
  const t = pageStrings(c.locale).thumb;
  const meta = t.meta(Math.round(c.minutes / 60), lessons);
  const titleY = lines.length === 1 ? 128 : 112;
  const a11y = opts.label ? `role="img" aria-label="${escape(opts.label)}"` : 'aria-hidden="true" focusable="false"';
  const svg = `<svg class="${escape(opts.cls ?? 'course-thumb')}" viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg" ${a11y}>
<defs><pattern id="${id}-pf" width="64" height="64" patternUnits="userSpaceOnUse">${profile(4, 4, 56, C.cell, C.graphite)}</pattern>
<linearGradient id="${id}-fade" x1="0" x2="1" y1="0" y2="0"><stop offset="0.35" stop-color="${C.graphite}" stop-opacity="1"/><stop offset="1" stop-color="${C.graphite}" stop-opacity="0.2"/></linearGradient></defs>
<rect width="640" height="360" fill="${C.graphite}"/><rect width="640" height="360" fill="url(#${id}-pf)"/><rect width="640" height="360" fill="url(#${id}-fade)"/>
<rect x="40" y="52" width="16" height="3" fill="${C.kiln}"/>
<text x="66" y="58" font-family="${MONO}" font-size="12" font-weight="500" letter-spacing="1.6" fill="${C.kiln}">${escape(t.kicker(String(c.thumbnail.number).padStart(2, '0')))}</text>
${lines.map((l, i) => `<text x="38" y="${titleY + i * (size + 4)}" font-family="${SANS}" font-size="${size}" font-weight="600" letter-spacing="-0.5" fill="${C.bone}">${escape(l)}</text>`).join('')}
<text x="40" y="${titleY + (lines.length - 1) * (size + 4) + 38}" font-family="${SANS}" font-size="17" fill="${C.muted}">${escape(c.thumbnail.tagline)}</text>
${c.thumbnail.motif === 'network' ? networkMotif() : modulesMotif()}
${rail(c)}
<text x="40" y="330" font-family="${MONO}" font-size="12" letter-spacing="1.4" fill="${C.muted}">${escape(meta)}</text>
</svg>`;
  return raw(svg.replace(/\n/g, ''));
}
