# Tobbyo Academy

Free, interactive courses from Tobbyo, where learners write and run real Python in the browser: no installation, no
account, no cost. Served at **https://academy.tobbyo.com**; tobbyo.com links to it. The first course is *Python and AI:
from first line to neural network* (109 lessons, about 58 hours, a final exam and a free certificate of completion).

This repository is private: the final exams' question banks live in it (`courses/<course>/exam.yaml`).

## Run it on your computer

You need [Node.js](https://nodejs.org/) LTS, 22.18 or newer, and a copy of the repository (with git or GitHub Desktop;
not as a ZIP, because on a Mac the scripts lose their permission to run).

- **Windows:** double-click `scripts\start.cmd`.
- **Mac:** double-click `scripts/start.command` (the first time you may need right-click → Open).
- **Terminal (any system):** `npm install` once, then `npm run dev`.

It checks Node.js, installs the packages the first time, builds the Academy with draft lessons included (marked as such),
serves it on http://localhost:8080 (or the next free port) and opens the browser. Every saved change rebuilds it and the
open pages reload themselves; a change that does not build is shown on the page. Nothing is uploaded anywhere. Stop it
with Ctrl+C or by closing the window. Its files stay in `.dev/` (ignored by git).

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | local development (preview build, server, automatic reload) |
| `npm run verify` | runs every lesson's examples, solutions and starters, and every exam answer, on CPython (needs `python3`, PyYAML, NumPy) |
| `npm run build` | production build into `dist/` |
| `npm start` | the server on `dist/` (variables: `.env.example`) |
| `npm run typecheck` | TypeScript type check |
| `npm test` | build, then unit and integration tests |
| `npm run test:e2e` | browser and accessibility tests in Chromium (once: `npx playwright install chromium`) |
| `npm run status` | regenerates `docs/CONTENT-STATUS.md` |
| `npm run check` | all of the above |

## Layout

| Path | What is there |
|---|---|
| `courses/<course>/` | a course: `course.yaml` (syllabus), lessons in one folder per language (`en/<module>/<lesson>.md`), `exam.yaml` (final exam bank, server only) |
| `src/academy/` | loading and rendering lessons, the exam logic, the Python harness shared by the browser and CPython |
| `src/pages/` | the pages and the page shell (Tobbyo's identity, links back to tobbyo.com) |
| `src/client/` | browser code: the editor, the Python worker, progress, the exam and certificate pages |
| `src/styles/` | brand tokens and the Academy's styles |
| `server/` | the server: pages, security headers, the exam and certificate API, the private-preview login |
| `tools/` | build, development runner, verifier, content status |
| `deploy/hostinger/` | the Docker Manager project on the VPS |

## Documentation

- `docs/ACADEMY.md`: how the Academy works, the lesson format, adding a course, the final exam and certificates.
- `docs/WRITING.md`: how lessons are written (plain language, everyday examples, examples that translate).
- `docs/DEPLOYMENT.md`: how academy.tobbyo.com is served, and moving it from tobbyo-website to this repository.
- `docs/CONTENT-STATUS.md`: every course, module by module (generated).
- `docs/CHANGELOG.md`: history.

## Licences

Brand assets (logo, icons, patterns) are Tobbyo's. JetBrains Mono is under the SIL Open Font License (`public/fonts/`).
Pyodide (Mozilla Public License 2.0) is installed from npm and self-hosted by the build.
