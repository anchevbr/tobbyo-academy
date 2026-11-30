import { html, raw, type SafeHtml } from '../lib/html.ts';
import type { Ctx } from './site.ts';
import { icon, a, button, logo, profileSvg } from './ui.ts';
import { academy, mainLink } from '../../config/academy.ts';
import { duration, coursePath, lessonPath, examOpen, examPath, type Course, type Lesson, type Module } from '../academy/content.ts';
import { courseThumbnail } from './course-thumbnail.ts';

/** Set by the build: where the Python runtime and the worker live (empty when the runtime is not bundled). */
export const academyAssets = { pyodide: '', worker: '' };

const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`;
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
const TEAM = 'Tobbyo engineering team';

/* ------------------------------------------------------------------ catalogue */

export function academyLanding(ctx: Ctx, courses: Course[]): SafeHtml {
  const total = courses.reduce((n, c) => n + c.minutes, 0);
  const exercises = courses.reduce((n, c) => n + count(c).exercises, 0);
  return html`<section class="ac-intro"><div class="container ac-intro-inner">
  <div class="ac-intro-text"><h1 class="ac-intro-title">Learn to build software that holds up.</h1>
  <p class="ac-intro-lead">Free, practical courses from the ${TEAM}. Every example runs in your browser: no installation, no account and no cost.</p>
  <div class="actions">${courses.length === 1 && ctx.link(coursePath(courses[0]!)) ? html`<a class="btn btn--primary" href="${ctx.link(coursePath(courses[0]!))!}">Start ${courses[0]!.short}${icon('arrow-right', 20)}</a><a class="btn btn--ghost-dark" href="#courses">Browse all courses</a>` : html`<a class="btn btn--primary" href="#courses">Browse all courses${icon('arrow-right', 20)}</a>`}</div></div>
  ${profileSvg('ac-intro-mark')}
</div>
<div class="ac-intro-facts"><div class="container"><ul>
  <li>${icon('layers', 22)}<span><strong>${plural(courses.length, 'free course')}</strong> with a certificate of completion</span></li>
  <li>${icon('calendar', 22)}<span><strong>${Math.round(total / 60)} hours</strong> of lessons, written to be done in order</span></li>
  <li>${icon('check', 22)}<span><strong>${exercises} exercises</strong> checked the moment you submit them</span></li>
  <li>${icon('lock', 22)}<span><strong>No account</strong>: your progress stays in your browser</span></li>
</ul></div></div></section>
<section class="container ac-catalogue" id="courses" aria-labelledby="cat-title">
  <header class="ac-catalogue-head"><h2 class="ac-h2" id="cat-title">All courses</h2><p class="ac-count">${plural(courses.length, 'course')}</p></header>
  <ol class="ac-results">${courses.map((c) => html`<li>${courseRow(ctx, c)}</li>`)}</ol>
</section>
<section class="container ac-principles" aria-labelledby="teach-title"><h2 class="ac-h2" id="teach-title">How we teach</h2><ul class="ac-principle-list">
  <li>${icon('terminal', 24)}<h3>Learn by doing</h3><p>Every lesson has code you can run and change, and exercises that check your work instantly.</p></li>
  <li>${icon('check', 24)}<h3>Honest about effort</h3><p>Times are realistic estimates, and nothing is skipped to make it look easy.</p></li>
  <li>${icon('lock', 24)}<h3>Private by design</h3><p>No account and no tracking. Your progress stays in your own browser.</p></li>
  <li>${icon('layers', 24)}<h3>From first principles</h3><p>We build things by hand before using libraries, so you understand what they do.</p></li>
</ul></section>`;
}

/** A course as a search-result row: thumbnail, title, summary, who made it, its facts and its price. The whole row is the link. */
export function courseRow(ctx: Ctx, c: Course): SafeHtml {
  const n = count(c);
  const href = ctx.link(coursePath(c));
  return html`<article class="ac-row">
  <div class="ac-row-media">${courseThumbnail(c)}</div>
  <div class="ac-row-body">
    <h3 class="ac-row-title">${href ? html`<a href="${href}">${c.title}</a>` : c.title}</h3>
    <p class="ac-row-summary">${c.summary}</p>
    <p class="ac-row-by">${TEAM}</p>
    ${metaList([`${Math.round(c.minutes / 60)} total hours`, plural(c.lessons.length, 'lesson'), plural(n.exercises, 'exercise'), c.level])}
    <ul class="ac-badges">${examOpen(c) ? html`<li class="ac-badge ac-badge--accent">Certificate of completion</li>` : ''}<li class="ac-badge">Runs in your browser</li>${n.avail.length < c.lessons.length ? html`<li class="ac-badge">${n.avail.length} of ${c.lessons.length} lessons available</li>` : ''}</ul>
  </div>
  <p class="ac-row-price">Free</p>
</article>`;
}

/* ------------------------------------------------------------------ course page */

function lessonIcon(l: Lesson): SafeHtml {
  return icon(l.id.startsWith('checkpoint') ? 'check' : l.exercises.length ? 'terminal' : 'layers', 16, 'icon ac-lesson-icon');
}

function moduleRow(ctx: Ctx, c: Course, m: Module, open: boolean): SafeHtml {
  const av = m.lessons.filter((l) => l.available).length;
  return html`<li class="syl-module ac-module" data-module-box>
<details${open ? raw(' open') : ''}><summary><span class="ac-chevron" aria-hidden="true"></span><span class="ac-module-title">${m.number}. ${m.title}</span>
<span class="ac-module-meta">${av === m.lessons.length ? plural(av, 'lesson') : av ? `${av} of ${m.lessons.length} lessons available` : 'Coming soon'} · ${duration(m.minutes)}</span><span class="syl-mprogress js-only" data-module-progress></span></summary>
<p class="ac-module-sum">${m.summary}</p>
<ol class="syl-lessons ac-lessons">${m.lessons.map((l) => html`<li class="syl-lesson ac-lesson syl-lesson--${l.available ? 'available' : 'soon'}" data-lesson-key="${l.moduleId}/${l.id}">${lessonIcon(l)}${l.available ? a(ctx, lessonPath(c, l), l.title) : html`<span>${l.title}</span>`}<span class="ac-lesson-time">${l.available ? `${l.minutes} min` : 'Coming soon'}</span></li>`)}</ol></details></li>`;
}

export function coursePage(ctx: Ctx, c: Course): SafeHtml {
  const n = count(c);
  const first = n.avail[0];
  const exam = examOpen(c) && ctx.link(examPath(c));
  const crumbs = ctx.page.crumbs.slice(0, -1);
  return html`<div class="academy ac-course" data-academy data-course="${c.id}" data-total="${n.avail.length}">
<section class="ac-band"><div class="container"><div class="ac-band-main">
  ${crumbs.length ? html`<nav class="ac-band-crumbs" aria-label="Breadcrumb"><ol>${crumbs.map((x) => html`<li><a href="${x.url}">${x.label}</a></li>`)}</ol></nav>` : ''}
  <h1 class="ac-band-title">${c.title}</h1>
  <p class="ac-band-lead">${c.summary}</p>
  <ul class="ac-badges ac-badges--dark"><li class="ac-badge ac-badge--accent">Free</li>${examOpen(c) ? html`<li class="ac-badge">Certificate of completion</li>` : ''}<li class="ac-badge">${c.level}</li></ul>
  <p class="ac-band-by">Created by <a href="#instructor">${TEAM}</a></p>
  ${metaList([`${duration(c.minutes)} of lessons`, plural(c.lessons.length, 'lesson'), 'English'], 'ac-meta ac-meta--dark')}
  <p class="academy-progress-line js-only" data-progress-line hidden></p>
</div></div></section>

<div class="container ac-course-body"><div class="ac-course-main">
<section class="ac-learn" aria-labelledby="learn-title"><h2 class="ac-h2" id="learn-title">What you'll learn</h2>
  <ul class="ac-learn-list">${c.outcomes.map((o) => html`<li>${icon('check', 18)}<span>${o}</span></li>`)}</ul></section>

<section class="ac-section ac-content" id="syllabus" aria-labelledby="syl-title"><h2 class="ac-h2" id="syl-title">Course content</h2>
  <div class="ac-content-bar">${metaList([plural(c.partsResolved.length, 'part'), plural(n.modules.length, 'module'), plural(c.lessons.length, 'lesson'), `${duration(c.minutes)} total length`])}
  <button type="button" class="ac-text-btn js-only" data-expand-all aria-pressed="false">Expand all modules</button></div>
  ${n.avail.length < c.lessons.length ? html`<p class="ac-note">Lessons marked <em>coming soon</em> are being written and tested.</p>` : ''}
  ${c.partsResolved.map((p) => html`<section class="ac-part" aria-labelledby="part-${p.id}"><header class="ac-part-head"><h3 class="ac-part-title" id="part-${p.id}">Part ${p.number}: ${p.title}</h3><p class="ac-part-meta">${plural(p.modules.length, 'module')} · ${duration(p.minutes)}</p></header>
  <ol class="syl-modules ac-modules">${p.modules.map((m) => moduleRow(ctx, c, m, m.number === 1))}</ol></section>`)}
  ${exam ? html`<p class="ac-exam-row">${icon('check', 18)}<span><strong>${a(ctx, examPath(c), 'Final exam')}</strong> ${c.exam!.total} questions · ${c.exam!.minutes} minutes · pass mark ${c.exam!.passPercent}%</span></p>` : ''}
</section>

${c.requirements.length ? html`<section class="ac-section" aria-labelledby="req-title"><h2 class="ac-h2" id="req-title">Requirements</h2><ul class="ac-bullets">${c.requirements.map((r) => html`<li>${r}</li>`)}</ul></section>` : ''}

<section class="ac-section" aria-labelledby="desc-title"><h2 class="ac-h2" id="desc-title">Description</h2>
  <div class="ac-prose">${c.about.map((p) => html`<p>${p}</p>`)}
  <p>The course has ${plural(c.partsResolved.length, 'part')}:</p>
  <ol class="ac-parts-list">${c.partsResolved.map((p) => html`<li><strong>${p.title}.</strong> ${p.summary}</li>`)}</ol></div>
  <h3 class="ac-h3">How each lesson works</h3>
  <ol class="ac-steps">${[['Read', 'Short explanations with plenty of examples. Every example is real Python you can edit and run.'], ['Run', 'Code runs in your browser with a real Python interpreter. Change things and see what happens.'], ['Practise', 'Exercises check your answer instantly. Hints when you are stuck, solutions when you need them.'], ['Earn', 'Collect XP, keep a streak, complete modules and, at the end, earn a certificate.']].map(([t, d]) => html`<li><h4>${t}</h4><p>${d}</p></li>`)}</ol>
</section>

<section class="ac-section" aria-labelledby="who-title"><h2 class="ac-h2" id="who-title">Who this course is for</h2><ul class="ac-bullets">${c.audience.map((x) => html`<li>${x}</li>`)}</ul></section>

<section class="ac-section" id="certificate" aria-labelledby="cert-title"><h2 class="ac-h2" id="cert-title">${c.certificate.title}</h2>
  <p class="ac-para">${c.certificate.note}</p>
  ${exam ? html`<p class="ac-para">${a(ctx, examPath(c), html`Take the final exam${icon('arrow-right', 16)}`, 'text-link')}</p>` : html`<p class="ac-para muted">The final exam opens when every part is published.</p>`}</section>

<section class="ac-section" id="instructor" aria-labelledby="inst-title"><h2 class="ac-h2" id="inst-title">Instructor</h2>
  <div class="ac-instructor"><span class="ac-instructor-mark">${logo('symbol', 'full-colour-reversed', '')}</span><div>
  <p class="ac-instructor-name">${mainLink('home') ? html`<a href="${mainLink('home')!}">${TEAM}</a>` : TEAM}</p><p class="ac-instructor-role">Tobbyo · Athens, Greece</p>
  <p class="ac-para">Tobbyo is an independent technology company. It designs, builds and runs software, SaaS platforms and AI systems for businesses that depend on them. ${academy.name} is its free school.</p></div></div></section>

<section class="ac-section academy-data js-only" aria-labelledby="data-title"><h2 class="ac-h3" id="data-title">Your progress</h2>
  <p class="ac-para">Your progress is saved only in this browser. To move it to another device, export it and import it there.</p>
  <div class="actions"><button type="button" class="btn btn--secondary btn--sm" data-export>Export progress</button><label class="btn btn--secondary btn--sm file-btn">Import progress<input type="file" accept="application/json" data-import class="sr-only"></label><button type="button" class="btn btn--ghost btn--sm" data-reset-progress>Reset progress</button></div>
  <p class="small" data-data-status role="status"></p></section>

<section class="ac-section faq-section" aria-labelledby="faq-title"><h2 class="ac-h2" id="faq-title">Frequently asked questions</h2><div class="faq">
${[['Do I need to install anything?', 'No. A real Python interpreter (Pyodide) runs inside your browser. It downloads once, then starts quickly.'], ['Do I need an account?', 'No. Your progress is stored in your browser only. Export it if you want to continue on another device.'], ['Is it really free?', examOpen(c) ? 'Yes. The course, the final exam and the certificate are all free.' : 'Yes. The course is free, and so will be the certificate of completion once the final exam opens.'], ['How long does it take?', `About ${Math.round(c.minutes / 60)} hours in total. Most people do a lesson or two a day; at an hour a day it takes about ${Math.max(1, Math.round(c.minutes / 60 / 30))} months.`], ['Is the certificate an official qualification?', 'No. It is a certificate of completion from Tobbyo Academy, awarded for passing an unsupervised online exam. It is not an accredited academic qualification.'], ['Which version of Python is used?', 'A current Python 3 release, compiled to run in the browser. Everything you learn applies to Python on your own computer.']].map(([q, ans]) => html`<details><summary><span>${q}</span>${icon('plus', 20, 'icon faq-icon')}</summary><p>${ans}</p></details>`)}
</div></section>
</div></div>

<div class="ac-enrol-rail"><div class="container ac-enrol-holder"><aside class="ac-enrol" aria-label="Start the course">
  <div class="ac-enrol-media">${courseThumbnail(c)}</div>
  <div class="ac-enrol-body">
    <p class="ac-price">Free</p>
    ${first ? html`<a class="btn btn--primary ac-enrol-cta" href="${ctx.link(lessonPath(c, first))!}" data-continue>Start the course${icon('arrow-right', 20)}</a>` : ''}
    <a class="btn btn--secondary ac-enrol-cta" href="#syllabus">See the course content</a>
    <p class="ac-enrol-note">No account needed. Your progress stays in this browser.</p>
    <h2 class="ac-enrol-h">This course includes</h2>
    <ul class="ac-includes">
      <li>${icon('calendar', 18)}${duration(c.minutes)} of lessons</li>
      <li>${icon('layers', 18)}${plural(c.lessons.length, 'lesson')} in ${plural(n.modules.length, 'module')}</li>
      <li>${icon('terminal', 18)}${n.examples} examples you can edit and run</li>
      <li>${icon('check', 18)}${n.exercises} exercises, checked instantly</li>
      ${n.quiz ? html`<li>${icon('chart', 18)}${n.quiz} quiz questions</li>` : ''}
      ${examOpen(c) ? html`<li>${icon('lock', 18)}A final exam and a free certificate</li>` : ''}
    </ul>
  </div>
</aside></div></div>
</div>`;
}

/* ------------------------------------------------------------------ lesson player */

/** The lesson player's top bar: back to the Academy, the course, and the learner's progress. */
export function playerBar(ctx: Ctx, c: Course): SafeHtml {
  const total = c.lessons.filter((l) => l.available).length;
  return html`<header class="ac-player-bar" data-header>
  <a class="ac-player-brand" href="${ctx.link('/') ?? '/'}">${logo('symbol', 'full-colour-reversed', 'Tobbyo')}<span class="brand-product">Academy</span></a>
  <span class="ac-player-sep" aria-hidden="true"></span>
  ${a(ctx, coursePath(c), c.title, 'ac-player-course')}
  <div class="ac-player-stats js-only">
    <span class="ac-player-progress"><span class="ac-ring" data-ring style="--p:0" aria-hidden="true"><svg viewBox="0 0 36 36"><circle class="ac-ring-track" cx="18" cy="18" r="15.5"/><circle class="ac-ring-fill" cx="18" cy="18" r="15.5" pathLength="100"/></svg></span>
    <span><span class="sr-only">Your progress: </span><span data-done-count>0 of ${total}</span><span class="ac-player-label"> lessons</span></span></span>
    <span class="xp-chip" data-xp-total title="Experience points">0 XP</span><span class="streak" data-streak hidden></span>
  </div>
</header>`;
}

export function lessonPage(ctx: Ctx, c: Course, l: Lesson): SafeHtml {
  const part = c.partsResolved.find((p) => p.id === l.partId)!;
  const mod = part.modules.find((m) => m.id === l.moduleId)!;
  const avail = c.lessons.filter((x) => x.available);
  const i = avail.indexOf(l); const prev = avail[i - 1]; const next = avail[i + 1];
  const n = mod.lessons.indexOf(l) + 1;
  const exam = examOpen(c) && ctx.link(examPath(c));
  return html`<div class="academy academy--lesson ac-player" data-academy data-course="${c.id}" data-lesson="${l.moduleId}/${l.id}" data-module="${l.moduleId}" data-total="${avail.length}"
  data-exercises="${l.exercises.map((e) => e.id).join(' ')}" data-quiz="${l.quizCount}" data-pyodide="${academyAssets.pyodide}" data-worker="${academyAssets.worker}" data-packages="${l.packages.join(' ')}">
<div class="ac-player-layout">
<article class="lesson ac-lesson-main">
<header class="lesson-head"><p class="ac-lesson-where">Module ${mod.number}: ${mod.title} · Lesson ${n} of ${mod.lessons.length}</p><h1 class="h1">${l.title}</h1>
<p class="lesson-meta">${icon('calendar', 16)} About ${l.minutes} minutes${l.exercises.length ? html` · ${plural(l.exercises.length, 'exercise')}` : ''}${l.quizCount ? html` · ${plural(l.quizCount, 'quiz question')}` : ''}</p>
<div class="lesson-goals"><p class="lesson-goals-title">In this lesson you will</p><ul class="ticks">${l.objectives.map((o) => html`<li>${o}</li>`)}</ul></div>
<p class="py-runtime js-only" data-runtime role="status"></p><noscript><p class="notice">Code examples are shown, but running them needs JavaScript.</p></noscript></header>
<div class="lesson-body prose">${raw(l.html)}</div>
<footer class="lesson-foot"><div class="lesson-complete js-only" data-complete-box><p data-complete-text>Finish the exercises and the quick check, then mark the lesson complete.</p><button type="button" class="btn btn--primary" data-complete>Mark lesson complete${icon('check', 20)}</button></div>
<nav class="lesson-pager" aria-label="Lessons">${prev ? html`<a class="pager-link" href="${ctx.link(lessonPath(c, prev))!}" rel="prev"><span class="pager-dir">${icon('arrow-right', 18, 'icon flip')} Previous</span><span>${prev.title}</span></a>` : html`<span></span>`}
${next ? html`<a class="pager-link pager-link--next" href="${ctx.link(lessonPath(c, next))!}" rel="next" data-next-lesson><span class="pager-dir">Next ${icon('arrow-right', 18)}</span><span>${next.title}</span></a>` : exam && avail.length === c.lessons.length ? html`<a class="pager-link pager-link--next" href="${exam}" rel="next"><span class="pager-dir">Next ${icon('arrow-right', 18)}</span><span>The final exam</span></a>` : html`<a class="pager-link pager-link--next" href="${ctx.link(coursePath(c))!}#syllabus"><span class="pager-dir">Course content ${icon('arrow-right', 18)}</span><span>More lessons are coming soon</span></a>`}</nav></footer>
</article>
<aside class="ac-sidebar" aria-labelledby="side-title">
  <h2 class="ac-sidebar-title" id="side-title">Course content</h2>
  <div class="ac-sidebar-scroll">
  ${c.partsResolved.map((p) => html`<p class="ac-side-part">Part ${p.number}: ${p.title}</p>
  ${p.modules.map((m) => html`<details class="map-module ac-side-module${m.id === mod.id ? ' is-current' : ''}" data-module-box${m.id === mod.id ? raw(' open') : ''}><summary><span class="ac-chevron" aria-hidden="true"></span><span class="ac-side-mtitle">Module ${m.number}: ${m.title}</span><span class="ac-side-mmeta">${plural(m.lessons.length, 'lesson')} · ${duration(m.minutes)}<span class="syl-mprogress js-only" data-module-progress></span></span></summary>
  <ol class="ac-side-lessons">${m.lessons.map((x, j) => html`<li class="map-lesson ac-side-lesson${x === l ? ' is-current' : ''}${x.available ? '' : ' is-soon'}" data-lesson-key="${x.moduleId}/${x.id}">${x.available
    ? html`<a href="${ctx.link(lessonPath(c, x)) ?? '#'}"${x === l ? raw(' aria-current="page"') : raw('')}><span class="ac-check" aria-hidden="true"></span><span class="ac-side-ltitle">${j + 1}. ${x.title}</span><span class="ac-side-ltime">${x.minutes} min</span></a>`
    : html`<span><span class="ac-check" aria-hidden="true"></span><span class="ac-side-ltitle">${j + 1}. ${x.title}</span><span class="ac-side-ltime">Coming soon</span></span>`}</li>`)}</ol></details>`)}`)}
  ${exam ? html`<a class="ac-side-exam" href="${exam}">${icon('check', 18)}<span>Final exam</span><span class="ac-side-ltime">${c.exam!.minutes} min</span></a>` : ''}
  </div>
</aside>
</div>
<div class="academy-toast" data-toast role="status" aria-live="polite" hidden></div></div>`;
}

const CERT_ID_PATTERN = 'TA-[0-9A-HJKMNP-TV-Za-hjkmnp-tv-z]{4}-[0-9A-HJKMNP-TV-Za-hjkmnp-tv-z]{4}-[0-9A-HJKMNP-TV-Za-hjkmnp-tv-z]{4}';

export function examPage(ctx: Ctx, c: Course): SafeHtml {
  const e = c.exam!;
  const prep = c.lessons.find((l) => l.id === 'final-exam-preparation' && l.available);
  const privacy = mainLink('privacy');
  const needed = Math.ceil((e.total * e.passPercent) / 100);
  return html`<div class="academy exam" data-exam data-course="${c.id}" data-certificate="${ctx.link('/certificate') ?? ''}">
<section class="academy-hero"><div class="container academy-hero-inner"><div>
  <p class="kicker kicker--dark">Tobbyo Academy · ${c.short}</p><h1 class="display-2">The final exam</h1>
  <p class="hero-text">${e.total} questions, ${e.minutes} minutes, pass mark ${e.passPercent}%. Pass it to earn your certificate of completion.</p></div>
  <dl class="course-stats course-stats--dark"><div><dt>Questions</dt><dd>${e.total}</dd></div><div><dt>Time</dt><dd>${e.minutes} minutes</dd></div><div><dt>Pass mark</dt><dd>${e.passPercent}% (${needed} of ${e.total})</dd></div><div><dt>Cost</dt><dd>Free</dd></div></dl>
</div></section>
<div class="container exam-wrap">
<section class="exam-intro" data-exam-intro aria-labelledby="exam-rules">
  <h2 class="h2" id="exam-rules">Before you start</h2>
  <ul class="ticks">
    <li>${e.total} multiple-choice questions drawn at random from a bank of ${e.bankSize}: ${e.draw.map((n, i) => `${n} on Part ${i + 1}`).join(', ')}. Every attempt gets a different selection.</li>
    <li>${e.minutes} minutes from the moment you start. The timer keeps running if you close the page; open this page again in the same browser to continue.</li>
    <li>The pass mark is ${e.passPercent}%: ${needed} correct answers out of ${e.total}. A question left blank counts as wrong.</li>
    <li>Open book: you may use the course and your notes.</li>
    <li>Your result shows your score overall and for each part. The correct answers are not shown, because the questions are reused.</li>
    <li>You can start the exam up to three times in 24 hours.</li>
  </ul>
  ${prep ? html`<p>New to the format? ${a(ctx, lessonPath(c, prep), 'Preparing for the final exam')} explains it and has practice questions.</p>` : ''}
  <p class="small muted">Your answers and score are stored on our server under a random attempt number, not with your name. If you pass and ask for a certificate, the name you enter is stored with it so the certificate can be verified.${privacy ? html` See the <a href="${privacy}">privacy notice</a>.` : ''}</p>
  <div class="actions js-only"><button type="button" class="btn btn--primary" data-exam-start>Start the exam${icon('arrow-right', 20)}</button></div>
  <p class="exam-status" data-exam-status role="status"></p>
  <noscript><p class="notice">The exam needs JavaScript, so it can keep time and send your answers for marking.</p></noscript>
</section>
<section class="exam-run" data-exam-run hidden aria-labelledby="exam-run-title">
  <div class="exam-bar"><h2 class="exam-bar-title" id="exam-run-title" tabindex="-1">Final exam</h2><p class="exam-answered" data-exam-answered></p><p class="exam-timer" data-exam-timer><span class="sr-only">Time left: </span><span data-exam-clock>--:--</span></p></div>
  <p class="sr-only" data-exam-announce aria-live="polite"></p>
  <form class="exam-form" data-exam-form novalidate><div data-exam-questions></div>
  <div class="exam-submit"><p class="exam-warning" data-exam-warning role="status"></p><button type="submit" class="btn btn--primary" data-exam-submit>Submit my answers</button></div></form>
</section>
<section class="exam-result" data-exam-result hidden tabindex="-1" aria-labelledby="exam-result-title"><h2 class="h2" id="exam-result-title" data-exam-result-title>Your result</h2><div class="exam-result-body" data-exam-result-body></div></section>
</div></div>`;
}

export function certificatePage(ctx: Ctx): SafeHtml {
  return html`<div class="academy cert-page" data-certificate-page>
<div class="container cert-wrap">
<header class="cert-head"><p class="kicker">Tobbyo Academy</p><h1 class="h1">Verify a certificate</h1>
  <p class="lead">Every Tobbyo Academy certificate has an ID such as TA-7K3M-Q9XD-2PWA. Enter it to see who it was issued to and for what.</p>
  <form class="cert-form" method="get" action="${ctx.page.url}" data-cert-form><div class="field"><label for="cert-id">Certificate ID</label>
  <div class="cert-form-row"><input id="cert-id" name="id" required pattern="${CERT_ID_PATTERN}" autocomplete="off" spellcheck="false" autocapitalize="characters" placeholder="TA-XXXX-XXXX-XXXX"><button type="submit" class="btn btn--primary">Verify</button></div></div></form>
  <p class="cert-status" data-cert-status role="status"></p>
  <noscript><p class="notice">Checking a certificate needs JavaScript.</p></noscript></header>
<article class="certificate" data-cert hidden aria-labelledby="cert-title">
  <div class="cert-frame">
    <p class="cert-brand"><span class="cert-mark" aria-hidden="true"></span>Tobbyo Academy</p>
    <h2 class="cert-title" id="cert-title">Certificate of completion</h2>
    <p class="cert-line">This certifies that</p>
    <p class="cert-name" data-cert-name></p>
    <p class="cert-line">passed the final exam of the course</p>
    <p class="cert-course" data-cert-course></p>
    <dl class="cert-facts"><div><dt>Date</dt><dd data-cert-date></dd></div><div><dt>Score</dt><dd data-cert-score></dd></div><div><dt>Certificate ID</dt><dd data-cert-id></dd></div></dl>
    <p class="cert-note" data-cert-note></p>
    <p class="cert-verify">Verify this certificate at <span data-cert-url></span></p>
  </div>
  <div class="actions cert-actions"><button type="button" class="btn btn--primary" data-cert-print>Print or save as PDF</button></div>
</article>
</div></div>`;
}

export function notFoundPage(ctx: Ctx): SafeHtml {
  return html`<section class="container not-found"><p class="kicker">Error 404</p><h1 class="h1">This page is not here.</h1>
  <p class="lead">The address may be mistyped, or the lesson may have moved. Every course starts from the catalogue.</p>
  <div class="actions">${button(ctx, '/', 'All courses', 'primary', true)}${ctx.link('/certificate') ? button(ctx, '/certificate', 'Verify a certificate', 'secondary') : ''}</div></section>`;
}
