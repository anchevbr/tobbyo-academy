import { readFileSync } from 'node:fs';
import { html, raw, escape, type SafeHtml } from '../lib/html.ts';
import type { Ctx } from './site.ts';

const PUB = new URL('../../public/', import.meta.url).pathname;
const svgCache = new Map<string, string>();
function readSvg(path: string): string {
  let s = svgCache.get(path);
  if (!s) { s = readFileSync(PUB + path, 'utf8').replace(/<\?xml[^>]*>/, '').replace(/<title[^>]*>.*?<\/title>/, '').trim(); svgCache.set(path, s); }
  return s;
}
/** Brand icon (24px grid, 1.75 stroke) inlined from the official icon set. */
export function icon(name: string, size = 24, cls = 'icon'): SafeHtml {
  const s = readSvg(`icons/tb-icon-${name}.svg`).replace('<svg ', `<svg class="${cls}" focusable="false" `)
    .replace(/width="24" height="24"/, `width="${size}" height="${size}"`);
  return raw(s);
}
/** Official logo artwork, inlined so it inherits nothing and needs no request. */
export function logo(form: 'primary-horizontal' | 'symbol' | 'wordmark' | 'secondary-stacked', colourway: string, label = 'Tobbyo', cls = ''): SafeHtml {
  const s = readSvg(`brand/tobbyo_${form}_${colourway}.svg`)
    .replace(/role="img" aria-labelledby="t"/, label ? `role="img" aria-label="${escape(label)}"` : 'aria-hidden="true"')
    .replace('<svg ', `<svg class="logo ${cls}" focusable="false" `)
    .replace(/ width="[\d.]+" height="[\d.]+"/, '');
  return raw(s);
}
/** Both colourways of the primary logo; CSS shows the right one per theme. */
export const themedLogo = (form: 'primary-horizontal' | 'symbol' = 'primary-horizontal', label = 'Tobbyo'): SafeHtml =>
  html`<span class="logo-pair">${logo(form, 'full-colour', label, 'on-light')}${logo(form, 'full-colour-reversed', label, 'on-dark')}</span>`;

/** Link to a page of this site by key; plain text when the target is not built (no dead links). */
export function a(ctx: Ctx, key: string, label: string | SafeHtml, cls = '', extra = ''): SafeHtml {
  const href = ctx.link(key);
  if (!href) return html`<span class="${cls} is-unlinked">${label}</span>`;
  const current = ctx.page.url === href ? raw(' aria-current="page"') : raw('');
  return html`<a href="${href}" class="${cls}"${current}${raw(extra)}>${label}</a>`;
}
export function button(ctx: Ctx, key: string, label: string, variant: 'primary' | 'secondary' | 'ghost' | 'ghost-dark' = 'primary', arrow = false): SafeHtml {
  const href = ctx.link(key);
  if (!href) return raw('');
  return html`<a class="btn btn--${variant}" href="${href}">${label}${arrow ? icon('arrow-right', 20) : ''}</a>`;
}
/** Small profile (4-slot extrusion) mark used as a graphic device. */
export const profileSvg = (cls = 'profile'): SafeHtml => raw(readSvg('patterns/tobbyo_profile-4-slot.svg').replace('<svg ', `<svg class="${cls}" aria-hidden="true" focusable="false" `));
