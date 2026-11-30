import { html, raw, type SafeHtml } from '../lib/html.ts';
import type { Ctx } from './site.ts';
import { icon, a, button, logo, profileSvg } from './ui.ts';
import { academy, mainLink } from '../../config/academy.ts';
import { coursePath, lessonPath, examOpen, examPath, type Course, type Lesson, type Module } from '../academy/content.ts';
import { courseThumbnail } from './course-thumbnail.ts';

/** Set by the build: where the Python runtime and the worker live (empty when the runtime is not bundled). */
export const academyAssets = { pyodide: '', worker: '' };

const count = (c: Course) => {
  const avail = c.lessons.filter((l) => l.available);
  return {
    avail, modules: c.partsResolved.flatMap((p) => p.modules),
    exercises: c.lessons.reduce((n, l) => n + l.exercises.length, 0),
    quiz: c.lessons.reduce((n, l) => n + l.quizCount, 0),
    examples: c.lessons.reduce((n, l) => n + (l.html.match(/data-py-cell/g) ?? []).length, 0),
  };
};
/** The facts of a course as a row of short items (Udemy-style meta line). */
const metaList = (items: (string | false)[], cls = 'ac-meta'): SafeHtml => html`<ul class="${cls}">${items.filter(Boolean).map((i) => html`<li>${i}</li>`)}</ul>`;
/** The final exam's link: in this language when it is built here, otherwise the source-language exam (with a note). */
const examLink = (ctx: Ctx, c: Course): { href: string; elsewhere: boolean } | null => {
  if (!examOpen(c)) return null;
  const here = ctx.link(examPath(c));
  if (here) return { href: here, elsewhere: false };
  const there = ctx.sourceLink(examPath(c));
  return there ? { href: there, elsewhere: true } : null;
};

/* ------------------------------------------------------------------ catalogue */

export function academyLanding(ctx: Ctx, courses: Course[]): SafeHtml {
  const t = ctx.t; const L = t.landing;
  const total = courses.reduce((n, c) => n + c.minutes, 0);
  const exercises = courses.reduce((n, c) => n + count(c).exercises, 0);
  const icons = ['terminal', 'check', 'lock', 'layers'];
  return html`<section class="ac-intro"><div class="container ac-intro-inner">
  <div class="ac-intro-text"><h1 class="ac-intro-title">${L.title}</h1>
  <p class="ac-intro-lead">${L.lead(t.team)}</p>
  <div class="actions">${courses.length === 1 && ctx.link(coursePath(courses[0]!)) ? html`<a class="btn btn--primary" href="${ctx.link(coursePath(courses[0]!))!}">${L.start(courses[0]!.short)}${icon('arrow-right', 20)}</a><a class="btn btn--ghost-dark" href="#courses">${L.browse}</a>` : html`<a class="btn btn--primary" href="#courses">${L.browse}${icon('arrow-right', 20)}</a>`}</div></div>
  ${profileSvg('ac-intro-mark')}
</div>
<div class="ac-intro-facts"><div class="container"><ul>
  <li>${icon('layers', 22)}<span><strong>${L.factCourses(courses.length)}</strong> ${L.factCoursesRest}</span></li>
  <li>${icon('calendar', 22)}<span><strong>${L.factHours(Math.round(total / 60))}</strong> ${L.factHoursRest}</span></li>
  <li>${icon('check', 22)}<span><strong>${L.factExercises(exercises)}</strong> ${L.factExercisesRest}</span></li>
  <li>${icon('lock', 22)}<span><strong>${L.factAccount}</strong>${L.factAccountRest}</span></li>
</ul></div></div></section>
<section class="container ac-catalogue" id="courses" aria-labelledby="cat-title">
  <header class="ac-catalogue-head"><h2 class="ac-h2" id="cat-title">${t.allCourses}</h2><p class="ac-count">${t.courses(courses.length)}</p></header>
  <ol class="ac-results">${courses.map((c) => html`<li>${courseRow(ctx, c)}</li>`)}</ol>
</section>
<section class="container ac-principles" aria-labelledby="teach-title"><h2 class="ac-h2" id="teach-title">${L.howWeTeach}</h2><ul class="ac-principle-list">
  ${L.principles.map(([h, p], i) => html`<li>${icon(icons[i]!, 24)}<h3>${h}</h3><p>${p}</p></li>`)}
</ul></section>`;
}

/** A course as a search-result row: thumbnail, title, summary, who made it, its facts and its price. The whole row is the link. */
export function courseRow(ctx: Ctx, c: Course): SafeHtml {
  const t = ctx.t;
  const n = count(c);
  const href = ctx.link(coursePath(c));
  return html`<article class="ac-row">
  <div class="ac-row-media">${courseThumbnail(c)}</div>
  <div class="ac-row-body">
    <h3 class="ac-row-title">${href ? html`<a href="${href}">${c.title}</a>` : c.title}</h3>
    <p class="ac-row-summary">${c.summary}</p>
    <p class="ac-row-by">${t.team}</p>
    ${metaList([t.row.totalHours(Math.round(c.minutes / 60)), t.lessons(c.lessons.length), t.exercises(n.exercises), c.level])}
    <ul class="ac-badges">${examOpen(c) ? html`<li class="ac-badge ac-badge--accent">${t.certificateOfCompletion}</li>` : ''}<li class="ac-badge">${t.runsInBrowser}</li>${n.avail.length < c.lessons.length ? html`<li class="ac-badge">${t.ofAvailable(n.avail.length, c.lessons.length)}</li>` : ''}</ul>
  </div>
  <p class="ac-row-price">${t.free}</p>
</article>`;
}

/* ------------------------------------------------------------------ course page */

function lessonIcon(l: Lesson): SafeHtml {
  return icon(l.id.startsWith('checkpoint') ? 'check' : l.exercises.length ? 'terminal' : 'layers', 16, 'icon ac-lesson-icon');
}

function moduleRow(ctx: Ctx, c: Course, m: Module, open: boolean): SafeHtml {
  const t = ctx.t;
  const av = m.lessons.filter((l) => l.available).length;
  return html`<li class="syl-module ac-module" data-module-box>
<details${open ? raw(' open') : ''}><summary><span class="ac-chevron" aria-hidden="true"></span><span class="ac-module-title">${m.number}. ${m.title}</span>
<span class="ac-module-meta">${av === m.lessons.length ? t.lessons(av) : av ? t.ofAvailable(av, m.lessons.length) : t.comingSoon} · ${t.duration(m.minutes)}</span><span class="syl-mprogress js-only" data-module-progress></span></summary>
<p class="ac-module-sum">${m.summary}</p>
<ol class="syl-lessons ac-lessons">${m.lessons.map((l) => html`<li class="syl-lesson ac-lesson syl-lesson--${l.available ? 'available' : 'soon'}" data-lesson-key="${l.moduleId}/${l.id}">${lessonIcon(l)}${l.available ? a(ctx, lessonPath(c, l), l.title) : html`<span>${l.title}</span>`}<span class="ac-lesson-time">${l.available ? t.minutes(l.minutes) : t.comingSoon}</span></li>`)}</ol></details></li>`;
}

export function coursePage(ctx: Ctx, c: Course): SafeHtml {
  const t = ctx.t; const C = t.course;
  const n = count(c);
  const first = n.avail[0];
  const ex = examLink(ctx, c);
  const crumbs = ctx.page.crumbs.slice(0, -1);
  const examAnchor = (label: string | SafeHtml, cls = '') => (ex ? html`<a href="${ex.href}"${cls ? raw(` class="${cls}"`) : raw('')}${ex.elsewhere ? raw(' hreflang="en" lang="en"') : raw('')}>${label}</a>` : label);
  return html`<div class="academy ac-course" data-academy data-course="${c.id}" data-total="${n.avail.length}">
<section class="ac-band"><div class="container"><div class="ac-band-main">
  ${crumbs.length ? html`<nav class="ac-band-crumbs" aria-label="Breadcrumb"><ol>${crumbs.map((x) => html`<li><a href="${x.url}">${x.label}</a></li>`)}</ol></nav>` : ''}
  <h1 class="ac-band-title">${c.title}</h1>
  <p class="ac-band-lead">${c.summary}</p>
  <ul class="ac-badges ac-badges--dark"><li class="ac-badge ac-badge--accent">${t.free}</li>${examOpen(c) ? html`<li class="ac-badge">${t.certificateOfCompletion}</li>` : ''}<li class="ac-badge">${c.level}</li></ul>
  <p class="ac-band-by">${C.createdBy} <a href="#instructor">${t.team}</a></p>
  ${metaList([C.ofLessons(t.duration(c.minutes)), t.lessons(c.lessons.length), C.languageName], 'ac-meta ac-meta--dark')}
  <p class="academy-progress-line js-only" data-progress-line hidden></p>
</div></div></section>

<div class="container ac-course-body"><div class="ac-course-main">
<section class="ac-learn" aria-labelledby="learn-title"><h2 class="ac-h2" id="learn-title">${C.learn}</h2>
  <ul class="ac-learn-list">${c.outcomes.map((o) => html`<li>${icon('check', 18)}<span>${o}</span></li>`)}</ul></section>

<section class="ac-section ac-content" id="syllabus" aria-labelledby="syl-title"><h2 class="ac-h2" id="syl-title">${t.courseContent}</h2>
  <div class="ac-content-bar">${metaList([t.parts(c.partsResolved.length), t.modules(n.modules.length), t.lessons(c.lessons.length), C.totalLength(t.duration(c.minutes))])}
  <button type="button" class="ac-text-btn js-only" data-expand-all aria-pressed="false">${C.expandAll}</button></div>
  ${n.avail.length < c.lessons.length ? html`<p class="ac-note">${raw(C.soonNote)}</p>` : ''}
  ${c.partsResolved.map((p) => html`<section class="ac-part" aria-labelledby="part-${p.id}"><header class="ac-part-head"><h3 class="ac-part-title" id="part-${p.id}">${t.partTitle(p.number, p.title)}</h3><p class="ac-part-meta">${t.modules(p.modules.length)} · ${t.duration(p.minutes)}</p></header>
  <ol class="syl-modules ac-modules">${p.modules.map((m) => moduleRow(ctx, c, m, m.number === 1))}</ol></section>`)}
  ${ex ? html`<p class="ac-exam-row">${icon('check', 18)}<span><strong>${examAnchor(t.finalExam)}</strong> ${C.examFacts(c.exam!.total, c.exam!.minutes, c.exam!.passPercent)}${ex.elsewhere ? html` · ${C.examInSource}` : ''}</span></p>` : ''}
</section>

${c.requirements.length ? html`<section class="ac-section" aria-labelledby="req-title"><h2 class="ac-h2" id="req-title">${C.requirements}</h2><ul class="ac-bullets">${c.requirements.map((r) => html`<li>${r}</li>`)}</ul></section>` : ''}

<section class="ac-section" aria-labelledby="desc-title"><h2 class="ac-h2" id="desc-title">${C.description}</h2>
  <div class="ac-prose">${c.about.map((p) => html`<p>${p}</p>`)}
  <p>${C.hasParts(t.parts(c.partsResolved.length))}</p>
  <ol class="ac-parts-list">${c.partsResolved.map((p) => html`<li><strong>${p.title}.</strong> ${p.summary}</li>`)}</ol></div>
  <h3 class="ac-h3">${C.howLessonsWork}</h3>
  <ol class="ac-steps">${C.steps.map(([h, d]) => html`<li><h4>${h}</h4><p>${d}</p></li>`)}</ol>
</section>

<section class="ac-section" aria-labelledby="who-title"><h2 class="ac-h2" id="who-title">${C.whoFor}</h2><ul class="ac-bullets">${c.audience.map((x) => html`<li>${x}</li>`)}</ul></section>

<section class="ac-section" id="certificate" aria-labelledby="cert-title"><h2 class="ac-h2" id="cert-title">${c.certificate.title}</h2>
  <p class="ac-para">${c.certificate.note}</p>
  ${ex ? html`<p class="ac-para">${examAnchor(html`${C.takeExam}${icon('arrow-right', 16)}`, 'text-link')}${ex.elsewhere ? html` <span class="muted">${C.examInSource}</span>` : ''}</p>` : html`<p class="ac-para muted">${C.examLater}</p>`}</section>

<section class="ac-section" id="instructor" aria-labelledby="inst-title"><h2 class="ac-h2" id="inst-title">${C.instructor}</h2>
  <div class="ac-instructor"><span class="ac-instructor-mark">${logo('symbol', 'full-colour-reversed', '')}</span><div>
  <p class="ac-instructor-name">${mainLink('home') ? html`<a href="${mainLink('home')!}">${t.team}</a>` : t.team}</p><p class="ac-instructor-role">${C.instructorPlace}</p>
  <p class="ac-para">${C.instructorBio(academy.name)}</p></div></div></section>

<section class="ac-section academy-data js-only" aria-labelledby="data-title"><h2 class="ac-h3" id="data-title">${C.progress}</h2>
  <p class="ac-para">${C.progressText}</p>
  <div class="actions"><button type="button" class="btn btn--secondary btn--sm" data-export>${C.exportProgress}</button><label class="btn btn--secondary btn--sm file-btn">${C.importProgress}<input type="file" accept="application/json" data-import class="sr-only"></label><button type="button" class="btn btn--ghost btn--sm" data-reset-progress>${C.resetProgress}</button></div>
  <p class="small" data-data-status role="status"></p></section>

<section class="ac-section faq-section" aria-labelledby="faq-title"><h2 class="ac-h2" id="faq-title">${C.faq}</h2><div class="faq">
${C.faqItems(examOpen(c), Math.round(c.minutes / 60), Math.max(1, Math.round(c.minutes / 60 / 30))).map(([q, ans]) => html`<details><summary><span>${q}</span>${icon('plus', 20, 'icon faq-icon')}</summary><p>${ans}</p></details>`)}
</div></section>
</div></div>

<div class="ac-enrol-rail"><div class="container ac-enrol-holder"><aside class="ac-enrol" aria-label="${C.enrolLabel}">
  <div class="ac-enrol-media">${courseThumbnail(c)}</div>
  <div class="ac-enrol-body">
    <p class="ac-price">${t.free}</p>
    ${first ? html`<a class="btn btn--primary ac-enrol-cta" href="${ctx.link(lessonPath(c, first))!}" data-continue>${C.start}${icon('arrow-right', 20)}</a>` : ''}
    <a class="btn btn--secondary ac-enrol-cta" href="#syllabus">${C.seeContent}</a>
    <p class="ac-enrol-note">${C.enrolNote}</p>
    <h2 class="ac-enrol-h">${C.includes}</h2>
    <ul class="ac-includes">
      <li>${icon('calendar', 18)}${C.ofLessons(t.duration(c.minutes))}</li>
      <li>${icon('layers', 18)}${C.lessonsInModules(t.lessons(c.lessons.length), t.modules(n.modules.length))}</li>
      <li>${icon('terminal', 18)}${C.examples(n.examples)}</li>
      <li>${icon('check', 18)}${C.exercisesChecked(n.exercises)}</li>
      ${n.quiz ? html`<li>${icon('chart', 18)}${C.quiz(n.quiz)}</li>` : ''}
      ${examOpen(c) ? html`<li>${icon('lock', 18)}${C.examAndCertificate}</li>` : ''}
    </ul>
  </div>
</aside></div></div>
</div>`;
}

/* ------------------------------------------------------------------ lesson player */

/** The lesson player's top bar: back to the Academy, the course, and the learner's progress. */
export function playerBar(ctx: Ctx, c: Course): SafeHtml {
  const P = ctx.t.player;
  const total = c.lessons.filter((l) => l.available).length;
  return html`<header class="ac-player-bar" data-header>
  <a class="ac-player-brand" href="${ctx.link('/') ?? '/'}">${logo('symbol', 'full-colour-reversed', 'Tobbyo')}<span class="brand-product">Academy</span></a>
  <span class="ac-player-sep" aria-hidden="true"></span>
  ${a(ctx, coursePath(c), c.title, 'ac-player-course')}
  <div class="ac-player-stats js-only">
    <span class="ac-player-progress"><span class="ac-ring" data-ring style="--p:0" aria-hidden="true"><svg viewBox="0 0 36 36"><circle class="ac-ring-track" cx="18" cy="18" r="15.5"/><circle class="ac-ring-fill" cx="18" cy="18" r="15.5" pathLength="100"/></svg></span>
    <span><span class="sr-only">${P.yourProgress}</span><span data-done-count>${P.doneCount(0, total)}</span><span class="ac-player-label">${P.lessonsWord}</span></span></span>
    <span class="xp-chip" data-xp-total title="${P.xpTitle}">0 XP</span><span class="streak" data-streak hidden></span>
  </div>
</header>`;
}

export function lessonPage(ctx: Ctx, c: Course, l: Lesson): SafeHtml {
  const part = c.partsResolved.find((p) => p.id === l.partId)!;
  const mod = part.modules.find((m) => m.id === l.moduleId)!;
  const avail = c.lessons.filter((x) => x.available);
  const i = avail.indexOf(l); const prev = avail[i - 1]; const next = avail[i + 1];
  const n = mod.lessons.indexOf(l) + 1;
  const t = ctx.t; const P = t.player;
  const ex = examLink(ctx, c);
  return html`<div class="academy academy--lesson ac-player" data-academy data-course="${c.id}" data-lesson="${l.moduleId}/${l.id}" data-module="${l.moduleId}" data-total="${avail.length}"
  data-exercises="${l.exercises.map((e) => e.id).join(' ')}" data-quiz="${l.quizCount}" data-pyodide="${academyAssets.pyodide}" data-worker="${academyAssets.worker}" data-packages="${l.packages.join(' ')}">
<div class="ac-player-layout">
<article class="lesson ac-lesson-main">
<header class="lesson-head"><p class="ac-lesson-where">${P.where(t.moduleTitle(mod.number, mod.title), n, mod.lessons.length)}</p><h1 class="h1">${l.title}</h1>
<p class="lesson-meta">${icon('calendar', 16)} ${P.about(l.minutes)}${l.exercises.length ? html` · ${t.exercises(l.exercises.length)}` : ''}${l.quizCount ? html` · ${t.quizQuestions(l.quizCount)}` : ''}</p>
<div class="lesson-goals"><p class="lesson-goals-title">${P.goals}</p><ul class="ticks">${l.objectives.map((o) => html`<li>${o}</li>`)}</ul></div>
<p class="py-runtime js-only" data-runtime role="status"></p><noscript><p class="notice">${P.noscript}</p></noscript></header>
<div class="lesson-body prose">${raw(l.html)}</div>
<footer class="lesson-foot"><div class="lesson-complete js-only" data-complete-box><p data-complete-text>${P.finishText}</p><button type="button" class="btn btn--primary" data-complete>${P.markComplete}${icon('check', 20)}</button></div>
<nav class="lesson-pager" aria-label="${P.pager}">${prev ? html`<a class="pager-link" href="${ctx.link(lessonPath(c, prev))!}" rel="prev"><span class="pager-dir">${icon('arrow-right', 18, 'icon flip')} ${P.previous}</span><span>${prev.title}</span></a>` : html`<span></span>`}
${next ? html`<a class="pager-link pager-link--next" href="${ctx.link(lessonPath(c, next))!}" rel="next" data-next-lesson><span class="pager-dir">${P.next} ${icon('arrow-right', 18)}</span><span>${next.title}</span></a>` : ex && avail.length === c.lessons.length ? html`<a class="pager-link pager-link--next" href="${ex.href}" rel="next"><span class="pager-dir">${P.next} ${icon('arrow-right', 18)}</span><span>${P.theExam}</span></a>` : html`<a class="pager-link pager-link--next" href="${ctx.link(coursePath(c))!}#syllabus"><span class="pager-dir">${t.courseContent} ${icon('arrow-right', 18)}</span><span>${P.moreSoon}</span></a>`}</nav></footer>
</article>
<aside class="ac-sidebar" aria-labelledby="side-title">
  <h2 class="ac-sidebar-title" id="side-title">${t.courseContent}</h2>
  <div class="ac-sidebar-scroll">
  ${c.partsResolved.map((p) => html`<p class="ac-side-part">${t.partTitle(p.number, p.title)}</p>
  ${p.modules.map((m) => html`<details class="map-module ac-side-module${m.id === mod.id ? ' is-current' : ''}" data-module-box${m.id === mod.id ? raw(' open') : ''}><summary><span class="ac-chevron" aria-hidden="true"></span><span class="ac-side-mtitle">${t.moduleTitle(m.number, m.title)}</span><span class="ac-side-mmeta">${t.lessons(m.lessons.length)} · ${t.duration(m.minutes)}<span class="syl-mprogress js-only" data-module-progress></span></span></summary>
  <ol class="ac-side-lessons">${m.lessons.map((x, j) => html`<li class="map-lesson ac-side-lesson${x === l ? ' is-current' : ''}${x.available ? '' : ' is-soon'}" data-lesson-key="${x.moduleId}/${x.id}">${x.available
    ? html`<a href="${ctx.link(lessonPath(c, x)) ?? '#'}"${x === l ? raw(' aria-current="page"') : raw('')}><span class="ac-check" aria-hidden="true"></span><span class="ac-side-ltitle">${j + 1}. ${x.title}</span><span class="ac-side-ltime">${t.minutes(x.minutes)}</span></a>`
    : html`<span><span class="ac-check" aria-hidden="true"></span><span class="ac-side-ltitle">${j + 1}. ${x.title}</span><span class="ac-side-ltime">${t.comingSoon}</span></span>`}</li>`)}</ol></details>`)}`)}
  ${ex ? html`<a class="ac-side-exam" href="${ex.href}">${icon('check', 18)}<span>${t.finalExam}</span><span class="ac-side-ltime">${t.minutes(c.exam!.minutes)}</span></a>` : ''}
  </div>
</aside>
</div>
<div class="academy-toast" data-toast role="status" aria-live="polite" hidden></div></div>`;
}

const CERT_ID_PATTERN = 'TA-[0-9A-HJKMNP-TV-Za-hjkmnp-tv-z]{4}-[0-9A-HJKMNP-TV-Za-hjkmnp-tv-z]{4}-[0-9A-HJKMNP-TV-Za-hjkmnp-tv-z]{4}';

export function examPage(ctx: Ctx, c: Course): SafeHtml {
  const t = ctx.t; const E = t.exam;
  const e = c.exam!;
  const prep = c.lessons.find((l) => l.id === 'final-exam-preparation' && l.available);
  const privacy = mainLink('privacy');
  const needed = Math.ceil((e.total * e.passPercent) / 100);
  return html`<div class="academy exam" data-exam data-course="${c.id}" data-certificate="${ctx.link('/certificate') ?? ''}">
<section class="academy-hero"><div class="container academy-hero-inner"><div>
  <p class="kicker kicker--dark">Tobbyo Academy · ${c.short}</p><h1 class="display-2">${E.title}</h1>
  <p class="hero-text">${E.hero(e.total, e.minutes, e.passPercent)}</p></div>
  <dl class="course-stats course-stats--dark"><div><dt>${E.questions}</dt><dd>${e.total}</dd></div><div><dt>${E.time}</dt><dd>${E.minutesLong(e.minutes)}</dd></div><div><dt>${E.passMark}</dt><dd>${E.passMarkValue(e.passPercent, needed, e.total)}</dd></div><div><dt>${E.cost}</dt><dd>${t.free}</dd></div></dl>
</div></section>
<div class="container exam-wrap">
<section class="exam-intro" data-exam-intro aria-labelledby="exam-rules">
  <h2 class="h2" id="exam-rules">${E.before}</h2>
  <ul class="ticks">${E.rules(e.total, e.bankSize, e.draw, e.minutes, e.passPercent, needed).map((r) => html`
    <li>${r}</li>`)}
  </ul>
  ${prep ? html`<p>${E.prepBefore}${a(ctx, lessonPath(c, prep), E.prepLink)}${E.prepAfter}</p>` : ''}
  <p class="small muted">${E.privacy}${privacy ? html` ${E.privacySee} <a href="${privacy}">${E.privacyLink}</a>.` : ''}</p>
  <div class="actions js-only"><button type="button" class="btn btn--primary" data-exam-start>${E.start}${icon('arrow-right', 20)}</button></div>
  <p class="exam-status" data-exam-status role="status"></p>
  <noscript><p class="notice">${E.noscript}</p></noscript>
</section>
<section class="exam-run" data-exam-run hidden aria-labelledby="exam-run-title">
  <div class="exam-bar"><h2 class="exam-bar-title" id="exam-run-title" tabindex="-1">${t.finalExam}</h2><p class="exam-answered" data-exam-answered></p><p class="exam-timer" data-exam-timer><span class="sr-only">${E.timeLeft}</span><span data-exam-clock>--:--</span></p></div>
  <p class="sr-only" data-exam-announce aria-live="polite"></p>
  <form class="exam-form" data-exam-form novalidate><div data-exam-questions></div>
  <div class="exam-submit"><p class="exam-warning" data-exam-warning role="status"></p><button type="submit" class="btn btn--primary" data-exam-submit>${E.submit}</button></div></form>
</section>
<section class="exam-result" data-exam-result hidden tabindex="-1" aria-labelledby="exam-result-title"><h2 class="h2" id="exam-result-title" data-exam-result-title>${E.result}</h2><div class="exam-result-body" data-exam-result-body></div></section>
</div></div>`;
}

export function certificatePage(ctx: Ctx): SafeHtml {
  const t = ctx.t; const Z = t.certificate;
  return html`<div class="academy cert-page" data-certificate-page>
<div class="container cert-wrap">
<header class="cert-head"><p class="kicker">Tobbyo Academy</p><h1 class="h1">${t.verifyCertificate}</h1>
  <p class="lead">${Z.lead}</p>
  <form class="cert-form" method="get" action="${ctx.page.url}" data-cert-form><div class="field"><label for="cert-id">${Z.idLabel}</label>
  <div class="cert-form-row"><input id="cert-id" name="id" required pattern="${CERT_ID_PATTERN}" autocomplete="off" spellcheck="false" autocapitalize="characters" placeholder="TA-XXXX-XXXX-XXXX"><button type="submit" class="btn btn--primary">${Z.verify}</button></div></div></form>
  <p class="cert-status" data-cert-status role="status"></p>
  <noscript><p class="notice">${Z.noscript}</p></noscript></header>
<article class="certificate" data-cert hidden aria-labelledby="cert-title">
  <div class="cert-frame">
    <p class="cert-brand"><span class="cert-mark" aria-hidden="true"></span>Tobbyo Academy</p>
    <h2 class="cert-title" id="cert-title">${Z.title}</h2>
    <p class="cert-line">${Z.certifies}</p>
    <p class="cert-name" data-cert-name></p>
    <p class="cert-line">${Z.passed}</p>
    <p class="cert-course" data-cert-course></p>
    <dl class="cert-facts"><div><dt>${Z.date}</dt><dd data-cert-date></dd></div><div><dt>${Z.score}</dt><dd data-cert-score></dd></div><div><dt>${Z.idLabel}</dt><dd data-cert-id></dd></div></dl>
    <p class="cert-note" data-cert-note></p>
    <p class="cert-verify">${Z.verifyAt} <span data-cert-url></span></p>
  </div>
  <div class="actions cert-actions"><button type="button" class="btn btn--primary" data-cert-print>${Z.print}</button></div>
</article>
</div></div>`;
}

export function notFoundPage(ctx: Ctx): SafeHtml {
  const t = ctx.t; const N = t.notFound;
  return html`<section class="container not-found"><p class="kicker">${N.kicker}</p><h1 class="h1">${N.heading}</h1>
  <p class="lead">${N.lead}</p>
  <div class="actions">${button(ctx, '/', t.allCourses, 'primary', true)}${ctx.link('/certificate') ? button(ctx, '/certificate', t.verifyCertificate, 'secondary') : ''}</div></section>`;
}
