"""Builds the ChromaDB knowledge base from data/train.jsonl (train only, never test)."""
import json

import chromadb
from sentence_transformers import SentenceTransformer

from app.config import BASE_DIR, settings

TRAIN_FILE = BASE_DIR / "data" / "train.jsonl"
COLLECTION = "bugs"
EMBED_MODEL = "all-MiniLM-L6-v2"


def parse_user(text: str):
    """Splits the user message into (code, error_message)."""
    code, error = text, ""
    if "```" in text:
        parts = text.split("```")
        if len(parts) >= 3:
            code = parts[1].strip()
    if "Error message:" in text:
        error = text.split("Error message:", 1)[1].strip()
    return code, error


def main():
    rows = [json.loads(l) for l in TRAIN_FILE.read_text(encoding="utf-8").splitlines() if l.strip()]
    print("Training rows (raw):", len(rows))

    # Drop duplicate IDs (ChromaDB requires unique IDs)
    seen_ids = set()
    unique_rows = []
    for r in rows:
        if r["id"] in seen_ids:
            continue
        seen_ids.add(r["id"])
        unique_rows.append(r)
    rows = unique_rows
    print("Training rows (unique):", len(rows))

    model = SentenceTransformer(EMBED_MODEL)
    client = chromadb.PersistentClient(path=str(settings.CHROMA_DIR))
    try:
        client.delete_collection(COLLECTION)
    except Exception:
        pass
    col = client.create_collection(COLLECTION, metadata={"hnsw:space": "cosine"})

    ids, docs, metas = [], [], []
    for r in rows:
        user = r["messages"][1]["content"]
        answer = json.loads(r["messages"][2]["content"])
        code, error = parse_user(user)
        ids.append(r["id"])
        docs.append(f"Language: {r['language']}\nError: {error[:600]}\nCode:\n{code[:1500]}")
        metas.append({
            "language": r["language"],
            "bug_type": answer["bug_type"],
            "root_cause": answer["root_cause"],
            "fixed_code": answer["fixed_code"][:3000],
            "prevention": answer["prevention"],
        })

    batch = 64
    for i in range(0, len(ids), batch):
        emb = model.encode(docs[i:i + batch]).tolist()
        col.add(ids=ids[i:i + batch], documents=docs[i:i + batch],
                embeddings=emb, metadatas=metas[i:i + batch])
        print(f"Indexed {min(i + batch, len(ids))}/{len(ids)}")

    print("Done. Stored at:", settings.CHROMA_DIR)


if __name__ == "__main__":
    main()