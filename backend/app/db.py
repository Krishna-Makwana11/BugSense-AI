"""SQLite storage for bug history."""
import json
import sqlite3
from datetime import datetime, timezone

from app.config import settings


def _conn():
    settings.SQLITE_PATH.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(settings.SQLITE_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    with _conn() as c:
        c.execute("""
            CREATE TABLE IF NOT EXISTS history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                language TEXT, code TEXT, error_message TEXT,
                bug_type TEXT, root_cause TEXT, explanation TEXT,
                fixed_code TEXT, prevention TEXT,
                similar_bugs TEXT, model_used TEXT, created_at TEXT
            )
        """)


def _row_to_dict(r):
    d = dict(r)
    d["similar_bugs"] = json.loads(d["similar_bugs"] or "[]")
    return d


def save_analysis(language, code, error, report) -> dict:
    now = datetime.now(timezone.utc).isoformat()
    with _conn() as c:
        cur = c.execute(
            """INSERT INTO history (language, code, error_message, bug_type, root_cause,
               explanation, fixed_code, prevention, similar_bugs, model_used, created_at)
               VALUES (?,?,?,?,?,?,?,?,?,?,?)""",
            (language, code, error, report["bug_type"], report["root_cause"],
             report["explanation"], report["fixed_code"], report["prevention"],
             json.dumps(report.get("similar_bugs", [])), report.get("model_used", ""), now),
        )
        row = c.execute("SELECT * FROM history WHERE id=?", (cur.lastrowid,)).fetchone()
    return _row_to_dict(row)


def list_history():
    with _conn() as c:
        rows = c.execute("SELECT * FROM history ORDER BY id DESC").fetchall()
    return [_row_to_dict(r) for r in rows]


def delete_history(item_id: int) -> bool:
    with _conn() as c:
        cur = c.execute("DELETE FROM history WHERE id=?", (item_id,))
    return cur.rowcount > 0