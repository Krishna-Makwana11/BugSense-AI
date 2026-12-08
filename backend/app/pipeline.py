"""Main analysis pipeline: RAG retrieval -> (optional fine-tuned draft) -> Gemini."""
import requests

from app.config import settings
from app.llm import ask_gemini
from app.prompts import build_user_prompt

MIN_SIMILARITY = 0.5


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


def analyze(code: str, error: str, language: str) -> dict:
    similar = get_similar(code, error, language)
    draft = get_draft(code, error, language)
    prompt = build_user_prompt(code, error, language, similar=similar, draft=draft)
    report = ask_gemini(prompt)
    report["similar_bugs"] = [
        {"title": f"{s['bug_type']} (similarity {s['similarity']})", "fix": s["root_cause"]}
        for s in similar
    ]
    report["model_used"] = settings.GEMINI_MODEL + (" + fine-tuned draft" if draft else "")
    return report