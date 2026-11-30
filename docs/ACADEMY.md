# Tobbyo Academy

Tobbyo Academy is Tobbyo's first product: free, interactive courses, published at https://academy.tobbyo.com. Learners write and run real Python in the browser. They need no installation and no account. The first course is Python and AI; the platform is built for more.

The Academy lives in its own repository (`anchevbr/tobbyo-academy`) since 2026-11-30, so new courses do not touch the company website. tobbyo.com links to it from its navigation, footer and homepage.

## Status

| | |
| --- | --- |
| Course | Python and AI: from first line to neural network (`courses/python-ai/`) |
| Syllabus | 3 parts, 18 modules, 128 lessons, about 81 hours |
| Published | All three parts, rewritten for every age (1.3.0 to 1.20.0): 128 lessons, 477 exercises, 901 runnable examples, about 81 hours |
| Final exam | Open. 40 questions drawn from a bank of 148, 60 minutes, pass mark 70%, marked on the server |
| Certificate | Free certificate of completion with an ID and a public verification page. Not an accredited qualification |
| Languages | English. Greek: the interface is translated as a draft and built in preview builds only, until a native speaker reviews it; the lessons are not translated yet |

`docs/CONTENT-STATUS.md` has the module-by-module count. Regenerate it with `npm run status`.

## Where it appears

- **academy.tobbyo.com** serves the whole Academy at the root of its origin: the catalogue (`/`), each course (`/<course>/`), its lessons (`/<course>/<module>/<lesson>/`), its final exam (`/<course>/exam/`) and the certificate check (`/certificate/`). These are the same addresses the Academy had on its subdomain when it was built from tobbyo-website, so links, bookmarks, progress (kept per origin) and printed certificates keep working.
- **The layouts** (`src/pages/academy.ts`, styles at the end of `src/styles/academy.css`) follow the patterns learners know from large course platforms, in Tobbyo's identity:
  - *Catalogue* (`/`): a short introduction with the Academy's facts, then every course as a result row (thumbnail, title, summary, who made it, length, lessons, exercises, level, certificate, price).
  - *Course page*: a dark title band (breadcrumb, title, summary, badges, who made it, length), an enrol card that floats over the band and stays in view (price, *Start the course* or *Continue where you left off*, what the course includes), then *What you'll learn*, *Course content* (parts, modules that open to their lessons, lengths, the learner's progress per module, *Expand all modules*), *Requirements*, *Description*, *Who this course is for*, the certificate, *Instructor*, progress export and questions. `requirements` and `about` come from `course.yaml`.
  - *Lesson player*: a dark bar instead of the site header (the Academy, the course, a progress ring with lessons done, XP and streak), the lesson, and a *Course content* sidebar with every module and lesson, ticks for lessons done, and the current lesson marked.
  - Nothing is shown that the Academy does not have: no ratings, reviews, enrolment counts or named instructors.
- **Arrival intro** (`intro()` and `INLINE_SCRIPT` in `src/pages/layout.ts`, styles at the end of `src/styles/academy.css`): about 2.5 seconds, every time a visitor arrives from tobbyo.com (by the referrer's host) and once per browser session otherwise (`sessionStorage` key `tb-academy-intro`), so visitors from the main site see that they are on a site of its own. Moving between the Academy's own pages never replays it. Any key or click skips it; it never plays with reduced motion, without JavaScript, or on `/certificate/`.
- **The page shell** (`src/pages/layout.ts`) carries Tobbyo's identity: the logo with "Academy", a navigation of courses and the certificate check, a link back to tobbyo.com, and a footer with Tobbyo's links. Links to the main site come from `config/academy.ts`; a link left empty there is not shown (the legal pages until they are published on tobbyo.com).
- **tobbyo.com** links to the Academy from a top-level navigation item, the utility bar, a footer column and a band on the English homepage. Its old Academy paths (`/en/academy/…`) redirect here.

## Course thumbnails

Every course gets a thumbnail generated from its syllabus (`src/pages/course-thumbnail.ts`), so new courses match without design work. It uses only brand elements: a Graphite panel textured with the 4-slot extrusion profile, the Kiln Bright kicker bar, the course's short title and tagline, a motif built from profile cells joined by rails, and the course route as a rail with one station per module, grouped by part and ending in the exam. Set it in `course.yaml`:

```yaml
thumbnail:
  number: 1                                   # "COURSE 01"
  tagline: From first line to neural network  # up to 44 characters
  motif: network                              # network | modules
```

The thumbnail is inline SVG and decorative (the card's heading carries the course name).

## How it works

- **Static pages.** The site generator builds every lesson as a static page (`tools/build.ts`, with `src/academy/content.ts`, `src/academy/render.ts`, `src/pages/academy.ts`). Lessons can be read without JavaScript. Examples and solutions are shown as highlighted code.
- **Python in the browser.** [Pyodide](https://pyodide.org/) runs CPython compiled to WebAssembly. It is installed from npm and self-hosted under `/pyodide/<version>/`. No third-party CDN is involved. The build copies it and precompresses it (brotli and gzip).
- **Isolation.** Code runs in a dedicated Web Worker (`src/client/academy-worker.ts`), so the page never freezes. Each run has a 10-second limit. After that the worker is terminated and a fresh one is started (`src/client/academy-runtime.ts`).
  - The worker has its own Content Security Policy. Pyodide needs `'wasm-unsafe-eval'` and `'unsafe-eval'`, and only the worker gets them. The page CSP only adds `worker-src 'self'`.
- **One harness, two runtimes.** `src/academy/harness.py` runs the learner's code and grades exercises. It runs unchanged in Pyodide (browser) and CPython (verification and tests). It provides:
  - simulated `input()` from the Program input box,
  - tracebacks limited to the learner's own lines, with repeated frames collapsed,
  - a plain-language hint for each common error,
  - the exercise check helpers.
- **Progress.** Progress stays in the learner's browser (`localStorage`):
  - `tb-academy:<course>` holds completed lessons, exercises, quiz answers, XP and study days.
  - `tb-academy-draft:<course>:<exercise>` holds code drafts.
  - Learners can export, import and reset their progress on the course page.
  - Nothing is sent to the server. The cookie notice draft describes these keys.
- **NumPy.** Lessons that use NumPy declare `packages: [numpy]`. The build downloads the matching wheel for the bundled Pyodide version from the Pyodide CDN once, checks its sha256 against Pyodide's lock file, caches it in `.cache/pyodide-packages/` and self-hosts it next to Pyodide (`tools/pyodide-packages.ts`). The browser loads it before the first run on those pages.

## Writing a lesson

Each lesson is a Markdown file at `courses/<course>/en/<module>/<lesson>.md` (a translation adds `courses/<course>/<locale>/…` with the same file names). How lessons are written, for learners of every age and for translation: `docs/WRITING.md`. Its id and title must match `course.yaml` exactly. The build fails on any mismatch, and on any file that is not in the syllabus.

```yaml
---
title: Variables: giving values names     # must equal the title in course.yaml
status: published                           # draft | in-review | published (planned = not written)
description: 10–220 characters, used for search results and the course page.
packages: [numpy]                           # optional: Pyodide packages the lesson's code imports
objectives:
  - "What the learner will be able to do"
---
```

The body is ordinary Markdown with three special fenced blocks.

**Runnable example**: the learner can edit and run it.

````markdown
```python run
print("hello")
```
````

- Add `error` (`python run error`) when the example is meant to fail.
- Add `input` when it calls `input()`. Write the code, then a line `--- input ---`, then one line per answer. An empty line is an empty answer.

**Exercise**: YAML inside the fence. If the prompt itself contains a fenced block, open and close the exercise with four backticks.

````markdown
```exercise
title: Café order total
prompt: |
  What to do, in Markdown.
starter: |
  code the learner starts from (it must fail the checks)
solution: |
  a reference solution (it must pass the checks)
tests: |
  check(defined("total"), "Create a variable called total.")
  check(total == 18, "total should be 18.")
hints:
  - "First hint"
  - "Second, more specific hint"
stdin: ["3", "85.5"]      # optional: default Program input
files:                    # optional: files the program can open, shown under the exercise
  data.csv: |
    name,score
    Ana,7
checkpoint: true          # optional: the module's checkpoint challenge (50 XP)
xp: 80                    # optional: override the XP (default 20, or 50 for checkpoints)
```
````

The checks run in the learner's namespace, so their variables and functions are available. The harness adds these helpers:

| Helper | Meaning |
| --- | --- |
| `check(condition, message)` | Fails the exercise with `message` (shown to the learner) when the condition is false |
| `output`, `output_lines` | Everything the program printed, as text and as a list of right-stripped lines |
| `source` | The learner's code, as text |
| `run_again(inputs)` | Runs the learner's code again with other Program input and returns its output. Use it to make sure a program works for more than the sample input |
| `defined(name)` | Whether the learner's code defined `name` |

Check behaviour, not wording: call the learner's functions with several inputs, including the edge cases. Write messages that say what was expected and what happened.

**Quiz**: a YAML list of questions. `answer` is the zero-based index of the correct option.

````markdown
```quiz
- q: "What does `3 != 4` give?"
  options: ["`True`", "`False`"]
  answer: 0
  explain: "!= means not equal."
```
````

## Verification

```sh
npm run verify        # needs python3 and PyYAML (and NumPy for the lessons that use it)
```

For every lesson, the verifier checks that:

- each runnable example runs, or fails when it is marked `error`;
- each exercise's solution passes all its checks;
- each starter does **not** pass;
- every exercise has at least one check;
- quiz answers are in range;
- no block contains an inner fence that would end it early;
- titles match `course.yaml` and descriptions are 10 to 220 characters;
- every lesson that imports NumPy declares it under `packages`;
- the final exam bank is well formed, every code question's answer is confirmed by running the code, and no exam code, question or correct answer appears word for word in an English lesson (see below).

CI runs it on every push. The browser tests (`tests/e2e/academy.test.ts`) drive the real lesson pages in Chromium. A stand-in runtime forwards each request to the same harness on CPython, because Pyodide cannot be downloaded in every CI environment. They cover:

- running examples, with and without program input;
- errors and hints;
- exercises, quizzes, XP and lesson completion;
- the time limit and recovery;
- a multi-function checkpoint;
- the page without a runtime.

The accessibility audit (`tests/e2e/a11y.test.ts`) includes every published lesson.

**Not covered by automated tests:** Pyodide itself, loaded from `/pyodide/`. Check it by hand after each deployment that changes the `pyodide` version. Open a lesson, run an example, and pass an exercise.

## Final exam and certificates

The final exam is the only part of the Academy that uses the server. Everything else stays in the browser.

**The question bank** is `courses/<course>/exam.yaml`. The server reads it; the build never copies it into the website, and an integration test checks that no question text reaches `dist/`. Each question has an `id`, a `module`, the question `q` (Markdown), optional `code`, 2 to 5 `options` and the zero-based `answer`.

- `check: output`: the verifier runs `code` and compares what it prints with the correct option (written in backticks), or with `expect` when the option describes the output in words. No other option may match.
- `check: raises` with `raises: TypeError`: the verifier confirms the code raises that exception, and that only the correct option names it.
- Every module needs at least 3 questions, and every part at least three times the number drawn from it.
- Never show the correct answers anywhere on the site: questions are reused across attempts.
- Do not copy lessons into the bank, or the bank into lessons. An exam question should test the idea with new code or a new situation: no exam code, question wording or correct answer should appear word for word in a lesson, including its quizzes. `npm run verify` checks this.
- The bank is only as private as this repository. If the repository is ever made public, move the bank out of it first (for example into `DATA_DIR`) and write new questions, because the old ones will have been exposed.

**An attempt** (`src/academy/exam.ts`, `server/academy.ts`):

1. `POST /api/academy/exam/start` draws 13, 13 and 14 questions from the three parts, spread across every module and shown in course order, with the options shuffled. It returns the questions and the end time, never the answers. Each network address can start 3 attempts in 24 hours.
2. `POST /api/academy/exam/resume` returns the same attempt after a reload. The browser keeps the attempt number and the answers in `tb-academy-exam:<course>`.
3. `POST /api/academy/exam/submit` marks the answers once. Answers more than 2 minutes after the time limit are refused. A pass returns a one-time claim code (only its hash is stored), valid for 7 days, which the browser keeps in `tb-academy-claim:<course>`.
4. `POST /api/academy/certificate` with the claim and a name issues the certificate once. Names are 2 to 80 letters, spaces, hyphens, apostrophes and full stops.
5. `GET /api/academy/certificate/<ID>` returns the public facts, shown by `/certificate/?id=<ID>` (not indexed, printable on one A4 page).

**Storage** is under `DATA_DIR/academy/`, with private file permissions:

- `attempts/<random id>.json`: the drawn questions, the answers' result and, after a pass, the claim hash and the certificate ID. No name, contact details or network address. Attempts without a certificate are deleted after 30 days (checked at start-up and daily).
- `certificates/<ID>.json`: the name, course, date and score. Kept so the certificate can be verified.
- To **delete a certificate** on request, remove `certificates/<ID>.json`. The verification page then reports that no certificate with that ID exists.

**Wording.** The certificate states that its holder passed an unsupervised online exam, and that it is a certificate of completion from Tobbyo Academy, not an accredited academic qualification. Keep that wording wherever the certificate is described.

**Switching the exam off.** Set `certificate.open: false` in `course.yaml`: the exam page and the API are no longer built or served. If the bank fails to load, the server logs `academy_exam_unavailable` and keeps serving the website without exams.

The browser tests (`tests/e2e/exam.test.ts`) take the exam in Chromium: pass and fail, a reload in the middle, the certificate and the verification page.

## Languages

English is the source language: its pages are at the root of the origin (`/python-ai/…`). Every other language has its
own prefix (`/el/python-ai/…`), set in `src/i18n/locales.ts`.

- **Interface text** lives in dictionaries, one file per language and part of the site, with the same shape (TypeScript
  refuses a missing entry): `src/i18n/pages.<locale>.ts` for the built pages (menus, course page, lesson player, exam and
  certificate pages, buttons inside lessons, the course thumbnail) and `src/i18n/client.<locale>.ts` for the scripts in the
  browser (progress, Python runtime messages, the exam and certificate checks). Sentences that contain numbers are
  functions, because languages build plurals and word order differently. The scripts use the language of the page
  (`<html lang>`). The plain-language hints shown with Python errors are in `src/academy/harness.py` (`_TEXT`).
- **Course content**: lessons in `courses/<course>/<locale>/`, and the syllabus text in `courses/<course>/<locale>/course.yaml`
  (see `docs/WRITING.md`, *Translations*). Untranslated lessons show as *coming soon* in that language.
- **Final exam**: the question bank is in English, so the exam page is built in English only. A translated course links
  to it and says that the exam is in English for now.
- **Publishing a language**: a language with `reviewed: false` (Greek, today) is built only in preview builds, where every
  page also says that the translation is a draft. When a native speaker has reviewed the interface and the published
  lessons, set `reviewed: true`: production builds then include it, its pages get `hreflang` links to their English
  versions and back, and the header offers the other language wherever the same page exists in it.
- **Checks**: `src/i18n` is covered by `tests/unit/i18n.test.ts` (same keys in every language, translated syllabus, Greek
  pages and links); `VERIFY_LOCALE=el npm run verify` checks translated lessons as it checks English ones.

## Adding a course

1. Create `courses/<id>/course.yaml` (copy `courses/python-ai/course.yaml` for the shape): `id` equal to the folder name, `status`, titles, `parts` → `modules` (`m01`, `m02`, …) → `lessons` with their minutes, the certificate text and a thumbnail number. Some ids are reserved for the site's own pages (`certificate`, `api`, `assets`, …); the build says so.
2. Write lessons as `courses/<id>/en/<module>/<lesson>.md`, following `docs/WRITING.md`. A lesson listed in the syllabus without a file shows as *coming soon*.
3. Optional: `courses/<id>/exam.yaml` for a final exam and certificate, with `certificate.open: true` in `course.yaml`.
4. `npm run dev` shows the course with its drafts; `npm run verify` and `npm test` must pass; `npm run status` updates `docs/CONTENT-STATUS.md`.

The course appears in the catalogue, the navigation and the footer by itself. Set `status: published` in `course.yaml` to build it in production. A course whose status is not published is built only in the preview (`npm run dev`).

## Roadmap

1. **Greek translation** of the lessons and the syllabus text, then a review of the interface and lessons by a native speaker.
2. **More courses**, built on the same platform.
