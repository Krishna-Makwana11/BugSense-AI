"""Semantic search over the bug knowledge base."""
import threading

import chromadb
from sentence_transformers import SentenceTransformer

from app.config import settings

_model = None
_col = None
_lock = threading.Lock()


def _load():
    global _model, _col
    with _lock:
        if _model is None:
            _model = SentenceTransformer("all-MiniLM-L6-v2")
            client = chromadb.PersistentClient(path=str(settings.CHROMA_DIR))
            _col = client.get_collection("bugs")
    return _model, _col


def search_similar(code: str, error: str, language: str, k: int = 3):
    """Returns the top-k similar past bugs (same language preferred)."""
    model, col = _load()
    query = f"Language: {language}\nError: {error[:600]}\nCode:\n{code[:1500]}"
    emb = model.encode([query]).tolist()
    res = col.query(query_embeddings=emb, n_results=k, where={"language": language})
    out = []
    for meta, dist in zip(res["metadatas"][0], res["distances"][0]):
        out.append({
            "similarity": round(1 - dist, 3),
            "bug_type": meta["bug_type"],
            "root_cause": meta["root_cause"],
            "fixed_code": meta["fixed_code"],
            "prevention": meta["prevention"],
        })
    return out