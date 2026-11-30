# Changelog

All notable changes to Tobbyo Academy. Dates in ISO format. Earlier history (the course, the exam and certificates,
0.2.0 to 0.3.1) is in tobbyo-website's changelog and git history.

## 1.21.1 · 2026-11-30

- **Header**: the course is no longer a tab; the header has *All courses* on the left (marked on the catalogue and every
  course page) and *Verify a certificate* on the right, next to tobbyo.com. The mobile menu has the same two links.
- **Fixed**: on the course page, the card on the right ran over the top of the footer when you scrolled to the end. Its
  top margin collapsed through its holder and pushed its stopping point 28 px too low; it now stops 40 px above the
  footer.

## 1.21.0 · 2026-11-30

The Academy is ready for translation, and the Greek interface is drafted (preview builds only).

- **Interface text in dictionaries.** Every word of the interface now lives in `src/i18n/`, one file per language:
  the built pages (menus, catalogue, course page, lesson player, the buttons inside lessons, exam, certificate and
  "not found" pages, the course thumbnail) and the scripts in the browser (progress, Python start-up and time-limit
  messages, the exam and the certificate check). Sentences with numbers are functions, so each language forms its own
  plurals. TypeScript refuses a language that misses an entry. The plain-language hints shown with Python errors, and
  the harness's own messages, are translated too.
- **Languages and addresses.** English stays at the root (`/python-ai/…`); other languages live under their prefix
  (`/el/python-ai/…`), with `<html lang>`, `og:locale` and structured data in that language, `hreflang` links between
  translations of the same page, a language link in the header, and a "not found" page per language.
- **Greek, as a draft.** The whole interface is translated into Greek (σεμινάριο, ενότητα, μάθημα, άσκηση, κουίζ;
  the learner is addressed as εσύ). Greek is built only in preview builds, and every Greek page says the translation
  is a draft, until a native speaker reviews it and `reviewed: true` is set in `src/i18n/locales.ts`.
- **Translating a course.** A translation adds its lessons (`courses/<course>/el/…`, same file names) and, optionally,
  the syllabus text (`courses/<course>/el/course.yaml`: titles and summaries by id; anything left out stays in English).
  Untranslated lessons show as *coming soon* and never link to English. The final exam stays in English for now: a
  translated course links to it and says so. `VERIFY_LOCALE=el npm run verify` checks translated titles too.
- **Fixed**: the link to the final exam at the end of *Preparing for the final exam* pointed at the old address on
  tobbyo.com; it is now relative, so it works in every language.
- New tests: the same keys in every language, a translated syllabus and lesson, Greek pages and their links, and that a
  production build contains only reviewed languages. English pages are unchanged. Documented in `docs/ACADEMY.md`
  (*Languages*) and `docs/WRITING.md` (*Translations*).

## 1.20.1 · 2026-11-30

The final exam bank is aligned with the rewritten lessons.

- **43 questions rewritten** so that the exam tests the ideas, not memory of a lesson. 21 code questions had code (or
  output) that now appears in a lesson or its quiz; they have new code that tests the same idea. 22 idea questions had
  the same wording as a lesson quiz; they are now small situations, some worked out with numbers. Every module still
  has at least 3 questions, and the bank still has 148. (Exam questions are not quoted here, so they stay private.)
- **The verifier now checks this.** `npm run verify` reports any exam question whose code, wording or correct answer
  appears word for word in an English lesson, so the lessons and the exam cannot drift back together.
- The bank has no Greek names; it already used international names.
- `docs/ACADEMY.md`: the status table shows the rewritten course (128 lessons, 477 exercises, about 81 hours).

## 1.20.0 · 2026-11-30

Module 18, *Capstone and final exam*, rewritten in the same style, and split into six lessons.

- **New lessons**: *Capstone: features and a split* (the features and the three piles now have a lesson of their
  own) and *Capstone: fairness and the model card* (per-line results, one threshold per line tested on new data,
  and the model card). *Build and evaluate* is now 50 minutes instead of 90, and the neural network comparison moved
  to *Review and reflect*.
- **Everyday pictures**: the top stone of an arch for the capstone, the boy who cried wolf for false warnings, a
  busy platform with wet umbrellas for the rain-at-peak feature, a light switch for flags, homework, practice test and
  exam for the three piles, two weather forecasters scored by surprise, a dial for the threshold, a goalkeeper
  watching replays, loaded dice for irreducible error, one shoe size for a whole class, a medicine leaflet for the
  model card, and a swimmer the day before a race.
- Every row of the data is read out loud, the two lazy models (never warn, always warn) are the baselines, the
  rain-and-peak table explains why a linear model needs an interaction feature, the threshold table shows the
  trade-off on the validation set, the AUC is taught as a ranking game counted pair by pair, and the weights are
  read as a team.
- **Fairness, measured**: giving each line its own threshold raises S3's recall on 3,000 new departures (0.37 to
  0.56) but lowers R14's (0.75 to 0.53), because each threshold rests on 6 to 14 late trains. Learners see the
  trade-off and the three honest options, and write a checker that flags model cards missing a weak line.
- **Exam preparation**: a two-week revision plan, tracing code on paper with a worked trace table, the small details
  questions are built on (with runnable examples), three exercises (trace a loop, fix the off-by-one, which part to
  revise) and a 15-question practice round, none copied from the exam.
- Quiz questions that were close to exam items were reworded with different numbers.
- **More practice**: 8 → 23 exercises and 21 → 45 quiz questions. Module 18 is now about 4 h 5 min (was 2 h 40 min);
  8,100 → 20,800 words of explanation. The course is now about 81 hours, still about three months.

## 1.19.0 · 2026-11-30

Module 17, *Language and modern AI*, rewritten in the same style, with a new checkpoint.

- **Everyday pictures**: a secret code where every letter is a number, a bag of fridge-magnet words, a map where
  similar words live close together, a phone keyboard guessing the next word, a library where a question is matched
  against the labels on the shelves for attention, and a calculator you check before you trust it.
- `ord` and `chr`, a tokeniser and vocabulary, byte-pair merging counted by hand, a sentiment classifier and what it
  learned, cosine similarity worked out on paper, word arithmetic and semantic search, bigram probabilities,
  temperature and perplexity, hallucination, and scaled dot-product attention with a causal mask, all on tiny
  examples first. The towns in the language model examples were replaced with words every learner knows.
- **AI that writes code**: *Using AI responsibly* has a new section, *When AI writes code*. An assistant writes a
  leap-year check that looks right and passes the obvious tests, but is wrong for 1900 and 2100; learners catch the
  bug with tests and fix it, then learn seven habits for checking AI-written code. This follows up the message in the
  first lesson: reading and testing code never gets old, whoever wrote it.
- **New checkpoint**: *Next-word predictor*. Learners train a bigram model on 30 short sentences, compare it with a
  unigram baseline by perplexity on 4 unseen sentences (25.56 against 38.48), generate text greedily, and read the
  results critically: "my brother likes the cat" is fluent and plausible but false, and "a bird sings in the cat" is
  fluent nonsense. Two warm-ups cover the unigram baseline and greedy generation.
- **More practice**: 9 → 26 exercises and 18 → 37 quiz questions. Module 17 is now about 5 h 10 min (was 3 h 25 min);
  9,700 → 22,100 words.

## 1.18.0 · 2026-11-30

Module 16, *Classification and neural networks*, rewritten in the same style.

- **New order**: k-nearest neighbours now comes first, as the most natural classifier, then logistic regression,
  metrics, neurons and layers, backpropagation and the digit recogniser.
- **Everyday pictures**: classifying a fruit in the dark, a weather forecast's "70% chance of rain", a smoke alarm's
  false alarms and misses, deciding whether to go to the beach as a neuron, logic gates and a staircase light for XOR,
  a row of gears for the chain rule, and passing the blame backwards after a lost football match.
- Pythagoras for distances, the broadcast distance table explained shape by shape, the log loss as surprise, the
  four boxes of the confusion matrix, the threshold see-saw, multi-class confusion matrices, AND/OR gates as neurons,
  XOR built by hand from OR and AND, counting parameters, the chain rule checked by nudging, and every line of the
  backward pass explained as "what went in, times the blame that came out".
- **More practice**: 10 → 24 exercises and 17 → 34 quiz questions. The digit recogniser checkpoint explains the data,
  the baseline and a step plan, and adds two warm-ups (He initialisation and the most common mistake). Module 16 is
  now about 4 h 35 min (was 3 h 45 min); 9,200 → 20,100 words.

## 1.17.0 · 2026-11-30

Module 15, *Machine learning foundations*, rewritten in the same style.

- **Everyday pictures**: learning what a dog is from examples, a taxi fare for a straight line, walking down a hill
  in fog for gradient descent, a narrow canyon for unscaled features, a pupil who memorises the practice answers for
  testing on unseen data, three friends drawing through dots for underfitting and overfitting.
- The words of machine learning (features, labels, model, parameters, loss, training, prediction) are set out in one
  table. The MSE, the least squares formula and R² are worked out by hand on tiny examples. Gradient descent starts
  from a slope measured by nudging, explains where `mean(2 × error × x)` comes from, and shows learning rates that
  are too small, right and too big. Evaluation adds three piles (training, validation, test) and leakage from
  scaling; overfitting shows how more data helps.
- **More practice**: 10 → 21 exercises and 17 → 35 quiz questions. The price predictor checkpoint adds a step plan
  and two warm-ups (loading `X` and `y`, and turning standardised weights back into real units). Module 15 is now
  about 4 h 20 min (was 3 h 30 min); 9,200 → 19,500 words.

## 1.16.0 · 2026-11-30

Module 14, *Working with data*, rewritten in the same style.

- **Everyday pictures**: a class register for tables, index cards versus spreadsheet columns, a favourite-fruit form
  for messy data, piles of sweets for split-apply-combine, house points for totals versus rates, a magician's trick
  for misleading charts.
- Tables: rows and columns, loading CSV files into NumPy columns, a five-step first look, and one `select` helper for
  filtering and sorting. Cleaning: a gallery of problems, fix, fill, drop or flag, small tested functions, a log,
  and checks with `assert`. Exploring: grouping with dictionaries and with `np.unique` and `np.bincount`, pivot
  tables, rates, medians and group sizes. Showing: choosing charts, text bar charts, honest axes, percentages with
  their base, and clear tables.
- **New lesson**: *Honest conclusions* (biased samples and survivorship bias, small samples and luck shown by
  simulation, correlation versus causation, Simpson's paradox, and a shuffling test for "could it be luck?").
- **More practice**: 9 → 22 exercises and 11 → 32 quiz questions. The dataset report checkpoint (now at the Corner
  Café) adds a stage-by-stage plan, two warm-ups and a reading checklist. Module 14 is now 6 lessons, about 4 h 10 min
  (was 2 h 40 min); 6,400 → 17,600 words.

## 1.15.0 · 2026-11-30

Module 13, *Numerical Python with NumPy*, rewritten in the same style: the first module of Part 3.

- **Everyday pictures**: an egg box for arrays, a teacher speaking to the whole class for vectorised maths, squashing
  clay for `axis`, a shopping receipt for the dot product, a stencil for masks, a window and a photocopy for views
  and copies, sharing sweets for the mean, lining up by height for the median, a rich friend for outliers.
- Broadcasting gets a shape table and the rule from the right; matrix multiplication is built up from the receipt;
  the standard deviation is worked out by hand in five steps; percentiles, histograms, z-scores, correlation (and
  why it is not causation) and seeded random simulations are explained with small, checkable numbers.
- **New lesson**: *Pictures as arrays* (pixels, greyscale and `uint8`, drawing with slices, mirror, crop, rotate,
  negative, safe brightening without wrap-around, thresholds, colour channels, flattening for machine learning).
- **More practice**: 9 → 24 exercises and 14 → 35 quiz questions. The sensor checkpoint (now on a school roof)
  explains `genfromtxt` and the (days, hours, sensors) shape, and adds two warm-ups. Module 13 is now 6 lessons,
  about 4 h 5 min (was 2 h 40 min); 6,000 → 18,800 words.
- Module 13's examples and quizzes no longer repeat code from the private exam bank word for word (earlier modules
  will be aligned with the exam bank at the end of the rewrite).

## 1.14.1 · 2026-11-30

Why learning to code still matters when AI can write code.

- **Welcome lesson**: a new section, *Why learn to code when AI can write it?* A two-line program that looks as if
  it adds 2 and 2 but prints `22` shows that code can look right and still be wrong. AI assistants guess what you
  mean, can be wrong while sounding sure, and do not carry the responsibility; like a calculator or a satnav, they
  need a person who can tell when the answer is wrong. Reading, predicting, testing and fixing code is a skill that
  never gets old. One new objective, quiz question, key idea and new word.
- **Course description, summary and About**: the same message, plus a new outcome: read, test and check code,
  whether a person or an AI wrote it.
- The time estimates now say about three months at an hour a day; the FAQ works it out from the syllabus.

## 1.14.0 · 2026-11-30

Module 12, *Algorithms and complexity*, rewritten in the same style. Part 2 is now complete.

- **Algorithms from everyday life**: a robot making a jam sandwich for precise steps, party handshakes for n × n,
  the guessing game and a dictionary book for binary search, lining up by height and sorting cards for selection and
  insertion sort, two piles of exam papers for merging, the doubling question for Big O, plates, bus queues and an
  emergency room for stacks, queues and priority queues, ripples in a pond for breadth-first search.
- Every algorithm is traced in a table (binary search, selection and insertion sort, the merge-sort tree, the call
  stack of `digits(40571)`, bracket matching, BFS, Dijkstra), and the maths is shown in words, numbers and Python:
  n(n − 1) ÷ 2, log₂ n, n × log₂ n, 2ⁿ.
- **New lesson**: *Graphs and breadth-first search* (nodes, edges, directed and weighted graphs, adjacency lists,
  reachability and cycles, BFS distances and paths). The route-finder checkpoint now explains Dijkstra's algorithm
  step by step, adds two warm-ups and uses an imaginary Tobbyo Rail network instead of Greek towns.
- **More practice**: 11 → 28 exercises and 16 → 40 quiz questions. Module 12 is now 7 lessons, about 4 h 30 min
  (was 3 h 10 min); 7,700 → 22,500 words.

## 1.13.0 · 2026-11-30

Module 11, *Pythonic code*, rewritten in the same style.

- **Everyday pictures for advanced ideas**: a bakery that bakes rolls on demand for generators, a factory belt
  for `map` and `filter`, "has anyone got a pencil?" for `any` and `all`, a phone case for decorators, jar labels for
  type hints (a promise, not a lock) and messy handwriting for style.
- Two-loop and nested comprehensions are traced in tables; `zip(*rows)` transposes a table, ready for Part 3.
  Decorators are built up from functions-as-values, with `**kwargs` introduced properly, a hand-made `@cache`,
  settings layers and stacking. Type hints cover collections, `X | None`, `Iterable`, `Iterator` and `Callable`,
  and show exactly why `half("4")` still fails. Style covers PEP 8, names, magic numbers, Pythonic patterns,
  comments that explain why, and early returns.
- **More practice**: 11 → 25 exercises and 20 → 39 quiz questions. The pipeline checkpoint now starts with a car-wash
  picture, a walk through the data (with the answers worked out by hand first) and two warm-ups. The league table no
  longer uses Greek towns. Module 11 is now about 4 h 15 min (was 3 h 20 min); 8,000 → 19,500 words.

## 1.12.0 · 2026-11-30

Module 10, *Object-oriented programming*, rewritten in the same style.

- **Classes from everyday pictures**: cookie cutters and blueprints for classes and objects, `self` as "my",
  a car's controls for methods that protect an object's state, twins for equality versus identity, animals for
  inheritance and a car's engine for composition. Vectors connect special methods to maths (and to Part 3).
- Invariants, internal attributes, properties, method chaining, class versus instance attributes and the shared-list
  trap are explained step by step; `@staticmethod` is no longer needed.
- **New lesson**: *Designing with objects* (nouns and verbs, one job per class, which class owns each rule, objects
  asking each other, state machines, when classes are worth it). Module 10 is now 7 lessons, about 4 h 20 min
  (was 3 h 25 min).
- **More practice**: 11 → 22 exercises and 34 quiz questions; the bank checkpoint explains its design (one source of
  truth, all-or-nothing transfers, monthly interest) and adds a warm-up. Greek account codes and towns are gone.
  7,300 → 17,300 words.

## 1.11.0 · 2026-11-30

Module 9, *The standard library*, rewritten in the same style.

- **Ready-made parts instead of bricks from scratch**: the four ways to import, exploring a module, your own
  modules and `if __name__ == "__main__"`, packages from PyPI.
- **More maths**: floor and ceil on the number line, circles and π (one big pizza or two small ones?), dice
  simulations and the law of large numbers, π from random darts, combinations and permutations counted with
  `math.comb` and `math.perm`, running totals, memoisation.
- **New lesson**: *Averages and spread: statistics* (mean, median, mode, outliers, range, and a standard deviation
  worked out by hand), the groundwork for data science in Part 3. Module 9 is now 7 lessons, about 4 h 15 min
  (was 3 h 10 min).
- **More practice**: 11 → 26 exercises and 34 quiz questions; the scheduler checkpoint explains interval merging
  with a trace table and a warm-up. The Greek VAT rate, teams and stations are gone (`pricing.py` now uses 20%; the
  browser test follows). 6,200 → 16,200 words.

## 1.10.0 · 2026-11-30

Module 8, *Files and data formats*, rewritten in the same style.

- **Files as a program's memory**: modes explained with what happens to an existing file, why closing matters and
  how `with` closes for you, paths as addresses with `pathlib`, encodings, missing files.
- **New lesson**: *Turning lines into data* (records, fields and separators, cleaning, comments and blank lines,
  `split(sep, 1)`, reporting bad lines by number, writing a report file). Module 8 is now 6 lessons, about
  3 h 40 min (was 2 h 50 min).
- CSV with the reasons behind the csv module (quoted commas), `DictReader`/`DictWriter`, and semicolon files with
  decimal commas; JSON with its types side by side with Python's, nested data, `get` chains and saved state.
- **More practice**: 9 → 20 exercises and 29 quiz questions; the log-analyser checkpoint gets a format guide and a
  warm-up. The Greek station names in the JSON lesson are gone. 5,400 → 13,700 words.

## 1.9.0 · 2026-11-30

Module 7, *Errors, debugging and testing*, rewritten in the same style (Part 2 begins).

- **Errors as clues, not failures**: syntax errors versus runtime errors, a three-step way to read any traceback,
  and a table of the usual suspects with an everyday picture for each. Safety nets (`try`/`except`, `else`,
  `finally`), refusing bad input with `raise` and good error messages, failing early, and a first custom
  exception. 7,600 → 15,700 words.
- **Debugging as a method**: reproduce, shrink to the smallest failing input, print debugging, hypotheses,
  rubber-duck debugging, cutting the search in half, checking assumptions.
- **Testing in depth**: choosing test cases (normal, edges, unusual), test functions, a small test runner, table
  tests, testing that errors are raised, decimals, test-driven development and a test for every bug.
- **More practice**: 11 → 22 exercises and 29 quiz questions, including tests that must catch broken versions of
  a function, and a warm-up before the bug hunt. No Greek names left in the module.

## 1.8.0 · 2026-11-30

Module 6, *Functions*, rewritten in the same style. **Part 1 is now complete in the new style** (Modules 1 to 6,
about 30 hours).

- **Functions from everyday pictures**: recipe cards and choruses, a juice machine for inputs and outputs, bookmarks
  for the call stack, a queue for recursion. Python functions are connected to functions in maths (f(x) = 2x + 1,
  tables of values, composition), with factorials, Fibonacci numbers and digit sums worked out three ways.
  8,300 → 22,200 words.
- **New lesson**: *How a function call works* (fresh local variables, the call stack, why assigning to a parameter
  never changes the caller's variable but changing a list does, reading a traceback through several functions).
  Module 6 is now 9 lessons, about 5 h 25 min (was 4 h).
- Top-down design with stubs, keeping `input` and `print` at the edges, shadowing built-in names like `sum`, and
  `print`'s `sep` are now taught.
- **More practice**: 15 → 33 exercises and 45 quiz questions. The grade-book checkpoint gets a top-down plan, a
  data-flow picture and two warm-ups; the browser test now finds the checkpoint after the warm-ups.

## 1.7.0 · 2026-11-30

Module 5, *Collections*, rewritten in the same style.

- **Every collection from an everyday picture**: a shopping list, a sealed envelope (tuples), a real dictionary,
  a sticker album (sets), a toolbox (choosing between them). Maths along the way: averages, Pythagoras and the
  distance between two points, Venn diagrams and the union rule, letter frequencies and percentages, counting
  combinations. 7,900 → 24,800 words.
- **Two new lessons**: *Lists and loops together* (collecting, `enumerate`, filtering, transforming, `zip`, tables
  as lists of lists) and *Counting and grouping with dictionaries* (tallies with `get`, the most common value,
  totals per group, grouping into lists, lists of records). Module 5 is now 10 lessons, about 5 h 50 min
  (was 4 h 10 min).
- Copying versus aliasing, `sort()` returning `None`, `key=` functions and why sets are fast (with a timing
  experiment) are explained step by step; `lambda` is no longer needed anywhere in the module.
- **More practice**: 15 → 38 exercises and 51 quiz questions; the inventory checkpoint gets a data-design section
  and a command-reading warm-up.

## 1.6.0 · 2026-11-30

Module 4, *Repetition*, rewritten in the same style.

- **Loops followed round by round**: trace tables for every new kind of loop, the three parts of a counting loop,
  infinite loops and how to spot them. The maths comes with them: the sum 1 to 100 (Gauss's pairs and the
  formula), prime numbers, averages, dice combinations and a first look at probability, and why binary search
  needs only 7 guesses. 6,800 → 22,200 words.
- **New lesson**: *Loops that keep asking* (ask until valid, sentinel values and running totals, limited attempts,
  "play again?", what an EOFError means). Module 4 is now 8 lessons, about 4 h 50 min (was 3 h 20 min).
- `.split()`, character tests (`.isalpha()`, `.isupper()`…), `not in` and a first look at lists are now taught,
  so the exam's questions on them are covered.
- **More practice**: 13 → 31 exercises and 42 quiz questions; the guessing-game checkpoint gets two warm-ups.

## 1.5.0 · 2026-11-30

Module 3, *Making decisions*, rewritten in the same style.

- **Every decision explained step by step**: tables of which lines run for each value, text flowcharts, everyday
  rules ("at least 120 cm", "free for students or seniors") turned into the right operator, leap years and even/odd
  worked out in words, numbers and Python. 5,400 → 22,000 words.
- **Two new lessons**: *Making a choice with if* (blocks and indentation on their own, before `else`) and *Decisions
  inside decisions* (nesting, which `else` belongs to which `if`, validating input with `.isdigit()`, flattening deep
  nesting). Module 3 is now 8 lessons, about 4 h 50 min (was 3 h); existing lesson addresses are unchanged.
- **More practice**: 12 → 33 exercises and 44 quiz questions. Exercises that take input are checked with many inputs,
  including every edge.
- `print(..., end=" ")`, the conditional expression and `is None` are now taught before the exam asks about them.
- The ticket-machine checkpoint gets a decision table, a list of edges to test, a plan, and three warm-up parts.

## 1.4.0 · 2026-11-30

Module 2, *Values and variables*, rewritten in the style of Module 1.

- **Deeper and simpler**: labelled boxes for variables, trace tables, a ruler picture for slicing, money in cents,
  the tax inside a price worked out in words, numbers and Python. 5,700 → 21,800 words.
- **Two new lessons**: *Changing variables* (overwriting, `score = score + 10`, `+=` and friends, counting, swapping)
  and *String methods* (`upper`, `strip`, `replace`, `count`, `find`, `startswith`, `in`, chaining). Module 2 is now
  9 lessons, about 5 h 30 min (was 3 h 40 min); *Indexing and slicing* keeps the address `string-operations`.
- **More practice**: 14 → 36 exercises and 54 quiz questions, each lesson with a *Common mistakes* section.
- **The checkpoint is planned before it is built**: pseudocode, constants, the receipt's columns measured in a table,
  then four steps (one line, the header, the totals, the whole till). *Café Kiln* becomes *Corner Café*, with VAT at
  20% so the maths stays simple.
- Tests follow the new *Types, conversion and input* lesson.

## 1.3.0 · 2026-11-30

Module 1 rewritten as the sample for the course rewrite (owner's review before the other 17 modules).

- **Plain language for every age**: every idea starts from everyday life (recipes, sharing sweets, film lengths, a
  thermometer, egg boxes, a 12-hour clock), then the code, then what Python does step by step. Every new word is
  explained where it first appears and listed at the end of the lesson. 3,600 → 16,900 words.
- **Two new lessons**: *What is a program?* (instructions, order, a literal computer, input → process → output) and
  *Sharing and leftovers* (`//`, `%`, `**`, minutes into hours, odd and even, clock arithmetic, the full order of
  operations). Module 1 is now 7 lessons, about 3 h 40 min; existing lesson addresses are unchanged.
- **More practice**: 8 → 23 exercises, 37 quiz questions, *Common mistakes* sections with the real error messages
  (checked against the course's own Python harness).
- **Examples that travel**: no Greek names or towns in English lessons (Mia, Leo, Priya; London, Paris, Rome, Tokyo).
- **Translation-ready layout**: lessons move to `courses/<course>/en/`; a translation adds `courses/<course>/<locale>/`
  with the same file names, and `VERIFY_LOCALE` verifies it. `docs/WRITING.md` is the writing guide for every module.
- Tests follow the new Module 1 content (they use it as fixtures).

## 1.2.1 · 2026-11-30

- The arrival intro plays **every time** a visitor arrives from tobbyo.com (its links or its redirects), not only on the
  first page of a session; visitors from anywhere else still see it once per session. Moving between the Academy's own
  pages never replays it.

## 1.2.0 · 2026-11-30

- **Arrival intro** (about 2.5 seconds): Tobbyo's logo, "Academy" joining it, and the address growing from tobbyo.com
  into academy.tobbyo.com, then the screen lifts onto the page, so visitors coming from the main site see that the
  Academy is a site of its own. Once per browser session; any key or click skips it; never with reduced motion, without
  JavaScript, or on the certificate check. Decorative and hidden from assistive technology. Tests:
  `tests/e2e/intro.test.ts`.

## 1.1.0 · 2026-11-30

The Academy's own look, in the layout learners know from large course platforms.

- **Catalogue**: an introduction with the Academy's facts and actions, then courses as result rows (thumbnail, title,
  summary, team, length, lessons, exercises, level, certificate, price).
- **Course page**: a dark title band; an enrol card that floats over it and stays in view (*Start the course* becomes
  *Continue where you left off*); *What you'll learn*; *Course content* with parts, modules that open to their lessons,
  lengths, progress per module and *Expand all modules*; *Requirements*, *Description*, *Who this course is for*, the
  certificate, *Instructor*, progress export and questions. `course.yaml` gains `requirements` and `about`.
- **Lesson player**: a dark bar replaces the site header (the course, a progress ring, XP, streak); a *Course content*
  sidebar lists every module and lesson with ticks for lessons done, scrolled to the current one. On narrow screens it
  follows the lesson.
- No ratings, reviews, enrolment numbers or named instructors: the Academy has none, so none are shown.
- Tests: the site test checks the new layouts and that no such numbers appear; every page passes the accessibility audit
  in light and dark themes.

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
