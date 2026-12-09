"""Central configuration. Every other module imports settings from here."""
import os
from pathlib import Path

from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent  # the backend/ folder
load_dotenv(BASE_DIR / ".env")


class Settings:
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
    GEMINI_MODEL: str = os.getenv("GEMINI_MODEL", "gemini-3.5-flash")

    FINETUNED_MODEL_URL: str = os.getenv("FINETUNED_MODEL_URL", "")
    FINETUNED_MODEL_TOKEN: str = os.getenv("FINETUNED_MODEL_TOKEN", "")
    CHROMA_DIR: Path = BASE_DIR / "data" / "chroma_db"
    SQLITE_PATH: Path = BASE_DIR / "data" / "history.db"

    FRONTEND_ORIGINS: list[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://bugsense-ai-xi.vercel.app",
    ]


settings = Settings()