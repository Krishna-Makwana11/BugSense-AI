"""Deterministic checks that run BEFORE any AI call (Python, JavaScript, Java)."""
import io
import re
import tokenize


def _strip_c_style(code: str) -> str:
    """Blank out // and /* */ comments (JavaScript, Java). Strings are kept. Line numbers are preserved."""
    code = code.replace("\r\n", "\n")
    out, i, n = [], 0, len(code)
    while i < n:
        c = code[i]
        nxt = code[i + 1] if i + 1 < n else ""
        if c == "/" and nxt == "/":
            while i < n and code[i] != "\n":
                i += 1
        elif c == "/" and nxt == "*":
            i += 2
            while i < n and not (code[i] == "*" and i + 1 < n and code[i + 1] == "/"):
                if code[i] == "\n":
                    out.append("\n")
                i += 1
            i += 2
            out.append(" ")
        elif c in "\"'`":
            quote = c
            out.append(c)
            i += 1
            while i < n:
                ch = code[i]
                out.append(ch)
                i += 1
                if ch == "\\" and i < n:
                    out.append(code[i])
                    i += 1
                    continue
                if ch == quote or (ch == "\n" and quote != "`"):
                    break
        else:
            out.append(c)
            i += 1
    return "".join(out)


def _blank(lines, srow, scol, erow, ecol):
    for r in range(srow, erow + 1):
        line = lines[r - 1]
        a = scol if r == srow else 0
        b = ecol if r == erow else len(line)
        lines[r - 1] = line[:a] + " " * (b - a) + line[b:]


def _strip_python(code: str) -> str:
    """Blank out # comments and bare string statements (docstrings / '''commented code''')."""
    code = code.replace("\r\n", "\n")
    lines = code.split("\n")
    try:
        toks = list(tokenize.generate_tokens(io.StringIO(code).readline))
    except (tokenize.TokenError, IndentationError, SyntaxError):
        return "\n".join("" if l.strip().startswith("#") else l for l in lines)

    for t in toks:
        if t.type == tokenize.COMMENT:
            _blank(lines, t.start[0], t.start[1], t.end[0], t.end[1])

    sig = [i for i, t in enumerate(toks) if t.type not in (tokenize.NL, tokenize.COMMENT)]
    for k, idx in enumerate(sig):
        t = toks[idx]
        if t.type != tokenize.STRING:
            continue
        prev = toks[sig[k - 1]].type if k > 0 else None
        nxt = toks[sig[k + 1]].type if k + 1 < len(sig) else None
        if prev in (None, tokenize.NEWLINE, tokenize.INDENT, tokenize.DEDENT) and \
                nxt in (None, tokenize.NEWLINE, tokenize.ENDMARKER):
            _blank(lines, t.start[0], t.start[1], t.end[0], t.end[1])
    return "\n".join(lines)


def strip_comments(code: str, language: str) -> str:
    return _strip_python(code) if language == "Python" else _strip_c_style(code)


def has_executable_code(code: str, language: str) -> bool:
    return bool(re.search(r"[A-Za-z0-9_]", strip_comments(code, language)))


def normalize(code: str, language: str) -> str:
    """Comparable form of code (comments removed). Python keeps indentation because it matters."""
    s = strip_comments(code, language)
    if language == "Python":
        return "\n".join(l.rstrip() for l in s.split("\n") if l.strip())
    return re.sub(r"\s+", "", s)


_SIGNALS = {
    "Python": [
        r"Traceback \(most recent call last\)",
        r'File ".*", line \d+',
        r"\b(IndentationError|ZeroDivisionError|KeyError|IndexError|AttributeError|NameError|"
        r"UnboundLocalError|ModuleNotFoundError|ImportError|RecursionError|StopIteration)\b",
    ],
    "JavaScript": [
        r"\bReferenceError\b", r"\bat .*\.js:\d+:\d+", r"node:internal",
        r"Cannot read propert(y|ies) of (undefined|null)", r"\bis not a function\b", r"\bRangeError\b",
    ],
    "Java": [
        r"Exception in thread", r"\bjava\.(lang|util|io)\.\w+", r"\bat .*\.java:\d+",
        r"\.java:\d+: error", r"cannot find symbol",
        r"\b\w*(NullPointer|ArrayIndexOutOfBounds|ClassCast|NumberFormat|StringIndexOutOfBounds|"
        r"IllegalArgument|IllegalState|ConcurrentModification|Arithmetic)\w*Exception\b",
    ],
}


def error_language_problem(error: str, language: str):
    """Returns a message if the error clearly belongs to a different language, else None."""
    if not error or not error.strip():
        return None
    matched = [lang for lang, pats in _SIGNALS.items() if any(re.search(p, error) for p in pats)]
    if matched and language not in matched:
        return (f"This error message looks like a {' / '.join(matched)} error, "
                f"but the selected language is {language}.")
    return None


# ---------- Does the error really belong to THIS code? (no AI) ----------
_LIB_HINT = re.compile(
    r"(site-packages|[/\\]lib[/\\]|[/\\]usr[/\\]|node_modules|node:|<frozen|"
    r"^java\.|^javax\.|^jdk\.|^sun\.)"
)
_IGNORE_FUNCS = {
    "Object", "Module", "Function", "Array", "Promise", "anonymous", "new",
    "Timeout", "process", "main", "<init>", "<clinit>", "lambda",
}
_PLAUSIBLE = {
    "Python": [
        (r"ZeroDivisionError", r"[/%]|divmod", "division-by-zero error"),
        (r"\bKeyError\b", r"\[|\.pop\(|\bdel\b", "missing-key error"),
        (r"\bIndexError\b", r"\[|\.pop\(", "list-index error"),
    ],
    "Java": [
        (r"ArithmeticException|/ by zero", r"[/%]", "division-by-zero error"),
        (r"ArrayIndexOutOfBounds", r"\[", "array-index error"),
        (r"StringIndexOutOfBounds", r"charAt|substring|\[", "string-index error"),
        (r"NumberFormatException", r"parse|valueOf|Integer|Double|Long|Float", "number-parsing error"),
    ],
}


def _has_word(name: str, text: str) -> bool:
    return re.search(r"(?<![\w$])" + re.escape(name) + r"(?![\w$])", text) is not None


def error_code_problem(error: str, code: str, language: str):
    """Returns a message if names/functions in the error do not exist in the code, else None."""
    if not error or not error.strip():
        return None
    active = strip_comments(code, language)
    funcs, symbols = [], []

    if language == "Python":
        for fname, func in re.findall(r'File "([^"]+)", line \d+, in ([A-Za-z_]\w*)', error):
            if not _LIB_HINT.search(fname):
                funcs.append(func)
        symbols += re.findall(r"name '([A-Za-z_]\w*)' is not defined", error)
        symbols += re.findall(r"variable '([A-Za-z_]\w*)'", error)
        symbols += re.findall(r"has no attribute '([A-Za-z_]\w*)'", error)
        symbols += re.findall(r"unexpected keyword argument '([A-Za-z_]\w*)'", error)

    elif language == "JavaScript":
        for func, loc in re.findall(r"at (?:async |new )?([A-Za-z_$][\w$.]*)\s+\(([^)]*)\)", error):
            if not _LIB_HINT.search(loc):
                funcs.append(func.split(".")[-1])
        symbols += re.findall(r"([A-Za-z_$][\w$]*) is not defined", error)
        symbols += re.findall(r"\(reading '([\w$]+)'\)", error)
        symbols += re.findall(r"\(setting '([\w$]+)'\)", error)
        symbols += [s.split(".")[-1] for s in re.findall(r"([\w$.]+) is not a function", error)]

    elif language == "Java":
        for qual, meth in re.findall(r"at ((?:[\w$]+\.)+)([\w$<>]+)\(", error):
            if not _LIB_HINT.search(qual):
                funcs.append(meth)
        symbols += re.findall(r"symbol:\s+(?:variable|method|class)\s+([\w$]+)", error)

    problems = []
    miss = sorted({f for f in funcs if f not in _IGNORE_FUNCS and not _has_word(f, active)})
    if miss:
        problems.append("the function/method " + ", ".join(f"'{m}'" for m in miss)
                        + " from the error does not exist in your code")
    miss = sorted({s for s in symbols if not _has_word(s, active)})
    if miss:
        problems.append("the name " + ", ".join(f"'{m}'" for m in miss)
                        + " from the error never appears in your code")
    for pattern, needs, what in _PLAUSIBLE.get(language, []):
        if re.search(pattern, error) and not re.search(needs, active):
            problems.append(f"the error is a {what}, but your code has nothing that could cause it")

    if problems:
        return "The error message does not match this code: " + "; ".join(problems) + "."
    return None