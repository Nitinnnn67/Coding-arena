import sqlite3
import time
from typing import Any
from pydantic import BaseModel


class SqlExecuteRequest(BaseModel):
    seed_script: str = ""
    test_input: str = ""
    query: str
    expected_output: str | None = None


class SqlExecuteResponse(BaseModel):
    verdict: str
    stdout: str
    stderr: str
    runtime_ms: int
    passed: bool | None = None


def _normalize_output(text: str) -> str:
    lines = [line.rstrip() for line in text.replace("\r\n", "\n").strip().split("\n")]
    return "\n".join(lines).strip()


def _format_rows(columns: list[str], rows: list[tuple[Any, ...]]) -> str:
    header = " | ".join(columns)
    body = [" | ".join("NULL" if v is None else str(v) for v in row) for row in rows]
    return "\n".join([header, *body]) if body else header


def execute_sql_sandbox(req: SqlExecuteRequest) -> SqlExecuteResponse:
    started = time.perf_counter()
    conn = sqlite3.connect(":memory:")
    try:
        if req.seed_script.strip():
            conn.executescript(req.seed_script)
        if req.test_input.strip():
            conn.executescript(req.test_input)

        cur = conn.cursor()
        cur.execute(req.query)

        if cur.description:
            columns = [desc[0] for desc in cur.description]
            rows = cur.fetchall()
            stdout = _format_rows(columns, rows)
        else:
            conn.commit()
            stdout = f"Rows affected: {cur.rowcount}"

        elapsed_ms = int((time.perf_counter() - started) * 1000)

        if req.expected_output is not None:
            passed = _normalize_output(stdout) == _normalize_output(req.expected_output)
            verdict = "ACCEPTED" if passed else "WA"
        else:
            passed = None
            verdict = "ACCEPTED"

        return SqlExecuteResponse(
            verdict=verdict,
            stdout=stdout,
            stderr="",
            runtime_ms=elapsed_ms,
            passed=passed,
        )
    except sqlite3.Error as exc:
        elapsed_ms = int((time.perf_counter() - started) * 1000)
        return SqlExecuteResponse(
            verdict="RE",
            stdout="",
            stderr=str(exc),
            runtime_ms=elapsed_ms,
            passed=False if req.expected_output is not None else None,
        )
    finally:
        conn.close()
