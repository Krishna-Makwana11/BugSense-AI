"""Runs 4 setups on the clean test set. Resumable: re-run to continue."""
import json
import random
import sys
import time

from app.config import BASE_DIR
from app.llm import ask_gemini
from app.pipeline import get_draft, get_similar
from app.prompts import build_user_prompt
from rag.build_index import parse_user

N_PER_LANG = 10
TEST_FILE = BASE_DIR / "data" / "test_clean.jsonl"
OUT_FILE = BASE_DIR / "data" / "eval_results.jsonl"


def parse_draft(text):
    if not text:
        return None
    s, e = text.find("{"), text.rfind("}")
    if s == -1 or e <= s:
        return None
    try:
        d = json.loads(text[s:e + 1])
        return d if isinstance(d, dict) else None
    except Exception:
        return None


def load_sample():
    rows = [json.loads(l) for l in TEST_FILE.read_text(encoding="utf-8").splitlines() if l.strip()]
    rng = random.Random(42)
    sample = []
    for lang in ["Python", "JavaScript", "Java"]:
        grp = [r for r in rows if r["language"] == lang]
        rng.shuffle(grp)
        sample += grp[:N_PER_LANG]
    return sample


def main():
    sample = load_sample()
    print("Examples:", len(sample))
    done = set()
    if OUT_FILE.exists():
        for l in OUT_FILE.read_text(encoding="utf-8").splitlines():
            if l.strip():
                d = json.loads(l)
                done.add((d["id"], d["setup"]))
    print("Already done:", len(done), "results")

    def save(r, setup, output, raw=None):
        rec = {"id": r["id"], "language": r["language"], "setup": setup, "output": output}
        if raw is not None:
            rec["raw"] = raw[:3000]
        with open(OUT_FILE, "a", encoding="utf-8") as f:
            f.write(json.dumps(rec, ensure_ascii=False) + "\n")
        done.add((r["id"], setup))

    fails = 0
    for i, r in enumerate(sample, 1):
        code, error = parse_user(r["messages"][1]["content"])
        lang = r["language"]
        print(f"[{i}/{len(sample)}] {r['id']}")

        # 1) fine-tuned model alone
        draft_raw = None
        if (r["id"], "draft") not in done:
            draft_raw = get_draft(code, error, lang)
            if draft_raw is None:
                print("Colab server not answering. Start Cells 3 and 4, update .env, re-run.")
                sys.exit(1)
            save(r, "draft", parse_draft(draft_raw), raw=draft_raw)
        else:
            for l in OUT_FILE.read_text(encoding="utf-8").splitlines():
                d = json.loads(l)
                if d["id"] == r["id"] and d["setup"] == "draft":
                    draft_raw = d.get("raw")

        similar = None
        for setup in ["A", "B", "C"]:
            if (r["id"], setup) in done:
                continue
            if setup in ("B", "C") and similar is None:
                similar = get_similar(code, error, lang)
            if setup == "A":
                prompt = build_user_prompt(code, error, lang)
            elif setup == "B":
                prompt = build_user_prompt(code, error, lang, similar=similar)
            else:
                prompt = build_user_prompt(code, error, lang, similar=similar, draft=draft_raw)
            try:
                out = ask_gemini(prompt)
                save(r, setup, out)
                fails = 0

            except Exception as e:
                print("  Gemini failed:", str(e)[:100])
                if "429" in str(e) or "RESOURCE_EXHAUSTED" in str(e):
                    print("Quota used up. Re-run later; progress is saved.")
                    sys.exit(0)
                fails += 1
                if fails >= 4:
                    print("Too many failures. Re-run later; progress is saved.")
                    sys.exit(0)

    print("Finished. Now run: python -m score")


if __name__ == "__main__":
    main()