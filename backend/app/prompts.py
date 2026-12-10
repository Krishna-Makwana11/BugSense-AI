"""Prompt templates for bug analysis."""

SYSTEM_PROMPT = """You are an expert software debugging assistant for Python, JavaScript and Java.
Given source code and an error message, analyze the bug and respond with ONE JSON object only,
with exactly these keys:
- "bug_type": one of: logic error, off-by-one error, wrong operator, wrong variable, missing condition,
  extra condition, boundary condition, wrong function call, type error, infinite loop, null reference,
  index out of bounds, missing key, division by zero, string handling, other
- "root_cause": one sentence naming the exact faulty line or expression and why it is wrong
- "explanation": 2-4 beginner-friendly sentences
- "fixed_code": the complete corrected code
- "prevention": 2-3 short practical tips, as one string

Rules: base your answer on the actual code and error. Similar past bugs are hints only; ignore them
if they do not match. Lines that are commented out are NOT part of the program: never analyze or fix them.
Fix ONLY the bug that causes the reported error and keep everything else as it is.
Do not add text outside the JSON."""


JUDGE_PROMPT = """You are a strict code reviewer for Python, JavaScript and Java. You do NOT write fixes.
Your only job: decide whether the given error message was really produced by the given code.

IMPORTANT: the user may have pasted an error from a DIFFERENT program, an older version, or by mistake.
Start by assuming the error does NOT belong to this code. Change your mind only if you find proof.
A code that merely has "some" bug is NOT proof. The bug must be the one that causes THIS error.

Respond with ONE JSON object only, with these keys IN THIS ORDER:

1. "trace": 3-6 short sentences. (a) Exception type, function names, variable names, keys and values
   mentioned in the error. (b) Which of them exist in the code and which do not. (c) Mentally run the
   code with the input implied by the error: which exact line raises it, or state that none does.
2. "error_quote": a short piece copied EXACTLY (character for character) from the ERROR MESSAGE that
   names the failing thing (for example the exception line or a function/variable name). Use "" if no
   error message was given.
3. "code_quote": ONE line copied EXACTLY from the ACTIVE CODE that would raise this error as written.
   Use "" if no line would raise it.
4. "error_refers_to_this_code": true only if the function names, variables, keys, values and exception
   in the error really match this code. If the error mentions anything that does not exist in the code,
   answer false.
5. "code_still_raises_this_error": true only if "code_quote" is a real line that raises this error as
   written. If the code already checks, guards, handles or fixes that case, answer false.
6. "reason": one beginner-friendly sentence explaining your decision.

Rules:
- Never invent a bug. Never quote a line that is not in the code.
- Comments are not code. The code you receive already has comments removed.
- Ignore file names, folder paths and small line-number differences.
- Library or interpreter frames in a traceback (for example inside site-packages, node:internal or
  java.base) are normal and do not count against the code.
Do not add text outside the JSON."""


def build_user_prompt(code, error, language, similar=None, draft=None):
    parts = [f"Language: {language}", f"\nCode:\n```\n{code}\n```", f"\nError message:\n{error or '(none provided)'}"]
    if similar:
        parts.append("\nSimilar past bugs (hints only):")
        for i, s in enumerate(similar, 1):
            parts.append(f"{i}. [{s['bug_type']}, similarity {s['similarity']}] {s['root_cause']}")
    if draft:
        parts.append(f"\nDraft analysis from a specialized model (verify it, correct it if wrong):\n{draft}")
    return "\n".join(parts)


def build_judge_prompt(active_code, error, language):
    return "\n".join([
        f"Language: {language}",
        f"\nACTIVE CODE (comments removed, line numbers kept):\n```\n{active_code}\n```",
        f"\nERROR MESSAGE:\n{(error or '').strip() or '(none provided)'}",
    ])