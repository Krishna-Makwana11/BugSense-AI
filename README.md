<div align="center">

# BugSense AI

**AI-powered software bug analysis: understand errors, find root causes and get corrected code.**

[![Python](https://img.shields.io/badge/Python-3.10%2B-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.110%2B-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![ChromaDB](https://img.shields.io/badge/ChromaDB-Vector_RAG-FF6F00?style=for-the-badge)](https://www.trychroma.com/)
[![Google Gemini](https://img.shields.io/badge/Google_Gemini-API-4285F4?style=for-the-badge&logo=googlegemini&logoColor=white)](https://ai.google.dev/)
[![Hugging Face](https://img.shields.io/badge/Hugging_Face-Qwen2.5--Coder--3B-FFD21E?style=for-the-badge&logo=huggingface&logoColor=black)](https://huggingface.co/Qwen/Qwen2.5-Coder-3B-Instruct)

[Features](#features) · [How it works](#how-it-works) · [Tech stack](#tech-stack) · [Getting started](#getting-started) · [API](#api-reference) · [Limitations](#known-limitations)

</div>

---

<a id="demo"></a>
## 🎬 Demo & Screenshots

<!-- Add your LinkedIn/YouTube demo link here -->

| Landing Page | Bug Analyzer Workspace |
| :---: | :---: |
| ![BugSense AI Landing Page](docs/screenshots/landing.png) | ![BugSense AI Analyze Workspace](docs/screenshots/analyze.png) |

| Analysis Result Cards | Analysis History |
| :---: | :---: |
| ![BugSense AI Result Cards](docs/screenshots/result.png) | ![BugSense AI History Page](docs/screenshots/history.png) |

---

<a id="about"></a>
## 💡 About

Developers often lose valuable time deciphering cryptic stack traces and chasing symptoms instead of fixing the underlying defect. **BugSense AI** takes your source code and error message, classifies the bug, pinpoints the exact root cause, and explains what went wrong in clear, beginner-friendly language. It generates a complete corrected code snippet alongside practical prevention tips, and retrieves similar past bugs from a local knowledge base for added context. Before running a full diagnosis, a built-in validation pipeline checks whether the error actually matches the submitted code so you never get hallucinated fixes for clean or mismatched inputs.

---

<a id="features"></a>
## ✨ Features

- **Multi-language support:** Analyzes **Python**, **JavaScript**, and **Java** code snippets.
- **Integrated code editor:** Paste code and error messages into a lazy-loaded **Monaco Editor** (with an automatic fallback textarea, preset bug examples, and `Ctrl+Enter` / `Cmd+Enter` shortcut).
- **Structured AI report:** Returns bug classification (`bug_type`), single-sentence `root_cause`, beginner-friendly `explanation`, complete `fixed_code` with a one-click copy button, `prevention` tips, similar past bugs via **RAG**, and the `model_used` badge.
- **Smart pre-analysis validation:**
  - Detects when all submitted code is **commented out** (no AI call).
  - Detects when the error message belongs to a **different programming language** (no AI call).
  - Detects when function, variable, or symbol names in the error **do not exist** in the code (no AI call).
  - Uses a strict **Gemini judge** to catch **Mismatch** cases (error from another program) and **No Bug** cases (code already handles the error or the generated fix is identical to the input).
- **Analysis history:** Persisted locally in **SQLite** with search across fields, language and bug-type filters, full report modal view, and delete actions.
- **Developer-friendly UI:** Live **API Online / API Offline / Mock Mode** status indicator in the navbar, frontend mock mode (`VITE_USE_MOCK=true`) for UI testing without a backend, dark and light theme toggle, and responsive design.

---

<a id="how-it-works"></a>
## ⚙️ How It Works

```mermaid
flowchart TD
    User["User (React + Monaco Editor)"] -->|"POST /analyze"| API["FastAPI (/analyze)"]
    API --> Pre["Deterministic Pre-Checks (No AI)"]
    Pre -->|"All comments / Wrong language / Missing symbols"| MismatchPre["Return Mismatch Report"]
    Pre -->|"Passes pre-checks"| Judge["Strict Gemini Judge (temp = 0.0, quote verification)"]
    Judge -->|"Error does not refer to code / Unverified quote"| MismatchJudge["Return Mismatch Report"]
    Judge -->|"Code already handles the error"| NoBugJudge["Return No Bug Report"]
    Judge -->|"Verified bug"| RAG["RAG Retrieval (ChromaDB + all-MiniLM-L6-v2, top 3, sim >= 0.5, same language)"]
    RAG --> Draft{"FINETUNED_MODEL_URL configured?"}
    Draft -->|"Yes (Colab online)"| FT["Optional Draft (Qwen2.5-Coder-3B + QLoRA)"]
    Draft -->|"No / Unavailable"| Gemini["Gemini Final Structured JSON"]
    FT --> Gemini
    Gemini --> Safety{"Normalized fixed_code == input code?"}
    Safety -->|"Yes"| NoBugSafety["Return No Bug Report"]
    Safety -->|"No"| DB["Save to SQLite (history.db)"]
    MismatchPre --> DB
    MismatchJudge --> DB
    NoBugJudge --> DB
    NoBugSafety --> DB
    DB --> UI["React Result Cards"]
```

1. **Submit code & error:** The React frontend sends `language`, `code`, and optional `error_message` to `POST /analyze`.
2. **Deterministic pre-checks (no AI):** `precheck.py` strips comments and rejects submissions with no executable code, errors whose stack trace signals belong to a different language, or errors referencing functions/variables absent from the code.
3. **Strict AI judge:** Gemini (`temperature=0.0`) inspects the comment-stripped code and error message, quoting exact evidence (`error_quote` and `code_quote`). The backend verifies both quotes exist verbatim in the inputs and returns `mismatch` or `no bug` if the error does not apply to the code.
4. **RAG retrieval:** For verified bugs, `retriever.py` embeds the query with `all-MiniLM-L6-v2` and queries ChromaDB (filtered by `language`) for up to 3 past bugs with cosine similarity `>= 0.5`.
5. **Optional fine-tuned draft:** If `FINETUNED_MODEL_URL` is configured and reachable, the backend requests a first-pass draft from the QLoRA-tuned `Qwen2.5-Coder-3B-Instruct` server on Colab; otherwise it continues seamlessly with Gemini + RAG.
6. **Final structured JSON & safety net:** Gemini combines the code, error, similar bugs, and optional draft into a validated JSON report. If the normalized `fixed_code` matches the normalized input, it is downgraded to `no bug`.
7. **Save & display:** Every completed response is saved to SQLite (`backend/data/history.db`) and rendered as glassmorphism result cards in React.

---

<a id="tech-stack"></a>
## 🛠️ Tech Stack

| Category | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Vite 6, Tailwind CSS 4, Monaco Editor (`@monaco-editor/react`, `monaco-editor`), React Router (`react-router-dom`), Axios, React Hot Toast, Lucide React, `react-window` |
| **Backend** | Python 3.10+, FastAPI, Uvicorn, Pydantic, SQLite (`sqlite3`), `python-dotenv`, `requests` |
| **AI & Vector Search** | Google Gemini (`google-genai`), ChromaDB (`chromadb`), Sentence Transformers (`sentence-transformers` / `all-MiniLM-L6-v2`) |
| **Optional Fine-Tuning** | `Qwen/Qwen2.5-Coder-3B-Instruct` fine-tuned with QLoRA (4-bit, Hugging Face Transformers / PEFT, served via Colab) |
| **Deployment** | Vercel (frontend SPA via `frontend/vercel.json`); backend runs locally |

---

<a id="model-and-dataset"></a>
## 📊 Model & Dataset

- **Base & fine-tuned model:** `Qwen/Qwen2.5-Coder-3B-Instruct` fine-tuned using **QLoRA** (`r=16`, `alpha=32`, 3 epochs, 336 steps, 4-bit quantization).
- **Dataset:** Built from **HumanEvalPack** (Python, JavaScript, Java) labeled with Gemini, combined with Gemini-generated buggy programs verified by actually executing them — **1,114 total rows** in `backend/data/` (`train.jsonl`: 895 rows / 863 unique entries, `val.jsonl`: 111 rows, `test_clean.jsonl`: 108 rows).
- **RAG knowledge base:** Indexed strictly from the training split (`train.jsonl`, **863 unique entries**) to avoid test leakage.
- **Evaluation (`backend/evaluate.py` & `backend/score.py`):** Evaluated on 30 clean test examples (10 per language). The full pipeline achieved **100% valid JSON** and **0.97 fix similarity** (`SequenceMatcher` ratio against gold fixes). At this 30-example sample size, differences between Gemini alone, Gemini + RAG, and Gemini + RAG + fine-tuned draft were within noise.

---

<a id="project-structure"></a>
## 📁 Project Structure

```text
Bug Analysis AI/
├── backend/
│   ├── app/
│   │   ├── config.py          # Loads .env settings, paths, and CORS origins
│   │   ├── db.py              # SQLite initialization, save, list, and delete queries
│   │   ├── llm.py             # Gemini API client with retries and JSON validation
│   │   ├── main.py            # FastAPI endpoints and startup RAG warm-up
│   │   ├── pipeline.py        # End-to-end pre-checks, judge, RAG, draft, and fix flow
│   │   ├── precheck.py        # Deterministic comment stripping, language, and symbol checks
│   │   ├── prompts.py         # System, judge, and user prompt templates
│   │   └── schemas.py         # Pydantic request validation schema
│   ├── data/
│   │   ├── train.jsonl        # Training split (895 rows / 863 unique entries) used for RAG
│   │   ├── val.jsonl          # Validation split (111 rows)
│   │   └── test_clean.jsonl   # Clean evaluation split (108 rows)
│   ├── rag/
│   │   ├── build_index.py     # Builds ChromaDB vector index from train.jsonl
│   │   └── retriever.py       # Cosine similarity search over ChromaDB (all-MiniLM-L6-v2)
│   ├── .env.example           # Safe environment variable template for the backend
│   ├── evaluate.py            # Runs 4 evaluation setups on the clean test sample
│   ├── requirements.txt       # Backend Python dependencies
│   ├── score.py               # Computes JSON validity, bug-type, root-cause, and fix metrics
│   ├── start-backend.bat      # Windows helper script to launch Uvicorn
│   └── test_*.py              # Manual test scripts (Gemini, RAG, and pipeline)
├── docs/
│   └── screenshots/           # UI screenshots referenced in this README
├── frontend/
│   ├── public/images/         # Background visual assets
│   ├── src/
│   │   ├── api/client.js      # Axios client, error formatter, and VITE_USE_MOCK support
│   │   ├── components/        # Navbar, Monaco/Fallback editors, ResultCard, SimilarBugs, etc.
│   │   ├── hooks/             # Theme toggle and viewport intersection hooks
│   │   ├── pages/             # HomePage, AnalyzePage, and HistoryPage
│   │   └── utils/             # Example bug presets, preloaders, and perf detection
│   ├── .env.example           # Frontend environment variable template
│   ├── package.json           # Frontend dependencies and Vite scripts
│   ├── vercel.json            # SPA rewrite rules for Vercel deployment
│   └── vite.config.js         # Vite + Tailwind CSS v4 + chunking configuration
├── notebooks/                 # Directory reserved for Colab fine-tuning / serving notebooks
├── .gitignore                 # Ignores .env, venv/, node_modules/, chroma_db/, history.db, etc.
└── README.md                  # Project documentation
```

---

<a id="getting-started"></a>
## 🚀 Getting Started

These instructions use **Windows Command Prompt (`cmd`)**.

### Prerequisites

- **Python 3.10+** (developed on Python 3.14)
- **Node.js 18+** and `npm`
- A free **Gemini API key** from [Google AI Studio](https://aistudio.google.com/)

### 1. Clone the repository

```bat
git clone <your-repo-url>
cd "Bug Analysis AI"
```

### 2. Set up the Backend

```bat
cd backend
python -m venv venv
venv\Scripts\activate.bat
pip install -r requirements.txt
```

Create `backend/.env` from [`backend/.env.example`](backend/.env.example):

```bat
copy .env.example .env
```

Open `backend/.env` and set your Gemini API key:

```env
GEMINI_API_KEY=your_key_here
GEMINI_MODEL=gemini-3.5-flash
FINETUNED_MODEL_URL=
FINETUNED_MODEL_TOKEN=
```

> **Note:** `backend/.env` and `frontend/.env` are listed in `.gitignore` so secrets are never committed.

Build the local ChromaDB RAG index once (since `backend/data/chroma_db/` is gitignored):

```bat
python -m rag.build_index
```

Start the FastAPI server from inside the `backend` folder:

```bat
python -m uvicorn app.main:app --port 8000
```

The API will be available at `http://localhost:8000` (interactive Swagger docs at `http://localhost:8000/docs`).

### 3. Set up the Frontend

Open a second Command Prompt window:

```bat
cd frontend
npm install
copy .env.example .env
```

Verify `frontend/.env` contains:

```env
VITE_API_URL=http://localhost:8000
```

Start the Vite development server:

```bat
npm run dev
```

Open `http://localhost:5173` in your browser.

### Optional: Enable the Fine-Tuned Model (Colab GPU)

The app works out of the box with **Gemini + RAG** only. To include the fine-tuned `Qwen2.5-Coder-3B-Instruct` QLoRA draft:

1. Start your Colab GPU notebook server exposing `POST /draft` (accepting `{ "language", "code", "error_message" }` and verifying the `x-token` header).
2. Copy the printed tunnel URL (no trailing slash) and token into `FINETUNED_MODEL_URL` and `FINETUNED_MODEL_TOKEN` in `backend/.env`.
3. Restart the backend (`uvicorn`). The tunnel URL changes every Colab session; if the Colab server goes offline, the backend automatically falls back to Gemini + RAG.

### Optional: Frontend Mock Mode

To preview or test the React UI without running the FastAPI backend, add `VITE_USE_MOCK=true` to `frontend/.env` and restart `npm run dev`. Mock analyses and history are stored locally in browser `localStorage`.

### Common Problems

| Problem | Fix |
| :--- | :--- |
| **Port 8000 already in use** | Run `netstat -ano \| findstr :8000` to find the PID, then run `taskkill /PID <pid> /F`. |
| **`No module named 'app'`** | Run `python -m uvicorn app.main:app --port 8000` from inside the `backend/` folder with `venv` activated. |
| **CORS error in browser** | Add your frontend origin URL to `FRONTEND_ORIGINS` in [`backend/app/config.py`](backend/app/config.py) and restart the backend. |
| **Gemini `429` or `503` error** | Free-tier quota reached or service busy. Wait and retry, or switch `GEMINI_MODEL` in `backend/.env`. |

---

<a id="api-reference"></a>
## 📡 API Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/` | Basic health message and link to `/docs`. |
| `GET` | `/health` | Returns backend status, `gemini_key_loaded`, `gemini_model`, and `finetuned_model_configured`. |
| `POST` | `/analyze` | Analyzes code and error message, saves the report to SQLite, and returns it. |
| `GET` | `/history` | Lists all saved analysis reports ordered newest first. |
| `DELETE` | `/history/{id}` | Deletes a saved analysis report by numeric ID. |

### Example `POST /analyze` Request

```json
{
  "language": "Python",
  "code": "def get_last(items):\n    return items[len(items)]\n\nprint(get_last([1, 2, 3]))",
  "error_message": "IndexError: list index out of range"
}
```

### Example `POST /analyze` Response

```json
{
  "id": 1,
  "language": "Python",
  "code": "def get_last(items):\n    return items[len(items)]\n\nprint(get_last([1, 2, 3]))",
  "error_message": "IndexError: list index out of range",
  "bug_type": "index out of bounds",
  "root_cause": "items[len(items)] attempts to access one index past the end of a zero-indexed list.",
  "explanation": "Python lists are zero-indexed, so valid indices for a list of length 3 are 0, 1, and 2. Accessing index len(items) raises an IndexError. Using len(items) - 1 or items[-1] accesses the last element safely.",
  "fixed_code": "def get_last(items):\n    if not items:\n        return None\n    return items[-1]\n\nprint(get_last([1, 2, 3]))",
  "prevention": "- Remember that valid list indices run from 0 to len(items) - 1.\n- Check for empty collections before indexing.",
  "similar_bugs": [
    {
      "title": "index out of bounds (similarity 0.742)",
      "fix": "Index exceeded len(arr) - 1 on zero-based sequence lookup."
    }
  ],
  "model_used": "gemini-3.5-flash",
  "created_at": "2026-12-12T00:00:00+00:00"
}
```

> **Note:** When pre-checks or the strict Gemini judge detect an invalid pairing or clean code, `bug_type` is returned as `"mismatch"` or `"no bug"` using the same response schema.

---

<a id="known-limitations"></a>
## ⚠️ Known Limitations

- **Short-program bias:** Trained and evaluated on short, self-contained functions; may miss subtle bugs in large multi-file codebases or occasionally remove a symptom rather than fixing the root design issue.
- **Colab dependency for fine-tuned model:** Running the QLoRA-tuned `Qwen2.5-Coder-3B-Instruct` draft model requires an active Colab GPU session and temporary tunnel, so it is optional.
- **Imperfect AI judge:** While deterministic pre-checks catch clear mismatches, the Gemini judge can still misclassify ambiguous edge cases or snippets without an error message.
- **Gemini free-tier rate limits:** Heavy bursts or depleted daily quotas can trigger HTTP `429` or `503` responses from the Gemini API.
- **Local backend requirement:** The frontend is configured for Vercel deployment, but the FastAPI backend and local ChromaDB/SQLite stores run locally, so a hosted public live demo is not available without deploying the backend.

---

<a id="future-improvements"></a>
## 🔮 Future Improvements

- Host the FastAPI backend and vector database on a cloud platform for a fully public live demo.
- Expand the training and RAG dataset with multi-file context and additional languages (e.g., TypeScript, C++, Go).
- Automatically generate runnable unit tests alongside `fixed_code` to verify every suggested fix.
- Add user authentication and cloud-synced history storage.

---

<a id="author"></a>
## 👤 Author

- **Name:** <!-- Add your name here -->
- **GitHub:** <!-- Add your GitHub profile URL here -->
- **LinkedIn:** <!-- Add your LinkedIn profile URL here -->

If you find **BugSense AI** helpful, feel free to star the repository and share feedback or suggestions!
