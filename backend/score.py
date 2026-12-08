"""Scores eval_results.jsonl against the gold answers."""
import json
from collections import defaultdict
from difflib import SequenceMatcher

from sentence_transformers import SentenceTransformer, util

from app.config import BASE_DIR

gold = {}
for l in (BASE_DIR / "data" / "test_clean.jsonl").read_text(encoding="utf-8").splitlines():
    if l.strip():
        r = json.loads(l)
        gold[r["id"]] = json.loads(r["messages"][2]["content"])

results = [json.loads(l) for l in (BASE_DIR / "data" / "eval_results.jsonl").read_text(encoding="utf-8").splitlines() if l.strip()]
model = SentenceTransformer("all-MiniLM-L6-v2")


def norm(s):
    return "".join((s or "").split())


stats = defaultdict(lambda: defaultdict(list))
for r in results:
    g, o = gold[r["id"]], r["output"]
    for key in [(r["setup"], r["language"]), (r["setup"], "ALL")]:
        s = stats[key]
        s["n"].append(1)
        s["json"].append(1 if o else 0)
        if not o:
            s["bug"].append(0); s["rc"].append(0.0); s["fix"].append(0.0); s["exact"].append(0)
            continue
        s["bug"].append(1 if str(o.get("bug_type", "")).strip().lower() == g["bug_type"].lower() else 0)
        emb = model.encode([str(o.get("root_cause", "")), g["root_cause"]], convert_to_tensor=True)
        s["rc"].append(float(util.cos_sim(emb[0], emb[1])))
        a, b = norm(str(o.get("fixed_code", ""))), norm(g["fixed_code"])
        s["fix"].append(SequenceMatcher(None, a, b).ratio())
        s["exact"].append(1 if a == b else 0)

avg = lambda x: sum(x) / len(x) if x else 0
names = {"draft": "Fine-tuned only", "A": "A Gemini", "B": "B Gemini+RAG", "C": "C Gemini+RAG+FT"}
print(f"{'Setup':<18}{'Lang':<12}{'N':>3} {'JSON':>6} {'BugType':>8} {'RootCause':>10} {'FixSim':>7} {'FixExact':>9}")
for setup in ["draft", "A", "B", "C"]:
    for lang in ["Python", "JavaScript", "Java", "ALL"]:
        s = stats.get((setup, lang))
        if not s:
            continue
        print(f"{names[setup]:<18}{lang:<12}{len(s['n']):>3} {avg(s['json']):>6.2f} {avg(s['bug']):>8.2f} "
              f"{avg(s['rc']):>10.2f} {avg(s['fix']):>7.2f} {avg(s['exact']):>9.2f}")
    print()