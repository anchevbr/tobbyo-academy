# Writing lessons

How Tobbyo Academy lessons are written, so every module reads the same and every lesson can be translated cleanly.
`docs/ACADEMY.md` has the file format (frontmatter, runnable examples, exercises, quizzes).

## Who we write for

Anyone who wants to learn, from a curious 10-year-old to a professional. The test: **a 10-year-old who reads carefully
could follow every sentence.** That does not mean childish. It means plain words, short sentences, one idea at a time,
and nothing skipped because "everybody knows it".

## The shape of a lesson

1. **Start from something the learner already knows.** A recipe, a shop receipt, sharing sweets, a bus timetable, a
   phone's battery, a football score. Then show that the code is the same idea.
2. **One idea per section.** Each section has: the everyday picture, a small runnable example, what happens step by
   step ("Python reads line 1 and…"), and an invitation to change it ("Try changing 12 to 15 and run it again").
3. **Explain every new word** the first time it appears, in **bold**, in one plain sentence: "A **string** is a piece of
   text, like a word or a sentence."
4. **Show the mistake before the learner makes it.** A *Common mistakes* section with the broken code (`python run error`)
   and how to read the error.
5. **Practice that climbs.** Three or four exercises per lesson: the first copies the example with one change, the last
   asks for something new. Hints go from a nudge to almost the answer. A quiz of four to six questions checks the ideas,
   not tricks.
6. **End with** *Key ideas* (what to remember) and *New words* (each word with its one-line meaning).

Lessons are long enough to explain everything (roughly 2,000 to 3,500 words for most lessons), but every paragraph earns
its place. Times in `course.yaml` stay honest: reading, running the examples and doing the exercises.

## The maths

Whenever maths appears, show it three ways: in words ("share 17 sweets among 5 friends"), in numbers
(17 = 5 × 3 + 2), and in Python (`17 // 5`, `17 % 5`). Work one example completely by hand before the code does it.
Later parts (machine learning, neural networks) follow the same rule: a small example worked on paper first, with real
numbers, then the same thing in code.

## Examples that travel

Every example must make sense to a learner anywhere, and be easy to translate.

- **Names**: short international names: Mia, Leo, Sam, Ava, Noah, Zara, Omar, Priya, Ken, Lucy, Ben, Nina, Tom, Ana,
  Max, Lily. No names that only one country knows.
- **Places**: world cities everyone has heard of: London, Paris, Rome, Berlin, Madrid, New York, Toronto, Tokyo, Sydney,
  Cairo, Mumbai, Rio de Janeiro. No local towns.
- **Money**: euros, written `€4.50` in text and `4.50` in code.
- **Everyday things everywhere**: food, school, sport, weather, travel, shops, games, phones, pets, music.
- **No idioms, puns or wordplay**, and no jokes that depend on English words or spelling. A translator must be able to
  translate every sentence directly.
- **Short text inside code.** Code stays the same in every language: variable and function names are English and
  simple (`price`, `total`, `friends`). Text that the program prints is kept short, so the translation changes little.

## Exercises and checks

- Check behaviour, not wording, wherever possible: call the learner's code with several inputs and check numbers and
  results. When the output text is the point (printing a ticket, a receipt), write the expected lines in the prompt and
  in the checks; a translation changes both together.
- Check messages say what was expected and what happened: "The total should be 18. Your program printed 15."
- Starters must fail their checks and solutions must pass them; `npm run verify` confirms both for every lesson.

## Translations

Each language has its own folder of lessons with the same file names: `courses/<course>/en/m01/welcome.md`, and
`courses/<course>/el/m01/welcome.md`. A translation translates the whole file, including exercise prompts, hints, check
messages, quiz questions and the text a program prints, and keeps the code's names and structure. `npm run verify`
checks a translation too (`VERIFY_LOCALE=el`).

The syllabus text (course title, summaries, module and lesson titles) is translated in `courses/<course>/<locale>/course.yaml`.
It holds only text, keyed by id, and anything it leaves out stays in English:

```yaml
title: "Python και τεχνητή νοημοσύνη: από την πρώτη γραμμή στο νευρωνικό δίκτυο"
summary: "…"
outcomes: ["…", "…"]
parts:
  p1: { title: "…", summary: "…" }
modules:
  m01: { title: "Τα πρώτα βήματα", summary: "…" }
lessons:
  m01/welcome: "Καλώς ήρθες στο σεμινάριο"
```

A translated lesson's `title` must match its title there. A lesson without a translated file shows as *coming soon* in
that language; it never links to the English lesson.

The interface around the lessons (buttons, menus, the exam and certificate pages, the plain-language hints that come with
Python errors) is translated in `src/i18n/` and `src/academy/harness.py`; see `docs/ACADEMY.md`, *Languages*.

When translating examples, keep them international, as in English: the same names (Mia, Leo, Priya…), the same made-up
places (the Corner Café, Tobbyo Rail). Only the words change.
