"""
Tobbyo Academy code harness.

Runs a learner's code and, for exercises, the checks that grade it. The same file runs in the browser
(Pyodide, inside a Web Worker) and on CPython (exercise verification and tests), so behaviour is identical.
Entry point: _tobbyo_entry(payload_json) -> result_json
"""
import builtins
import io
import json
import linecache
import os
import shutil
import sys
import tempfile
import traceback

_FILE = "<your code>"


class CheckFailed(Exception):
    """Raised by check() when an exercise check does not pass."""


_HINTS = {
    "NameError": "Python does not know this name yet. Check the spelling, and make sure it is defined (assigned) before you use it.",
    "SyntaxError": "Python could not read this line. Look for a missing colon, bracket or quote, near the place marked with ^.",
    "IndentationError": "The indentation (spaces at the start of lines) is not consistent. Blocks under if, for, while and def need the same indent, usually 4 spaces.",
    "TypeError": "An operation got a value of the wrong type, for example adding text to a number. Convert one of them, e.g. str(number) or int(text).",
    "ZeroDivisionError": "Division by zero is not defined. Check the value you divide by before dividing.",
    "IndexError": "You asked for a position that does not exist. Remember positions start at 0 and the last one is len(...) - 1.",
    "KeyError": "This key is not in the dictionary. Check its spelling, or use .get(key) to get None instead of an error.",
    "ValueError": "The value has the right type but cannot be used, for example int('hello').",
    "AttributeError": "This value does not have that method or attribute. Check the spelling and the type of the value.",
    "UnboundLocalError": "This name is assigned somewhere in the function, so Python treats it as local in the whole function, but here it is used before it has a value. Pass the value in as a parameter, or assign it first.",
    "AssertionError": "An assert found that its condition was False. The assert line says what was expected; compare it with what your code actually produced.",
    "RecursionError": "The function keeps calling itself without stopping. Check the base case.",
    "EOFError": "The program asked for more input than was provided. Add another line in the Program input box.",
    "ModuleNotFoundError": "This module is not available here. Check the name; only the standard library and the packages used in the course are installed.",
}

# The same hints in Greek (draft, to be reviewed by a native speaker with the rest of the Greek interface).
_HINTS_EL = {
    "NameError": "Η Python δεν ξέρει ακόμη αυτό το όνομα. Έλεγξε την ορθογραφία, και βεβαιώσου ότι ορίζεται (παίρνει τιμή) πριν το χρησιμοποιήσεις.",
    "SyntaxError": "Η Python δεν μπόρεσε να διαβάσει αυτή τη γραμμή. Ψάξε για άνω-κάτω τελεία, παρένθεση ή εισαγωγικό που λείπει, κοντά στο σημάδι ^.",
    "IndentationError": "Η εσοχή (τα κενά στην αρχή των γραμμών) δεν είναι σταθερή. Τα μπλοκ κάτω από if, for, while και def θέλουν την ίδια εσοχή, συνήθως 4 κενά.",
    "TypeError": "Μια πράξη πήρε τιμή λάθος τύπου, για παράδειγμα κείμενο συν αριθμό. Μετάτρεψε το ένα από τα δύο, π.χ. str(number) ή int(text).",
    "ZeroDivisionError": "Η διαίρεση με το μηδέν δεν ορίζεται. Έλεγξε την τιμή με την οποία διαιρείς πριν διαιρέσεις.",
    "IndexError": "Ζήτησες μια θέση που δεν υπάρχει. Θυμήσου ότι οι θέσεις ξεκινούν από το 0 και η τελευταία είναι len(...) - 1.",
    "KeyError": "Αυτό το κλειδί δεν υπάρχει στο λεξικό. Έλεγξε την ορθογραφία του, ή χρησιμοποίησε .get(key) για να πάρεις None αντί για σφάλμα.",
    "ValueError": "Η τιμή έχει σωστό τύπο αλλά δεν μπορεί να χρησιμοποιηθεί, για παράδειγμα int('hello').",
    "AttributeError": "Αυτή η τιμή δεν έχει αυτή τη μέθοδο ή αυτό το χαρακτηριστικό. Έλεγξε την ορθογραφία και τον τύπο της τιμής.",
    "UnboundLocalError": "Σε αυτό το όνομα δίνεται τιμή κάπου μέσα στη συνάρτηση, οπότε η Python το θεωρεί τοπικό σε όλη τη συνάρτηση, αλλά εδώ χρησιμοποιείται πριν πάρει τιμή. Δώσ' το ως παράμετρο, ή δώσε του τιμή πρώτα.",
    "AssertionError": "Ένα assert βρήκε ότι η συνθήκη του ήταν False. Η γραμμή του assert λέει τι περιμέναμε· σύγκρινέ το με αυτό που έβγαλε ο κώδικάς σου.",
    "RecursionError": "Η συνάρτηση καλεί συνέχεια τον εαυτό της χωρίς να σταματά. Έλεγξε τη βασική περίπτωση.",
    "EOFError": "Το πρόγραμμα ζήτησε περισσότερη είσοδο από όση δόθηκε. Πρόσθεσε άλλη μία γραμμή στο πλαίσιο Είσοδος προγράμματος.",
    "ModuleNotFoundError": "Αυτό το module δεν είναι διαθέσιμο εδώ. Έλεγξε το όνομα· είναι εγκατεστημένα μόνο η βασική βιβλιοθήκη και τα πακέτα που χρησιμοποιεί το σεμινάριο.",
}

# Other messages the harness writes, by language. The page sends its language with each request.
_TEXT = {
    "en": {"hints": _HINTS, "repeated": "  [the same lines repeated {} more times]\n", "more": "  [... {} more lines ...]\n",
           "stopped": "Your code stopped with an error, so the checks could not run.", "check": "A check did not pass.",
           "crashed": "A check could not run: {}: {}"},
    "el": {"hints": _HINTS_EL, "repeated": "  [οι ίδιες γραμμές επαναλήφθηκαν άλλες {} φορές]\n", "more": "  [... άλλες {} γραμμές ...]\n",
           "stopped": "Ο κώδικάς σου σταμάτησε με σφάλμα, οπότε οι έλεγχοι δεν μπόρεσαν να τρέξουν.", "check": "Ένας έλεγχος δεν πέτυχε.",
           "crashed": "Ένας έλεγχος δεν μπόρεσε να τρέξει: {}: {}"},
}
_LOCALE = {"value": "en"}


def _t():
    return _TEXT.get(_LOCALE["value"], _TEXT["en"])


def _friendly_error(exc):
    """Traceback limited to the learner's own code, plus a plain-language hint."""
    name = type(exc).__name__
    if isinstance(exc, SyntaxError):
        lines = traceback.format_exception_only(type(exc), exc)
        text = "".join(lines).replace('File "<your code>", ', "")
        line = exc.lineno
    else:
        frames = [f for f in traceback.extract_tb(exc.__traceback__) if f.filename == _FILE]
        line = frames[-1].lineno if frames else None
        parts, previous, repeats = [], None, 0
        for f in frames:
            here = (f.lineno, f.name)
            repeats = repeats + 1 if here == previous else 0
            previous = here
            if repeats >= 3:  # deep recursion: collapse identical frames, as CPython does
                continue
            parts.append("  line {}{}\n".format(f.lineno, ", in " + f.name if f.name != "<module>" else ""))
            if f.line:
                parts.append("    " + f.line + "\n")
        collapsed = len(frames) - sum(1 for p in parts if p.startswith("  line"))
        if collapsed:
            parts.append(_t()["repeated"].format(collapsed))
        if len(parts) > 60:  # any other very deep traceback: keep the start and the end
            parts = parts[:20] + [_t()["more"].format(len(parts) - 40)] + parts[-20:]
        text = ("Traceback (most recent call last):\n" + "".join(parts) if parts else "") + "{}: {}".format(name, exc)
    return {"type": name, "message": str(exc), "line": line, "text": text.rstrip(), "hint": _t()["hints"].get(name, "")}


def _make_input(stdin_lines, out):
    queue = list(stdin_lines or [])

    def _input(prompt=""):
        out.write(str(prompt))
        if not queue:
            raise EOFError("input() was called, but there is no more program input")
        value = str(queue.pop(0))
        out.write(value + "\n")  # echo, as a terminal would show it
        return value

    return _input


class _Workdir:
    """Each run starts in a fresh, empty working folder, holding only the files the exercise provides.

    Programs can create and read files there freely; the folder is removed afterwards, so runs never affect each other.
    """

    def __init__(self, files=None):
        self.files = files or {}

    def __enter__(self):
        self.previous = os.getcwd()
        self.path = tempfile.mkdtemp(prefix="run-")
        for name, content in self.files.items():
            name = str(name).replace("\\", "/")
            if name.startswith("/") or ".." in name.split("/"):
                continue  # only plain relative names
            target = os.path.join(self.path, name)
            os.makedirs(os.path.dirname(target), exist_ok=True)
            with open(target, "w", encoding="utf8", newline="") as fh:
                fh.write(str(content))
        os.chdir(self.path)
        sys.path.insert(0, self.path)  # so the program can import modules the exercise provides, such as shop.py
        return self.path

    def __exit__(self, *exc):
        os.chdir(self.previous)
        if self.path in sys.path:
            sys.path.remove(self.path)
        sys.path_importer_cache.pop(self.path, None)
        for name, module in list(sys.modules.items()):  # forget those modules, so the next run imports them afresh
            if (getattr(module, "__file__", None) or "").startswith(self.path):
                del sys.modules[name]
        shutil.rmtree(self.path, ignore_errors=True)
        return False


def _execute(code, ns, stdin_lines):
    out = io.StringIO()
    saved = sys.stdout, sys.stderr, builtins.input
    sys.stdout = out
    sys.stderr = out
    builtins.input = _make_input(stdin_lines, out)
    error = None
    linecache.cache[_FILE] = (len(code), None, code.splitlines(True), _FILE)  # so tracebacks can show the learner's lines
    try:
        exec(compile(code, _FILE, "exec"), ns)
    except SystemExit:
        pass
    except BaseException as exc:  # report every learner error, including KeyboardInterrupt
        error = _friendly_error(exc)
    finally:
        sys.stdout, sys.stderr, builtins.input = saved
    return out.getvalue(), error


def run(code, stdin_lines=None, files=None):
    ns = {"__name__": "__main__"}
    with _Workdir(files):
        output, error = _execute(code, ns, stdin_lines)
    return {"output": output, "error": error}


def grade(code, tests, stdin_lines=None, files=None):
    """Run the learner's code, then the exercise checks in the same namespace (and the same working folder)."""
    with _Workdir(files):
        return _grade(code, tests, stdin_lines, files)


def _rerun(code, inputs, files):
    with _Workdir(files):
        return _execute(code, {"__name__": "__main__"}, inputs)[0]


def _grade(code, tests, stdin_lines, files):
    ns = {"__name__": "__main__"}
    output, error = _execute(code, ns, stdin_lines)
    result = {"output": output, "error": error, "passed": False, "checks": 0, "failure": None}
    if error is not None:
        result["failure"] = _t()["stopped"]
        return result
    counter = {"n": 0}

    def check(condition, message=None):
        counter["n"] += 1
        if not condition:
            raise CheckFailed(message if message is not None else _t()["check"])

    env = dict(ns)
    env.update({
        "check": check,
        "output": output,
        "source": code,
        "output_lines": [line.rstrip() for line in output.strip().splitlines()],
        "run_again": lambda inputs=None: _rerun(code, inputs, files),
        "defined": lambda name: name in ns,
    })
    saved = sys.stdout
    sys.stdout = io.StringIO()  # checks should not print into the learner's output
    try:
        exec(compile(tests, "<checks>", "exec"), env)
        result["passed"] = True
    except CheckFailed as exc:
        result["failure"] = str(exc)
    except Exception as exc:  # a check that crashes is reported as a failure, with the reason
        result["failure"] = _t()["crashed"].format(type(exc).__name__, exc)
    finally:
        sys.stdout = saved
    result["checks"] = counter["n"]
    return result


def _tobbyo_entry(payload_json):
    p = json.loads(payload_json)
    _LOCALE["value"] = p.get("locale") or "en"
    if p.get("mode") == "grade":
        return json.dumps(grade(p["code"], p["tests"], p.get("stdin"), p.get("files")))
    return json.dumps(run(p["code"], p.get("stdin"), p.get("files")))


# CPython bridge for verification and tests: payload on stdin, result on stdout.
# Pyodide also runs this file as __main__, but a browser worker has no stdin, so it must never run there.
if __name__ == "__main__" and sys.platform != "emscripten":
    sys.stdout.write(_tobbyo_entry(sys.stdin.read()))
