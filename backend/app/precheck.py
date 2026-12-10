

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