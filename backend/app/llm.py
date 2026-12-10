"""Gemini call with retries and JSON validation."""
import json
import time

from google import genai
from google.genai import types

from app.config import settings
from app.prompts import SYSTEM_PROMPT

REQUIRED_BUG = ["bug_type", "root_cause", "explanation", "fixed_code", "prevention"]
VALID_VERDICTS = {"bug_found", "no_bug", "mismatch"}
_client = None


def _get_client():
    global _client
    if _client is None:
        if not settings.GEMINI_API_KEY:
            raise RuntimeError("GEMINI_API_KEY is missing in backend/.env")
        _client = genai.Client(api_key=settings.GEMINI_API_KEY)
    return _client


def _validate(data: dict) -> dict:
    verdict = str(data.get("verdict", "bug_found")).strip().lower()
    if verdict not in VALID_VERDICTS:
        verdict = "bug_found"
    data["verdict"] = verdict
    data["verdict_reason"] = str(data.get("verdict_reason", "")).strip()

    if verdict == "bug_found":
        missing = [k for k in REQUIRED_BUG if k not in data]
        if missing:
            raise ValueError(f"Model response missing keys: {missing}")
        if isinstance(data["prevention"], list):
            data["prevention"] = "\n".join(f"- {p}" for p in data["prevention"])
    else:
        if not data.get("explanation") and not data["verdict_reason"]:
            raise ValueError("Model response missing explanation for non-bug verdict")
        data.setdefault("explanation", data["verdict_reason"])
    return data


def ask_gemini(user_prompt: str, retries: int = 3) -> dict:
    last = None
    for attempt in range(retries):
        try:
            resp = _get_client().models.generate_content(
                model=settings.GEMINI_MODEL,
                contents=user_prompt,
                config=types.GenerateContentConfig(
                    system_instruction=SYSTEM_PROMPT,
                    response_mime_type="application/json",
                    temperature=0.2,
                ),
            )
            data = json.loads(resp.text)
            if isinstance(data, list):
                data = data[0]
            return _validate(data)
        except Exception as e:
            last = e
            time.sleep(5 * (attempt + 1))
    raise RuntimeError(f"Gemini failed after {retries} attempts: {last}")