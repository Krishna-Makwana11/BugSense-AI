"""Main analysis pipeline: pre-checks -> judge -> (RAG + optional fine-tuned draft) -> fix."""
import re

import requests

from app.config import settings
from app.llm import ask_gemini, ask_json
from app.precheck import (
    error_code_problem,
    error_language_problem,
    has_executable_code,
    normalize,
    strip_comments,
)
from app.prompts import JUDGE_PROMPT, build_judge_prompt, build_user_prompt

MIN_SIMILARITY = 0.5
JUDGE_KEYS = [
    "trace", "error_quote", "code_quote",
    "error_refers_to_this_code", "code_still_raises_this_error", "reason",
]


def get_similar(code, error, language, k=3):
    try:
        from rag.retriever import search_similar
        results = search_similar(code, error, language, k=k)
        return [r for r in results if r["similarity"] >= MIN_SIMILARITY]
    except Exception as e:
        print("RAG unavailable:", e)
        return []


def get_draft(code, error, language):
    """Asks the fine-tuned model (running on Colab) for a first-pass analysis."""
    if not settings.FINETUNED_MODEL_URL:
        return None
    try:
        r = requests.post(
            settings.FINETUNED_MODEL_URL.rstrip("/") + "/draft",
            json={"language": language, "code": code, "error_message": error},
            headers={"x-token": settings.FINETUNED_MODEL_TOKEN},
            timeout=180,
        )
        r.raise_for_status()
        return r.json()["draft"]
    except Exception as e:
        print("Fine-tuned model unavailable, continuing with Gemini only:", e)
        return None


def _as_bool(value) -> bool:
    if isinstance(value, str):
        return value.strip().lower() in ("true", "yes", "1")
    return bool(value)


def _ws(text: str) -> str:
    return re.sub(r"\s+", " ", str(text or "")).strip()


def _quote_in(quote, text) -> bool:
    """True only if the quoted text really exists in the text (whitespace-insensitive)."""
    q = _ws(quote)
    return bool(q) and q in _ws(text)


def _special(kind, reason, detail, code, model):
    """Same response fields as a normal report, so the API contract and database stay unchanged."""
    return {
        "bug_type": kind,
        "root_cause": reason,
        "explanation": detail,
        "fixed_code": code,
        "prevention": "",
        "similar_bugs": [],
        "model_used": model,
    }


MISMATCH_HELP = (
    "Make sure you pasted the error that was produced by running this exact code, "
    "and that the selected language is correct."
)


def analyze(code: str, error: str, language: str) -> dict:
    gemini = settings.GEMINI_MODEL
    has_error = bool((error or "").strip())

    # 1) Everything is commented out -> nothing to analyze (no AI call)
    if not has_executable_code(code, language):
        return _special(
            "mismatch",
            "All of the code you pasted is commented out, so there is nothing to analyze.",
            "Remove the comment markers (# or // or /* */ or triple quotes) from the code you want "
            "checked, then run the analysis again.",
            code, "pre-check (no AI used)",
        )

    # 2) Error clearly belongs to another language (no AI call)
    problem = error_language_problem(error, language)
    if problem:
        return _special("mismatch", problem, MISMATCH_HELP, code, "pre-check (no AI used)")

    # 3) Names / functions in the error do not exist in the code (no AI call)
    problem = error_code_problem(error, code, language)
    if problem:
        return _special("mismatch", problem, MISMATCH_HELP, code, "pre-check (no AI used)")

    # 4) Strict judge: must quote real evidence from the error and from the code
    active = strip_comments(code, language)
    judge = ask_json(JUDGE_PROMPT, build_judge_prompt(active, error, language), JUDGE_KEYS, temperature=0.0)
    reason = str(judge["reason"]).strip()
    refers = _as_bool(judge["error_refers_to_this_code"]) if has_error else True
    raises_claim = _as_bool(judge["code_still_raises_this_error"])

    if has_error and refers and not _quote_in(judge.get("error_quote"), error):
        refers = False                                   # evidence from the error was invented
    raises_verified = raises_claim and _quote_in(judge.get("code_quote"), active)

    if not refers:
        return _special(
            "mismatch", reason or "The error message does not match this code.",
            "The functions, variables or error type in your message do not match this code. " + MISMATCH_HELP,
            code, gemini,
        )
    if not raises_claim:
        return _special(
            "no bug", reason or "This code looks correct and would not cause this error.",
            "Your code already handles this case, so it would not produce the error you pasted. "
            "The error message is probably from an older version of the code. "
            "If you still see a problem, run the code again and paste the latest error.",
            code, gemini,
        )
    if not raises_verified:
        return _special(
            "mismatch", "Could not link this error to any specific line of your code.",
            MISMATCH_HELP, code, gemini,
        )

    # 5) Real, verified bug -> RAG + optional draft + fix
    similar = get_similar(code, error, language)
    draft = get_draft(code, error, language)
    prompt = build_user_prompt(code, error, language, similar=similar, draft=draft)
    report = ask_gemini(prompt)

    # 6) Safety net: a "fix" that changes nothing means the code was already correct
    if normalize(report["fixed_code"], language) == normalize(code, language):
        return _special(
            "no bug", reason or "This code looks correct and would not cause this error.",
            "The suggested fix was identical to your code, so there is nothing to change. "
            "The error message is probably from an older version of the code.",
            code, gemini,
        )

    report["similar_bugs"] = [
        {"title": f"{s['bug_type']} (similarity {s['similarity']})", "fix": s["root_cause"]}
        for s in similar
    ]
    report["model_used"] = gemini + (" + fine-tuned draft" if draft else "")
    return report