from fastapi import FastAPI, HTTPException
from fastapi.concurrency import run_in_threadpool
from fastapi.middleware.cors import CORSMiddleware

from app import db
from app.config import settings
from app.pipeline import analyze
from app.schemas import AnalyzeRequest

app = FastAPI(
    title="AI Bug Analysis System",
    description="Bug analysis using Generative AI, RAG and a fine-tuned LLM",
    version="0.2.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.FRONTEND_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def startup():
    db.init_db()
    try:
        from rag.retriever import _load
        _load()
        print("RAG ready")
    except Exception as e:
        print("RAG warm-up failed:", e)


@app.get("/")
def root():
    return {"message": "AI Bug Analysis System API is running. See /docs"}


@app.get("/health")
def health():
    return {
        "status": "ok",
        "gemini_key_loaded": bool(settings.GEMINI_API_KEY),
        "gemini_model": settings.GEMINI_MODEL,
        "finetuned_model_configured": bool(settings.FINETUNED_MODEL_URL),
    }


@app.post("/analyze")
async def analyze_bug(req: AnalyzeRequest):
    try:
        report = await run_in_threadpool(analyze, req.code, req.error_message, req.language)
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Analysis failed: {e}")
    return db.save_analysis(req.language, req.code, req.error_message, report)


@app.get("/history")
def history():
    return db.list_history()


@app.delete("/history/{item_id}")
def delete_item(item_id: int):
    if not db.delete_history(item_id):
        raise HTTPException(status_code=404, detail="Item not found")
    return {"deleted": True}