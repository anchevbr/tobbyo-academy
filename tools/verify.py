"""
Verifies every Tobbyo Academy lesson with CPython, using the same harness the browser uses:
  - every runnable example runs without an error (unless marked `python run error`, which must fail),
  - every exercise solution passes its checks,
  - every exercise starter does NOT pass (so learners have something to do), unless `starter_passes: true`,
  - quizzes are well formed,
  - the final exam bank is well formed, every code answer is confirmed by running it, and no exam code, question or
    correct answer appears word for word in an English lesson (so the exam tests the ideas, not memory of a quiz).
Usage: python3 tools/verify.py [course-id]   (npm run verify)   (exit code 1 on any problem)
"""
import json
import os
import re
import sys
import time

ROOT = os.path.join(os.path.dirname(__file__), "..")
# Lessons live in one folder per language (courses/<course>/<locale>/); VERIFY_LOCALE=el verifies a translation.
LOCALE = os.environ.get("VERIFY_LOCALE", "en")
sys.path.insert(0, os.path.join(ROOT, "src", "academy"))
import harness  # noqa: E402

try:
    import yaml  # PyYAML
except ImportError:  # pragma: no cover
    sys.exit("PyYAML is required: pip install pyyaml")

FENCE = re.compile(r"^(`{3,})([^\n`]*)\n(.*?)^\1[ \t]*$", re.M | re.S)


def verify_course(course_id):
    base = os.path.join(ROOT, "courses", course_id)
    course = yaml.safe_load(open(os.path.join(base, "course.yaml"), encoding="utf8"))
    # A translation may give the lesson titles in its language (<locale>/course.yaml); lessons must match those.
    overlay_path = os.path.join(base, LOCALE, "course.yaml")
    titles = {}
    if LOCALE != "en" and os.path.exists(overlay_path):
        titles = (yaml.safe_load(open(overlay_path, encoding="utf8")) or {}).get("lessons") or {}
    problems, stats = [], {"lessons": 0, "examples": 0, "exercises": 0, "quiz": 0, "minutes_published": 0}
    texts = {}
    for part in course["parts"]:
        for module in part["modules"]:
            for lesson in module["lessons"]:
                path = os.path.join(base, LOCALE, module["id"], lesson["id"] + ".md")
                if not os.path.exists(path):
                    continue
                key = "{}/{}".format(module["id"], lesson["id"])
                text = open(path, encoding="utf8").read()
                texts[key] = text
                front = yaml.safe_load(text.split("---")[1])
                stats["lessons"] += 1
                expected = titles.get(key, lesson["title"])
                if front.get("title") != expected:
                    problems.append("{}: title {!r} differs from course.yaml {!r}".format(key, front.get("title"), expected))
                if not (10 <= len(str(front.get("description", ""))) <= 220):
                    problems.append("{}: description must be 10 to 220 characters (it is {})".format(key, len(str(front.get("description", "")))))
                # Lessons whose code imports a Pyodide package must declare it, or the browser will not load it.
                declared = set(front.get("packages") or [])
                # Code shown inside quiz questions is never run, so it does not need the package.
                runnable = FENCE.sub(lambda m: "" if m.group(2).strip().startswith("quiz") else m.group(0), text)
                for pkg in ("numpy",):
                    if re.search(r"^\s*(import|from)\s+" + pkg + r"\b", runnable, re.M) and pkg not in declared:
                        problems.append("{}: the lesson imports {} but does not list it under packages:".format(key, pkg))
                if front.get("status") == "published":
                    stats["minutes_published"] += lesson["minutes"]
                for ticks, info, body in FENCE.findall(text):
                    kind, *flags = info.strip().split() or [""]
                    if re.search(r"^ {0,3}" + ticks, body, re.M):
                        # Markdown would close the block at this inner fence; the outer fence needs more backticks
                        problems.append("{}: a '{}' block contains an inner {} fence; open and close the outer block with {}".format(key, kind, ticks, ticks + "`"))
                        continue
                    if kind == "python" and "run" in flags:
                        stats["examples"] += 1
                        code, _, stdin_text = body.partition("\n--- input ---\n") if "input" in flags else (body, "", "")
                        r = limited(20, harness.run, code, stdin_text.splitlines())
                        if "error" in flags and r["error"] is None:
                            problems.append("{}: example marked as error ran without one:\n{}".format(key, body))
                        elif "error" not in flags and r["error"] is not None:
                            problems.append("{}: example failed: {}\n{}".format(key, r["error"]["text"], body))
                    elif kind == "exercise":
                        stats["exercises"] += 1
                        try:
                            e = yaml.safe_load(body)
                        except yaml.YAMLError as exc:
                            problems.append("{}: exercise YAML does not parse: {}".format(key, exc))
                            continue
                        stdin = [str(x) for x in e.get("stdin", [])]
                        files = {str(k): str(v) for k, v in (e.get("files") or {}).items()}
                        t0 = time.time()
                        good = limited(20, harness.grade, e["solution"], e["tests"], stdin, files)
                        if time.time() - t0 > 3:
                            # The browser runs Python several times slower than CPython and stops programs after 10 s.
                            problems.append("{}: solution and checks of '{}' take {:.1f} s on CPython: too slow for the browser".format(key, e["title"], time.time() - t0))
                        if not good["passed"]:
                            problems.append("{}: solution of '{}' does not pass: {} {}".format(key, e["title"], good["failure"], (good["error"] or {}).get("text", "")))
                        if not e.get("starter_passes"):
                            bad = limited(5, harness.grade, e.get("starter", ""), e["tests"], stdin, files)
                            if bad["passed"]:
                                problems.append("{}: the starter of '{}' already passes the checks".format(key, e["title"]))
                        if good["checks"] == 0:
                            problems.append("{}: '{}' has no checks".format(key, e["title"]))
                    elif kind == "quiz":
                        try:
                            qs = yaml.safe_load(body)
                        except yaml.YAMLError as exc:
                            problems.append("{}: quiz YAML does not parse: {}".format(key, exc))
                            continue
                        for q in qs:
                            stats["quiz"] += 1
                            if not (0 <= q["answer"] < len(q["options"])):
                                problems.append("{}: quiz answer out of range: {}".format(key, q["q"]))
    exam_problems, exam_stats = verify_exam(base, course, texts if LOCALE == "en" else {})
    problems += exam_problems
    stats.update(exam_stats)
    return problems, stats


def _plain(option):
    """The text an option shows, without the backticks that mark code: `34` -> 34."""
    m = re.fullmatch(r"`([^`]*)`", option.strip())
    return m.group(1) if m else None


def _lines(text):
    return [line.rstrip() for line in text.strip("\n").split("\n")]


def _words(text):
    """Lower-case words separated by single spaces, so formatting and punctuation do not hide a copy."""
    return " ".join(re.findall(r"[a-z0-9_]+", text.lower()))


# Question wordings shared by many code questions; only their code has to be new.
GENERIC_QUESTIONS = {"what does this print", "which error does this program raise"}


def exam_overlap(bank, texts):
    """Exam questions whose code, wording or correct answer appears word for word in a lesson (English only)."""
    lessons = {key: " " + _words(text) + " " for key, text in texts.items()}
    # Code is compared with its punctuation, because "3 + 4" and "3 * 4" are different questions.
    sources = {key: " ".join(text.split()) for key, text in texts.items()}
    problems = []
    for q in bank.get("questions") or []:
        where = "exam {}".format(q.get("id", "?"))
        code_lines = [line for line in (q.get("code") or "").split("\n") if line.strip() and not line.strip().startswith(("import ", "from "))]
        pieces = []
        if code_lines:
            code = " ".join(" ".join(code_lines).split())
            for key, source in sources.items():
                if code in source:
                    problems.append("{}: its code appears word for word in {}; write new code or wording for the exam".format(where, key))
                    break
        question = _words(str(q.get("q", "")))
        if question not in GENERIC_QUESTIONS:
            pieces.append(("question", question, 26))
        opts = q.get("options") or []
        if isinstance(q.get("answer"), int) and 0 <= q["answer"] < len(opts):
            pieces.append(("correct answer", _words(str(opts[q["answer"]])), 31))
        for what, words, shortest in pieces:
            if len(words) < shortest:
                continue
            for key, lesson in lessons.items():
                if " " + words + " " in lesson:
                    problems.append("{}: its {} appears word for word in {}; write new code or wording for the exam".format(where, what, key))
                    break
    return problems


def verify_exam(base, course, texts=None):
    """The final exam bank: well formed, enough questions per part and module, every code answer checked by running it,
    and nothing copied word for word from the lessons."""
    path = os.path.join(base, "exam.yaml")
    if not os.path.exists(path):
        return [], {}
    problems = []
    try:
        bank = yaml.safe_load(open(path, encoding="utf8"))
    except yaml.YAMLError as exc:
        return ["exam.yaml does not parse: {}".format(exc)], {}
    part_of = {m["id"]: i for i, p in enumerate(course["parts"]) for m in p["modules"]}
    draw = bank.get("draw") or []
    if len(draw) != len(course["parts"]):
        problems.append("exam: draw needs one number per part ({} parts)".format(len(course["parts"])))
    seen, per_part, per_module = set(), [0] * len(course["parts"]), {}
    for q in bank.get("questions") or []:
        qid = q.get("id", "?")
        where = "exam {}".format(qid)
        if qid in seen:
            problems.append(where + ": duplicate id")
        seen.add(qid)
        if q.get("module") not in part_of:
            problems.append(where + ": unknown module {}".format(q.get("module")))
            continue
        opts = q.get("options") or []
        if not (2 <= len(opts) <= 5) or len(set(opts)) != len(opts):
            problems.append(where + ": needs 2 to 5 different options")
            continue
        if not isinstance(q.get("answer"), int) or not (0 <= q["answer"] < len(opts)):
            problems.append(where + ": answer out of range")
            continue
        per_part[part_of[q["module"]]] += 1
        per_module[q["module"]] = per_module.get(q["module"], 0) + 1
        check = q.get("check")
        if check and not q.get("code"):
            problems.append(where + ": check '{}' needs code".format(check))
            continue
        if check == "output":
            expected = q.get("expect") if q.get("expect") is not None else _plain(opts[q["answer"]])
            if expected is None:
                problems.append(where + ": the correct option is not in backticks; give the printed text in expect")
                continue
            r = limited(20, harness.run, q["code"], [], {})
            if r["error"] is not None:
                problems.append(where + ": the code fails: " + r["error"]["text"])
            elif _lines(r["output"]) != _lines(expected):
                problems.append(where + ": the code prints {!r}, not {!r}".format(r["output"], expected))
            else:
                for i, o in enumerate(opts):
                    if i != q["answer"] and _plain(o) is not None and _lines(_plain(o)) == _lines(r["output"]):
                        problems.append(where + ": option {} also matches the output".format(i))
        elif check == "raises":
            r = limited(20, harness.run, q["code"], [], {})
            name = q.get("raises", "")
            if r["error"] is None or r["error"]["type"] != name:
                problems.append(where + ": expected {} but got {}".format(name, (r["error"] or {}).get("type", "no error")))
            elif name not in opts[q["answer"]] or any(name in o for i, o in enumerate(opts) if i != q["answer"]):
                problems.append(where + ": only the correct option should name {}".format(name))
        elif check is not None:
            problems.append(where + ": unknown check {}".format(check))
    for i, n in enumerate(draw):
        if per_part[i] < 3 * n:
            problems.append("exam: part {} has {} questions; drawing {} needs at least {}".format(i + 1, per_part[i], n, 3 * n))
    for m in part_of:
        if per_module.get(m, 0) < 3:
            problems.append("exam: module {} has {} questions; at least 3 are needed".format(m, per_module.get(m, 0)))
    problems += exam_overlap(bank, texts or {})
    return problems, {"exam_questions": len(seen), "exam_per_part": per_part}


class TimeLimit(Exception):
    """Raised inside a run that exceeds the verifier's time limit (the browser stops programs after 10 s)."""


def limited(seconds, f, *args):
    """Run f(*args) with a time limit. A starter that runs out of time simply counts as failing."""
    import signal

    def stop(_sig, _frame):
        raise TimeLimit("ran for more than {} s".format(seconds))

    old = signal.signal(signal.SIGALRM, stop)
    signal.setitimer(signal.ITIMER_REAL, seconds)
    try:
        return f(*args)
    finally:
        signal.setitimer(signal.ITIMER_REAL, 0)
        signal.signal(signal.SIGALRM, old)


def check_harness_loads_like_pyodide():
    """Pyodide executes the harness as __main__ on sys.platform 'emscripten', where reading stdin fails."""
    import io
    source = open(harness.__file__, encoding="utf8").read()

    class NoStdin(io.TextIOBase):
        def read(self, *args):
            raise OSError(29, "I/O error (no stdin in a browser worker)")

    saved = sys.platform, sys.stdin
    sys.platform, sys.stdin = "emscripten", NoStdin()
    try:
        ns = {"__name__": "__main__"}
        exec(compile(source, "harness.py", "exec"), ns)
        out = json.loads(ns["_tobbyo_entry"](json.dumps({"mode": "run", "code": "print(6 * 7)"})))
        if out["output"] != "42\n" or out["error"] is not None:
            return ["harness under Pyodide conditions gave an unexpected result: {}".format(out)]
    except Exception as exc:  # noqa: BLE001 - report any failure to load
        return ["harness cannot be loaded the way Pyodide loads it: {}: {}".format(type(exc).__name__, exc)]
    finally:
        sys.platform, sys.stdin = saved
    return []


if __name__ == "__main__":
    started = time.time()
    harness_problems = check_harness_loads_like_pyodide()
    for p in harness_problems:
        print(" - " + p)
    courses = sys.argv[1:] or [d for d in os.listdir(os.path.join(ROOT, "courses")) if os.path.isdir(os.path.join(ROOT, "courses", d))]
    failed = bool(harness_problems)
    for cid in courses:
        problems, stats = verify_course(cid)
        print(json.dumps({"course": cid, **stats, "problems": len(problems), "seconds": round(time.time() - started, 1)}))
        for p in problems:
            print(" - " + p)
        failed = failed or bool(problems)
    sys.exit(1 if failed else 0)
