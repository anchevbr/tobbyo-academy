import { html, raw, type SafeHtml } from '../lib/html.ts';
import type { Ctx } from './site.ts';
import { icon, a, button, profileSvg } from './ui.ts';
import { mainLink } from '../../config/academy.ts';
import { hours, coursePath, lessonPath, examOpen, examPath, type Course, type Lesson } from '../academy/content.ts';
import { courseThumbnail } from './course-thumbnail.ts';

/** Set by the build: where the Python runtime and the worker live (empty when the runtime is not bundled). */
export const academyAssets = { pyodide: '', worker: '' };

const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`;
function stationState(l: Lesson): string { return l.available ? 'available' : 'soon'; }

export function academyLanding(ctx: Ctx, courses: Course[]): SafeHtml {
  return html`<section class="academy-hero"><div class="container academy-hero-inner">
  <div><p class="kicker kicker--dark">Tobbyo Academy</p><h1 class="display-2">Learn to build software that holds up.</h1>
  <p class="hero-text">Free, practical courses from the Tobbyo engineering team. Every example runs in your browser. No installation, no account and no cost.</p></div>
  ${profileSvg('academy-hero-profile')}</div></section>
<div class="container academy-courses">${courses.map((c) => courseCard(ctx, c))}</div>
<section class="container academy-principles"><h2 class="h2">How we teach</h2><ul class="capability-grid">
  <li>${icon('terminal', 20)}<span><strong>Learn by doing.</strong> Every lesson has code you can run and change, and exercises that check your work instantly.</span></li>
  <li>${icon('check', 20)}<span><strong>Honest about effort.</strong> Times are realistic estimates, and nothing is skipped to make it look easy.</span></li>
  <li>${icon('lock', 20)}<span><strong>Private by design.</strong> No account and no tracking. Your progress stays in your own browser.</span></li>
  <li>${icon('layers', 20)}<span><strong>From first principles.</strong> We build things by hand before using libraries, so you understand what they do.</span></li>
</ul></section>`;
}

/** A course as a card with its thumbnail, on the catalogue page. */
export function courseCard(ctx: Ctx, c: Course, headingLevel: 2 | 3 = 2): SafeHtml {
  const lessons = c.lessons.length; const avail = c.lessons.filter((l) => l.available).length;
  const exercises = c.lessons.reduce((n, l) => n + l.exercises.length, 0);
  const h = headingLevel === 2 ? html`<h2 class="h2">${a(ctx, coursePath(c), c.title)}</h2>` : html`<h3 class="h3 course-card-title">${a(ctx, coursePath(c), c.title)}</h3>`;
  return html`<article class="course-card"><div class="course-card-media">${courseThumbnail(c)}</div><div class="course-card-body"><p class="kicker">Free course · ${c.level}</p>
  ${h}<p class="lead">${c.summary}</p>
  <dl class="course-stats"><div><dt>Learning time</dt><dd>About ${Math.round(c.minutes / 60)} hours</dd></div><div><dt>Lessons</dt><dd>${lessons}</dd></div>${avail < lessons ? html`<div><dt>Available now</dt><dd>${avail} of ${lessons}</dd></div>` : html`<div><dt>Exercises</dt><dd>${exercises}</dd></div>`}<div><dt>Certificate</dt><dd>${examOpen(c) ? 'Free, after the final exam' : 'After the final exam'}</dd></div></dl>
  ${button(ctx, coursePath(c), 'View the course', 'primary', true)}</div></article>`;
}

export function coursePage(ctx: Ctx, c: Course): SafeHtml {
  const first = c.lessons.find((l) => l.available);
  const avail = c.lessons.filter((l) => l.available);
  const modules = c.partsResolved.flatMap((p) => p.modules);
  return html`<div class="academy" data-academy data-course="${c.id}" data-total="${avail.length}">
<section class="academy-hero"><div class="container academy-hero-inner">
  <div><p class="kicker kicker--dark">Tobbyo Academy · Free course</p><h1 class="display-2">${c.title}</h1><p class="hero-text">${c.summary}</p>
  <div class="actions">${first ? html`<a class="btn btn--primary" href="${ctx.link(lessonPath(c, first))!}" data-continue>Start the course${icon('arrow-right', 20)}</a>` : ''}<a class="btn btn--ghost-dark" href="#syllabus">See the syllabus</a></div>
  <p class="academy-progress-line js-only" data-progress-line hidden></p></div>
  <dl class="course-stats course-stats--dark"><div><dt>Learning time</dt><dd>≈ ${Math.round(c.minutes / 60)} hours</dd></div><div><dt>Structure</dt><dd>${c.partsResolved.length} parts · ${modules.length} modules</dd></div><div><dt>Lessons</dt><dd>${c.lessons.length}</dd></div><div><dt>Level</dt><dd>${c.level}</dd></div><div><dt>Cost</dt><dd>Free</dd></div>${avail.length < c.lessons.length ? html`<div><dt>Available now</dt><dd>${hours(c.availableMinutes)} · ${avail.length} lessons</dd></div>` : html`<div><dt>Exercises</dt><dd>${c.lessons.reduce((n, l) => n + l.exercises.length, 0)}</dd></div>`}</dl>
</div></section>

<section class="container academy-how"><h2 class="h2">How it works</h2><ol class="process-rail process-rail--4">
${[['Read', 'Short explanations with plenty of examples. Every example is real Python you can edit and run.'], ['Run', 'Code runs in your browser with a real Python interpreter. Change things and see what happens.'], ['Practise', 'Exercises check your answer instantly. Hints when you are stuck, solutions when you need them.'], ['Earn', 'Collect XP, keep a streak, complete modules and, at the end, earn a certificate.']].map(([t, d], i) => html`<li class="station is-in" style="--i:${i}"><span class="station-block" aria-hidden="true"></span><span class="station-no">${String(i + 1).padStart(2, '0')}</span><h3>${t}</h3><p>${d}</p></li>`)}
</ol></section>

<section class="container syllabus" id="syllabus" aria-labelledby="syl-title"><header class="section-head section-head--split"><div><p class="kicker">Syllabus</p><h2 class="h2" id="syl-title">The whole route, station by station.</h2></div><p class="lead">${avail.length < c.lessons.length ? html`Lessons marked <em>coming soon</em> are being written and tested. ` : ''}Times are estimates for reading, running the examples and doing the exercises.</p></header>
${c.partsResolved.map((p) => html`<section class="syl-part"><header class="syl-part-head"><p class="syl-part-no">Part ${p.number}</p><h3 class="h3">${p.title}</h3><p class="syl-part-meta">${hours(p.minutes)} · ${plural(p.modules.length, 'module')}</p><p class="syl-part-sum">${p.summary}</p></header>
<ol class="syl-modules">${p.modules.map((m) => { const av = m.lessons.filter((l) => l.available).length; return html`<li class="syl-module" data-module="${m.id}">
<details${m.number === 1 ? raw(' open') : ''}><summary><span class="syl-station" aria-hidden="true"></span><span class="syl-mno">${String(m.number).padStart(2, '0')}</span><span class="syl-mtitle">${m.title}</span><span class="syl-mmeta">${hours(m.minutes)} · ${av === m.lessons.length ? plural(av, 'lesson') : av ? `${av}/${m.lessons.length} lessons available` : 'coming soon'}</span><span class="syl-mprogress js-only" data-module-progress></span></summary>
<p class="syl-msum">${m.summary}</p><ol class="syl-lessons">${m.lessons.map((l) => html`<li class="syl-lesson syl-lesson--${stationState(l)}" data-lesson-key="${l.moduleId}/${l.id}">${l.available ? a(ctx, lessonPath(c, l), l.title) : html`<span>${l.title}</span>`}<span class="syl-lmeta">${l.available ? `${l.minutes} min` : 'Coming soon'}</span></li>`)}</ol></details></li>`; })}</ol></section>`)}
</section>

<section class="container split academy-outcomes"><div><h2 class="h2">What you will be able to do</h2><ul class="ticks">${c.outcomes.map((o) => html`<li>${o}</li>`)}</ul></div>
<div><h2 class="h3">Who it is for</h2><ul class="ticks">${c.audience.map((o) => html`<li>${o}</li>`)}</ul>
<div class="value-panel certificate-panel"><h2 class="h3">${c.certificate.title}</h2><p>${c.certificate.note}</p>${examOpen(c) && ctx.link(examPath(c)) ? html`<p>${a(ctx, examPath(c), html`Take the final exam${icon('arrow-right', 16)}`, 'text-link')}</p>` : html`<p class="small muted">The final exam opens when all three parts are published.</p>`}</div></div></section>

<section class="container academy-data js-only" aria-labelledby="data-title"><h2 class="h3" id="data-title">Your progress</h2>
<p>Your progress is saved only in this browser. To move it to another device, export it and import it there.</p>
<div class="actions"><button type="button" class="btn btn--secondary btn--sm" data-export>Export progress</button><label class="btn btn--secondary btn--sm file-btn">Import progress<input type="file" accept="application/json" data-import class="sr-only"></label><button type="button" class="btn btn--ghost btn--sm" data-reset-progress>Reset progress</button></div>
<p class="small" data-data-status role="status"></p></section>

<section class="container faq-section"><h2 class="h2">Questions</h2><div class="faq">
${[['Do I need to install anything?', 'No. A real Python interpreter (Pyodide) runs inside your browser. It downloads once, then starts quickly.'], ['Do I need an account?', 'No. Your progress is stored in your browser only. Export it if you want to continue on another device.'], ['Is it really free?', examOpen(c) ? 'Yes. The course, the final exam and the certificate are all free.' : 'Yes. The course is free, and so will be the certificate of completion once the final exam opens.'], ['How long does it take?', `About ${Math.round(c.minutes / 60)} hours in total. Most people do a lesson or two a day; at an hour a day it takes about two months.`], ['Is the certificate an official qualification?', 'No. It is a certificate of completion from Tobbyo Academy, awarded for passing an unsupervised online exam. It is not an accredited academic qualification.'], ['Which version of Python is used?', 'A current Python 3 release, compiled to run in the browser. Everything you learn applies to Python on your own computer.']].map(([q, ans]) => html`<details><summary><span>${q}</span>${icon('plus', 20, 'icon faq-icon')}</summary><p>${ans}</p></details>`)}
</div></section></div>`;
}

export function lessonPage(ctx: Ctx, c: Course, l: Lesson): SafeHtml {
  const part = c.partsResolved.find((p) => p.id === l.partId)!;
  const mod = part.modules.find((m) => m.id === l.moduleId)!;
  const avail = c.lessons.filter((x) => x.available);
  const i = avail.indexOf(l); const prev = avail[i - 1]; const next = avail[i + 1];
  const n = mod.lessons.indexOf(l) + 1;
  return html`<div class="academy academy--lesson" data-academy data-course="${c.id}" data-lesson="${l.moduleId}/${l.id}" data-module="${l.moduleId}" data-total="${avail.length}"
  data-exercises="${l.exercises.map((e) => e.id).join(' ')}" data-quiz="${l.quizCount}" data-pyodide="${academyAssets.pyodide}" data-worker="${academyAssets.worker}" data-packages="${l.packages.join(' ')}">
<div class="academy-top"><div class="container academy-top-inner">
  ${a(ctx, coursePath(c), html`${icon('layers', 18)}<span>${c.short}</span>`, 'academy-course-link')}
  <div class="academy-meter js-only" aria-label="Your progress"><span class="meter" aria-hidden="true"><span class="meter-fill" data-meter></span></span><span data-percent>0%</span></div>
  <span class="xp-chip xp-chip--lg js-only" data-xp-total title="Experience points">0 XP</span><span class="streak js-only" data-streak title="Days in a row with a completed lesson"></span>
</div></div>
<div class="container academy-layout">
<aside class="academy-nav" aria-label="Course map"><details class="academy-map" open><summary>Part ${part.number}: ${part.title}</summary>
<ol>${part.modules.map((m) => html`<li class="map-module${m.id === mod.id ? ' is-current' : ''}"><p class="map-mtitle"><span>${String(m.number).padStart(2, '0')}</span> ${m.title}</p><ol>${m.lessons.map((x) => html`<li class="map-lesson${x === l ? ' is-current' : ''}${x.available ? '' : ' is-soon'}" data-lesson-key="${x.moduleId}/${x.id}">${x.available ? html`<a href="${ctx.link(lessonPath(c, x)) ?? '#'}"${x === l ? raw(' aria-current="page"') : raw('')}><span class="map-dot" aria-hidden="true"></span>${x.title}</a>` : html`<span><span class="map-dot" aria-hidden="true"></span>${x.title}</span>`}</li>`)}</ol></li>`)}</ol></details></aside>
<article class="lesson">
<header class="lesson-head"><p class="kicker">Module ${mod.number} · Lesson ${n} of ${mod.lessons.length}</p><h1 class="h1">${l.title}</h1>
<p class="lesson-meta">${icon('calendar', 16)} About ${l.minutes} minutes${l.exercises.length ? html` · ${plural(l.exercises.length, 'exercise')}` : ''}${l.quizCount ? html` · ${plural(l.quizCount, 'quiz question')}` : ''}</p>
<div class="lesson-goals"><p class="lesson-goals-title">In this lesson you will</p><ul class="ticks">${l.objectives.map((o) => html`<li>${o}</li>`)}</ul></div>
<p class="py-runtime js-only" data-runtime role="status"></p><noscript><p class="notice">Code examples are shown, but running them needs JavaScript.</p></noscript></header>
<div class="lesson-body prose">${raw(l.html)}</div>
<footer class="lesson-foot"><div class="lesson-complete js-only" data-complete-box><p data-complete-text>Finish the exercises and the quick check, then mark the lesson complete.</p><button type="button" class="btn btn--primary" data-complete>Mark lesson complete${icon('check', 20)}</button></div>
<nav class="lesson-pager" aria-label="Lessons">${prev ? html`<a class="pager-link" href="${ctx.link(lessonPath(c, prev))!}" rel="prev"><span class="pager-dir">${icon('arrow-right', 18, 'icon flip')} Previous</span><span>${prev.title}</span></a>` : html`<span></span>`}
${next ? html`<a class="pager-link pager-link--next" href="${ctx.link(lessonPath(c, next))!}" rel="next" data-next-lesson><span class="pager-dir">Next ${icon('arrow-right', 18)}</span><span>${next.title}</span></a>` : examOpen(c) && ctx.link(examPath(c)) && avail.length === c.lessons.length ? html`<a class="pager-link pager-link--next" href="${ctx.link(examPath(c))!}" rel="next"><span class="pager-dir">Next ${icon('arrow-right', 18)}</span><span>The final exam</span></a>` : html`<a class="pager-link pager-link--next" href="${ctx.link(coursePath(c))!}#syllabus"><span class="pager-dir">Course map ${icon('arrow-right', 18)}</span><span>More lessons are coming soon</span></a>`}</nav></footer>
</article></div>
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
