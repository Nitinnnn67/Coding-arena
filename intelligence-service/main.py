from fastapi import FastAPI
from pydantic import BaseModel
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
