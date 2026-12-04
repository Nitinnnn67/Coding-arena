from fastapi import FastAPI
from pydantic import BaseModel
from similarity.engine import (
    ComparePairRequest,
    SimilarityPairResult,
    SimilarityScanRequest,
    SimilarityScanResponse,
    compare_code_pair,
    scan_submission_batch,
)
from sql_sandbox import SqlExecuteRequest, SqlExecuteResponse, execute_sql_sandbox

app = FastAPI(title="CodeArena Intelligence Service", version="1.0.0")


class HealthResponse(BaseModel):
    status: str
    service: str


@app.get("/health", response_model=HealthResponse)
def health_check() -> HealthResponse:
    return HealthResponse(status="ok", service="codearena-intelligence-service")


@app.post("/sql/execute", response_model=SqlExecuteResponse)
def run_sql_sandbox(payload: SqlExecuteRequest) -> SqlExecuteResponse:
    return execute_sql_sandbox(payload)


@app.post("/similarity/compare", response_model=SimilarityPairResult)
def similarity_compare(payload: ComparePairRequest) -> SimilarityPairResult:
    return compare_code_pair(payload)


@app.post("/similarity/scan", response_model=SimilarityScanResponse)
def similarity_scan(payload: SimilarityScanRequest) -> SimilarityScanResponse:
    return scan_submission_batch(payload)
