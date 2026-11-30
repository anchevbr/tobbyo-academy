/**
 * The Academy's page shell: head, header, breadcrumbs and footer around every page.
 * It carries Tobbyo's identity (logo, type, colour) and links back to the main site, which publishes the Academy.
 */
import { academy, mainLink, BUILD_MODE } from '../../config/academy.ts';
import { html, raw, type SafeHtml } from '../lib/html.ts';
import { coursePath, examOpen } from '../academy/content.ts';
import { LOCALE_INFO } from '../i18n/index.ts';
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

function title(ctx: Ctx): string {
  const p = ctx.page;
  return p.neutral === '/' ? ctx.t.shell.homeTitle(academy.name) : `${p.title} · ${academy.name}`;
}

function jsonLd(ctx: Ctx): SafeHtml {
  const p = ctx.page;
  const lang = LOCALE_INFO[p.locale].htmlLang;
  const url = absolute(p.url);
  const graph: object[] = [
    { '@type': 'WebPage', '@id': `${url}#webpage`, url, name: p.title, description: p.description, isPartOf: { '@id': `${academy.url}/#website` }, inLanguage: lang,
      ...(p.lastmod ? { dateModified: p.lastmod } : {}), ...(p.crumbs.length > 1 ? { breadcrumb: { '@id': `${url}#breadcrumb` } } : {}) },
    ...(p.crumbs.length > 1 ? [{ '@type': 'BreadcrumbList', '@id': `${url}#breadcrumb`, itemListElement: p.crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.label, item: absolute(c.url) })) }] : []),
    ...p.jsonld,
  ];
  if (p.key === '/') graph.unshift({ '@type': 'WebSite', '@id': `${academy.url}/#website`, url: `${academy.url}/`, name: academy.name, publisher: ORG, inLanguage: lang });
  const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
  return raw(`<script type="application/ld+json">${json}</script>`);
}

/** Links to the same page in the other languages of this build (and x-default, the source language). */
function hreflang(ctx: Ctx): SafeHtml {
  if (!ctx.alternates.length) return raw('');
  const all = [{ locale: ctx.page.locale, url: ctx.page.url }, ...ctx.alternates];
  const source = all.find((a2) => LOCALE_INFO[a2.locale].prefix === '');
  return html`${all.map((a2) => html`<link rel="alternate" hreflang="${LOCALE_INFO[a2.locale].htmlLang}" href="${absolute(a2.url)}">`)}${source ? html`<link rel="alternate" hreflang="x-default" href="${absolute(source.url)}">` : ''}`;
}

function head(ctx: Ctx, assets: Assets): SafeHtml {
  const p = ctx.page;
  const canonical = absolute(p.url);
  const og = `${academy.url}/og/default.png`;
  return html`<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title(ctx)}</title>
<meta name="description" content="${p.description}">
${p.noindex || BUILD_MODE === 'preview' ? raw('<meta name="robots" content="noindex, nofollow">') : raw('<meta name="robots" content="index, follow, max-image-preview:large">')}
<link rel="canonical" href="${canonical}">
${hreflang(ctx)}
<meta property="og:type" content="website"><meta property="og:site_name" content="${academy.name}">
<meta property="og:title" content="${p.title}"><meta property="og:description" content="${p.description}">
<meta property="og:url" content="${canonical}"><meta property="og:image" content="${og}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:locale" content="${LOCALE_INFO[p.locale].ogLocale}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${p.title}"><meta name="twitter:description" content="${p.description}"><meta name="twitter:image" content="${og}">
<meta name="theme-color" content="#F4F0EA" media="(prefers-color-scheme: light)"><meta name="theme-color" content="#15171C" media="(prefers-color-scheme: dark)">
<link rel="icon" href="/favicon.ico" sizes="32x32"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
${assets.fontPreloads}
<link rel="stylesheet" href="${assets.css}">
${jsonLd(ctx)}`;
}

/** Courses first, then the certificate check; a menu button below the desktop width. */
/** The header: "All courses" on the left; "Verify a certificate" on the right, next to the language and tobbyo.com. */
function navItems(ctx: Ctx): { key: string; label: string }[] {
  return [{ key: '/', label: ctx.t.allCourses }].filter((i) => ctx.link(i.key));
}
function certItem(ctx: Ctx): { key: string; label: string } | null {
  return ctx.courses.some(examOpen) && ctx.link('/certificate') ? { key: '/certificate', label: ctx.t.verifyCertificate } : null;
}

/** The same page in the other languages of this build: shown only when the build has more than one language. */
function languages(ctx: Ctx, cls: string): SafeHtml {
  if (!ctx.alternates.length) return raw('');
  return html`<nav class="${cls}" aria-label="${ctx.t.shell.language}"><ul>${ctx.alternates.map((a2) => html`<li><a href="${a2.url}" hreflang="${LOCALE_INFO[a2.locale].htmlLang}" lang="${LOCALE_INFO[a2.locale].htmlLang}">${LOCALE_INFO[a2.locale].name}</a></li>`)}</ul></nav>`;
}

function header(ctx: Ctx): SafeHtml {
  const items = navItems(ctx);
  const cert = certItem(ctx);
  const here = ctx.page.neutral;
  // "All courses" stays marked on the catalogue and on every course page under it.
  const active = (key: string) => (key === '/' ? here !== '/certificate' && ctx.page.kind !== 'notfound' : here === key || here.startsWith(`${key}/`));
  const home = mainLink('home');
  return html`<header class="site-header" data-header>
  <div class="header-inner container">
    <a class="brand academy-brand" href="${ctx.link('/') ?? '/'}">${themedLogo('primary-horizontal', 'Tobbyo')}<span class="brand-product">Academy</span></a>
    <nav class="primary-nav" aria-label="${ctx.t.shell.mainNav}">
      <ul class="nav-list">${items.map((i) => html`<li class="nav-item${active(i.key) ? ' is-active' : ''}">${a(ctx, i.key, i.label, 'nav-link')}</li>`)}</ul>
    </nav>
    <div class="header-actions">
      ${cert ? html`<span class="header-cert${active(cert.key) ? ' is-active' : ''}">${a(ctx, cert.key, cert.label, 'nav-link')}</span>` : ''}
      ${languages(ctx, 'lang-switch')}
      ${home ? html`<a class="header-main-link" href="${home}">tobbyo.com${icon('arrow-up-right', 16)}</a>` : ''}
      <details class="mobile-nav" data-mobile-nav>
        <summary class="mobile-toggle" aria-label="${ctx.t.shell.menu}">${icon('menu', 24, 'icon i-open')}${icon('close', 24, 'icon i-close')}</summary>
        <div class="mobile-panel">
          <nav aria-label="${ctx.t.shell.mainNavMobile}"><ul class="mobile-list">${[...items, ...(cert ? [cert] : [])].map((i) => html`<li>${a(ctx, i.key, i.label)}</li>`)}</ul></nav>
          ${home ? html`<div class="mobile-actions"><a class="btn btn--secondary" href="${home}">tobbyo.com${icon('arrow-up-right', 18)}</a></div>` : ''}
          ${languages(ctx, 'lang-switch lang-switch--mobile')}
          ${prefs(ctx)}
        </div>
      </details>
    </div>
  </div>
</header>`;
}

/** Theme controls (they need JavaScript, so they are hidden without it). */
function prefs(ctx: Ctx): SafeHtml {
  const s = ctx.t.shell;
  return html`<div class="prefs"><div class="pref js-only" role="group" aria-label="${s.theme}">
    ${(['system', 'light', 'dark'] as const).map((m) => html`<button type="button" class="pref-btn" data-theme-set="${m}" aria-pressed="false">${m === 'system' ? s.themeSystem : m === 'light' ? s.themeLight : s.themeDark}</button>`)}
  </div></div>`;
}

function breadcrumbs(ctx: Ctx): SafeHtml {
  const c = ctx.page.crumbs;
  if (c.length < 2) return raw('');
  return html`<nav class="breadcrumbs container" aria-label="${ctx.t.shell.breadcrumb}"><ol>${c.map((x, i) => i === c.length - 1
    ? html`<li><span aria-current="page">${x.label}</span></li>` : html`<li><a href="${x.url}">${x.label}</a></li>`)}</ol></nav>`;
}

function footer(ctx: Ctx): SafeHtml {
  const col = (heading: string, items: { label: string; href: string | null }[]) => {
    const live = items.filter((i): i is { label: string; href: string } => !!i.href);
    return live.length ? html`<div class="footer-col"><p class="footer-heading">${heading}</p><ul>${live.map((i) => html`<li><a href="${i.href}">${i.label}</a></li>`)}</ul></div>` : raw('');
  };
  const year = new Date().getFullYear();
  const s = ctx.t.shell;
  return html`<footer class="site-footer">
  <div class="container">
    <div class="footer-top">
      <div class="footer-brand">${logo('primary-horizontal', 'full-colour-reversed', 'Tobbyo')}<p>${s.footerBlurb}</p><p class="footer-line">${academy.tagline}</p></div>
      <div class="footer-grid">
        ${col(s.footerCourses, ctx.courses.map((c) => ({ label: c.short, href: ctx.link(coursePath(c)) })))}
        ${col(s.footerAcademy, [{ label: ctx.t.allCourses, href: ctx.link('/') }, { label: ctx.t.verifyCertificate, href: ctx.link('/certificate') }])}
        ${col(s.footerTobbyo, [{ label: 'tobbyo.com', href: mainLink('home') }, { label: s.aboutTobbyo, href: mainLink('about') }, { label: s.contact, href: mainLink('contact') }])}
        ${col(s.footerLegal, [{ label: s.privacy, href: mainLink('privacy') }, { label: s.terms, href: mainLink('terms') }, { label: s.cookies, href: mainLink('cookies') }])}
      </div>
    </div>
    <div class="footer-bottom">
      ${prefs(ctx)}
      <ul class="footer-meta"><li>${s.rights(year)}</li></ul>
    </div>
  </div>
</footer>`;
}

export function documentHtml(ctx: Ctx, assets: Assets): string {
  const p = ctx.page;
  const main = p.render(ctx);
  const s = ctx.t.shell;
  return html`<!doctype html>
<html lang="${LOCALE_INFO[p.locale].htmlLang}" data-page="${p.kind}"${p.kind === 'lesson' ? raw(' class="is-player"') : ''}>
<head>
<script>${raw(INLINE_SCRIPT)}</script>
${head(ctx, assets)}
<script type="module" src="${assets.js}"></script>
${p.kind === 'course' || p.kind === 'lesson' ? html`<script type="module" src="${assets.academyJs}"></script>` : ''}
${p.kind === 'exam' || p.kind === 'certificate' ? html`<script type="module" src="${assets.examJs}"></script>` : ''}
</head>
<body>
${intro()}
<a class="skip-link" href="#main">${s.skip}</a>
${BUILD_MODE === 'preview' ? html`<div class="preview-bar" role="note">${s.previewBar}${p.status !== 'published' ? html` <strong>${s.pageStatus(p.status)}</strong>` : ''}${s.unreviewed ? html` <strong>${s.unreviewed}</strong>` : ''}</div>` : s.unreviewed ? html`<div class="preview-bar" role="note">${s.unreviewed}</div>` : ''}
${p.header ? p.header(ctx) : header(ctx)}
${p.kind === 'course' || p.kind === 'lesson' ? '' : breadcrumbs(ctx)}
<main id="main" tabindex="-1">${main}</main>
${footer(ctx)}
</body>
</html>`.value;
}
