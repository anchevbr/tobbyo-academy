# Changelog

All notable changes to Tobbyo Academy. Dates in ISO format. Earlier history (the course, the exam and certificates,
0.2.0 to 0.3.1) is in tobbyo-website's changelog and git history.

## 1.0.0 · 2026-11-30

The Academy in its own repository, so new courses do not touch the company website.

- **Moved from tobbyo-website**, unchanged: the Python and AI course (`courses/python-ai/`, 109 lessons, 192 exercises,
  380 runnable examples, the final exam bank of 148 questions), the lesson renderer, the Python harness, the browser
  runtime, the exam and certificate API, and their tests.
- **Its own site** at the root of academy.tobbyo.com, with the same addresses as before (`/`, `/<course>/`,
  `/<course>/<module>/<lesson>/`, `/<course>/exam/`, `/certificate/`), so links, progress and certificates keep working.
- **Its own page shell**: Tobbyo's logo with "Academy", a navigation of courses and the certificate check, a link back to
  tobbyo.com and a footer with Tobbyo's links (legal links appear once those pages are published on tobbyo.com).
- **Its own server**: pages with the same security headers, the exam API with the same data format under
  `DATA_DIR/academy/`, and the same private-preview login as tobbyo.com.
- **Local development** like Fanari: `npm run dev` or a double-click on `scripts/start.*`; preview build with drafts,
  rebuild and reload on every save.
- **Deployment** as its own Hostinger Docker Manager project behind tobbyo.com's Caddy (`deploy/hostinger/`).
- Built for more courses: one folder per course under `courses/`; the catalogue, navigation, footer, sitemap and
  content status pick a new course up by itself. The build fails on a CSS block left open.
