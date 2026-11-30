/**
 * The Academy's page shell: head, header, breadcrumbs and footer around every page.
 * It carries Tobbyo's identity (logo, type, colour) and links back to the main site, which publishes the Academy.
 */
import { academy, mainLink, BUILD_MODE } from '../../config/academy.ts';
import { html, raw, type SafeHtml } from '../lib/html.ts';
import { coursePath, examOpen } from '../academy/content.ts';
import { absolute, ORG, type Ctx, type Page } from './site.ts';
import { icon, logo, themedLogo, a } from './ui.ts';

const MAIN_HOST = new URL(academy.mainSite).hostname;
/**
 * Runs before first paint: marks that JavaScript runs, applies the saved theme, and decides whether the arrival intro
 * plays: every time a visitor arrives from the main site (its links, or the redirect from its old Academy paths), and
 * once per browser session for visitors who arrive any other way; never with reduced motion, nor on the certificate
 * check that employers open. Moving between the Academy's own pages never replays it. Any key or click skips it.
 * Its hash is in the CSP, so the build picks up any change here.
 */
export const INLINE_SCRIPT = `(function(){var d=document.documentElement;d.classList.add('js');try{var t=localStorage.getItem('tb-theme');if(t==='light'||t==='dark')d.setAttribute('data-theme',t);var h='';try{h=new URL(document.referrer).hostname}catch(e){}var m=h==='${MAIN_HOST}'||h==='www.${MAIN_HOST}';if(d.getAttribute('data-page')!=='certificate'&&(m||!sessionStorage.getItem('tb-academy-intro'))&&!matchMedia('(prefers-reduced-motion: reduce)').matches){sessionStorage.setItem('tb-academy-intro','1');d.classList.add('ac-intro-play');var n=0,k,o=function(){if(n)return;n=1;clearTimeout(k);removeEventListener('keydown',o);removeEventListener('pointerdown',o);d.classList.add('ac-intro-out');setTimeout(function(){d.classList.remove('ac-intro-play','ac-intro-out')},480)};k=setTimeout(o,2050);addEventListener('keydown',o);addEventListener('pointerdown',o)}}catch(e){}})();`;

/**
 * The arrival intro: Tobbyo's logo, "Academy" joining it, and the address growing from tobbyo.com into
 * academy.tobbyo.com, so a visitor coming from the main site sees that this is a site of its own. Decorative: hidden
 * from assistive technology, shown only while the inline script plays it.
 */
function intro(): SafeHtml {
  return html`<div class="ac-boot" aria-hidden="true"><div class="ac-boot-stage">
  <div class="ac-boot-lockup"><span class="ac-boot-logo">${logo('primary-horizontal', 'full-colour-reversed', '')}</span><span class="ac-boot-rule"></span><span class="ac-boot-product">Academy</span></div>
  <p class="ac-boot-url"><span class="ac-boot-sub">academy.</span>${new URL(academy.mainSite).hostname}</p>
</div><span class="ac-boot-bar"></span></div>`;
}

export type Assets = { css: string; js: string; academyJs: string; examJs: string; fontPreloads: SafeHtml };

function title(p: Page): string {
  return p.key === '/' ? `${academy.name}: free courses in Python and AI` : `${p.title} · ${academy.name}`;
}

function jsonLd(p: Page): SafeHtml {
  const url = absolute(p.url);
  const graph: object[] = [
    { '@type': 'WebPage', '@id': `${url}#webpage`, url, name: p.title, description: p.description, isPartOf: { '@id': `${academy.url}/#website` }, inLanguage: 'en',
      ...(p.lastmod ? { dateModified: p.lastmod } : {}), ...(p.crumbs.length > 1 ? { breadcrumb: { '@id': `${url}#breadcrumb` } } : {}) },
    ...(p.crumbs.length > 1 ? [{ '@type': 'BreadcrumbList', '@id': `${url}#breadcrumb`, itemListElement: p.crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.label, item: absolute(c.url) })) }] : []),
    ...p.jsonld,
  ];
  if (p.key === '/') graph.unshift({ '@type': 'WebSite', '@id': `${academy.url}/#website`, url: `${academy.url}/`, name: academy.name, publisher: ORG, inLanguage: 'en' });
  const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
  return raw(`<script type="application/ld+json">${json}</script>`);
}

function head(p: Page, assets: Assets): SafeHtml {
  const canonical = absolute(p.url);
  const og = `${academy.url}/og/default.png`;
  return html`<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title(p)}</title>
<meta name="description" content="${p.description}">
${p.noindex || BUILD_MODE === 'preview' ? raw('<meta name="robots" content="noindex, nofollow">') : raw('<meta name="robots" content="index, follow, max-image-preview:large">')}
<link rel="canonical" href="${canonical}">
<meta property="og:type" content="website"><meta property="og:site_name" content="${academy.name}">
<meta property="og:title" content="${p.title}"><meta property="og:description" content="${p.description}">
<meta property="og:url" content="${canonical}"><meta property="og:image" content="${og}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:locale" content="en_GB">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${p.title}"><meta name="twitter:description" content="${p.description}"><meta name="twitter:image" content="${og}">
<meta name="theme-color" content="#F4F0EA" media="(prefers-color-scheme: light)"><meta name="theme-color" content="#15171C" media="(prefers-color-scheme: dark)">
<link rel="icon" href="/favicon.ico" sizes="32x32"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
${assets.fontPreloads}
<link rel="stylesheet" href="${assets.css}">
${jsonLd(p)}`;
}

/** Courses first, then the certificate check; a menu button below the desktop width. */
function navItems(ctx: Ctx): { key: string; label: string }[] {
  return [
    { key: '/', label: 'All courses' },
    ...ctx.courses.map((c) => ({ key: coursePath(c), label: c.short })),
    ...(ctx.courses.some(examOpen) ? [{ key: '/certificate', label: 'Verify a certificate' }] : []),
  ].filter((i) => ctx.link(i.key));
}

function header(ctx: Ctx): SafeHtml {
  const items = navItems(ctx);
  const active = (key: string) => (key === '/' ? ctx.page.key === '/' : ctx.page.key === key || ctx.page.key.startsWith(`${key}/`));
  const home = mainLink('home');
  return html`<header class="site-header" data-header>
  <div class="header-inner container">
    <a class="brand academy-brand" href="/">${themedLogo('primary-horizontal', 'Tobbyo')}<span class="brand-product">Academy</span></a>
    <nav class="primary-nav" aria-label="Main">
      <ul class="nav-list">${items.map((i) => html`<li class="nav-item${active(i.key) ? ' is-active' : ''}">${a(ctx, i.key, i.label, 'nav-link')}</li>`)}</ul>
    </nav>
    <div class="header-actions">
      ${home ? html`<a class="header-main-link" href="${home}">tobbyo.com${icon('arrow-up-right', 16)}</a>` : ''}
      <details class="mobile-nav" data-mobile-nav>
        <summary class="mobile-toggle" aria-label="Menu">${icon('menu', 24, 'icon i-open')}${icon('close', 24, 'icon i-close')}</summary>
        <div class="mobile-panel">
          <nav aria-label="Main (mobile)"><ul class="mobile-list">${items.map((i) => html`<li>${a(ctx, i.key, i.label)}</li>`)}</ul></nav>
          ${home ? html`<div class="mobile-actions"><a class="btn btn--secondary" href="${home}">tobbyo.com${icon('arrow-up-right', 18)}</a></div>` : ''}
          ${prefs()}
        </div>
      </details>
    </div>
  </div>
</header>`;
}

/** Theme controls (they need JavaScript, so they are hidden without it). */
function prefs(): SafeHtml {
  return html`<div class="prefs"><div class="pref js-only" role="group" aria-label="Theme">
    ${(['system', 'light', 'dark'] as const).map((m) => html`<button type="button" class="pref-btn" data-theme-set="${m}" aria-pressed="false">${m === 'system' ? 'System' : m === 'light' ? 'Light' : 'Dark'}</button>`)}
  </div></div>`;
}

function breadcrumbs(ctx: Ctx): SafeHtml {
  const c = ctx.page.crumbs;
  if (c.length < 2) return raw('');
  return html`<nav class="breadcrumbs container" aria-label="Breadcrumb"><ol>${c.map((x, i) => i === c.length - 1
    ? html`<li><span aria-current="page">${x.label}</span></li>` : html`<li><a href="${x.url}">${x.label}</a></li>`)}</ol></nav>`;
}

function footer(ctx: Ctx): SafeHtml {
  const col = (heading: string, items: { label: string; href: string | null }[]) => {
    const live = items.filter((i): i is { label: string; href: string } => !!i.href);
    return live.length ? html`<div class="footer-col"><p class="footer-heading">${heading}</p><ul>${live.map((i) => html`<li><a href="${i.href}">${i.label}</a></li>`)}</ul></div>` : raw('');
  };
  const year = new Date().getFullYear();
  return html`<footer class="site-footer">
  <div class="container">
    <div class="footer-top">
      <div class="footer-brand">${logo('primary-horizontal', 'full-colour-reversed', 'Tobbyo')}<p>Tobbyo Academy: free, practical courses from the Tobbyo engineering team. Every example runs in your browser.</p><p class="footer-line">${academy.tagline}</p></div>
      <div class="footer-grid">
        ${col('Courses', ctx.courses.map((c) => ({ label: c.short, href: ctx.link(coursePath(c)) })))}
        ${col('Academy', [{ label: 'All courses', href: ctx.link('/') }, { label: 'Verify a certificate', href: ctx.link('/certificate') }])}
        ${col('Tobbyo', [{ label: 'tobbyo.com', href: mainLink('home') }, { label: 'About Tobbyo', href: mainLink('about') }, { label: 'Contact', href: mainLink('contact') }])}
        ${col('Legal', [{ label: 'Privacy notice', href: mainLink('privacy') }, { label: 'Terms of use', href: mainLink('terms') }, { label: 'Cookie notice', href: mainLink('cookies') }])}
      </div>
    </div>
    <div class="footer-bottom">
      ${prefs()}
      <ul class="footer-meta"><li>© ${year} Tobbyo. All rights reserved.</li></ul>
    </div>
  </div>
</footer>`;
}

export function documentHtml(ctx: Ctx, assets: Assets): string {
  const p = ctx.page;
  const main = p.render(ctx);
  return html`<!doctype html>
<html lang="en" data-page="${p.kind}"${p.kind === 'lesson' ? raw(' class="is-player"') : ''}>
<head>
<script>${raw(INLINE_SCRIPT)}</script>
${head(p, assets)}
<script type="module" src="${assets.js}"></script>
${p.kind === 'course' || p.kind === 'lesson' ? html`<script type="module" src="${assets.academyJs}"></script>` : ''}
${p.kind === 'exam' || p.kind === 'certificate' ? html`<script type="module" src="${assets.examJs}"></script>` : ''}
</head>
<body>
${intro()}
<a class="skip-link" href="#main">Skip to content</a>
${BUILD_MODE === 'preview' ? html`<div class="preview-bar" role="note">Preview build: drafts are shown and nothing is indexed.${p.status !== 'published' ? html` <strong>This page is ${p.status}.</strong>` : ''}</div>` : ''}
${p.header ? p.header(ctx) : header(ctx)}
${p.kind === 'course' || p.kind === 'lesson' ? '' : breadcrumbs(ctx)}
<main id="main" tabindex="-1">${main}</main>
${footer(ctx)}
</body>
</html>`.value;
}
