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
if they do not match. Do not add text outside the JSON."""


def build_user_prompt(code, error, language, similar=None, draft=None):
    parts = [f"Language: {language}", f"\nCode:\n```\n{code}\n```", f"\nError message:\n{error or '(none provided)'}"]
    if similar:
        parts.append("\nSimilar past bugs (hints only):")
        for i, s in enumerate(similar, 1):
            parts.append(f"{i}. [{s['bug_type']}, similarity {s['similarity']}] {s['root_cause']}")
    if draft:
        parts.append(f"\nDraft analysis from a specialized model (verify it, correct it if wrong):\n{draft}")
    return "\n".join(parts)