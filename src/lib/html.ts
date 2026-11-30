/** Minimal, auto-escaping HTML templating. Interpolated values are escaped unless wrapped in SafeHtml. */
export class SafeHtml {
  readonly value: string;
  constructor(value: string) { this.value = value; }
  toString(): string { return this.value; }
}
const ESC: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const escape = (s: unknown): string => String(s ?? '').replace(/[&<>"']/g, (c) => ESC[c] ?? c);
export const raw = (s: string): SafeHtml => new SafeHtml(s);
type Part = SafeHtml | string | number | boolean | null | undefined | Part[];
function render(v: Part): string {
  if (v === null || v === undefined || v === false || v === true) return '';
  if (Array.isArray(v)) return v.map(render).join('');
  if (v instanceof SafeHtml) return v.value;
  return escape(v);
}
export function html(strings: TemplateStringsArray, ...values: Part[]): SafeHtml {
  let out = '';
  strings.forEach((s, i) => { out += s; if (i < values.length) out += render(values[i] as Part); });
  return new SafeHtml(out);
}
export const join = (parts: Part[], sep = ''): SafeHtml => new SafeHtml(parts.map(render).filter(Boolean).join(sep));
/** Build an attribute string from a record; false/null/undefined are omitted, true renders a bare attribute. */
export function attrs(a: Record<string, string | number | boolean | null | undefined>): SafeHtml {
  return raw(Object.entries(a).filter(([, v]) => v !== false && v !== null && v !== undefined)
    .map(([k, v]) => (v === true ? ` ${k}` : ` ${k}="${escape(v)}"`)).join(''));
}
export const slugify = (s: string): string => s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '')
  .replace(/[^a-z0-9Ͱ-ϿЀ-ӿ]+/g, '-').replace(/^-|-$/g, '');
