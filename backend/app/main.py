"""FastAPI entry point for the WebScout API.

Request bodies are never printed or logged. Errors are returned as friendly
``detail`` strings without exposing internal stack traces.
"""

import uvicorn
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from app import config
from app.models import ErrorResponse, ResearchRequest, ResearchResult
from app.providers.base import AnalyzerError
from app.service import ResearchServiceError, run_research

app = FastAPI(title="WebScout API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=config.settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

GENERIC_ERROR = "Something went wrong while researching. Please retry."


def _provider_names() -> tuple[str, str]:
    """Return the effective provider names for the health endpoint."""
    if config.settings.use_mock:
        return "mock", "mock"
    return config.settings.analyzer_name, config.settings.fetcher_name


@app.get("/api/health")
async def health() -> dict[str, str]:
    """Report API version and the active providers."""
    analyzer_name, fetcher_name = _provider_names()
    return {
        "status": "ok",
        "version": "1.0.0",
        "analyzer": analyzer_name,
        "fetcher": fetcher_name,
    }


@app.post(
    "/api/research",
    response_model=ResearchResult,
    responses={
        422: {"model": ErrorResponse, "description": "Invalid request body"},
        500: {"model": ErrorResponse, "description": "Unexpected server error"},
        502: {"model": ErrorResponse, "description": "Sources could not be read"},
        503: {"model": ErrorResponse, "description": "Analyzer unavailable"},
    },
)
async def research(request: ResearchRequest) -> ResearchResult:
    """Research the submitted URLs and return a structured comparison."""
    try:
        return await run_research(request)
    except ResearchServiceError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc
    except AnalyzerError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except Exception:
        raise HTTPException(status_code=500, detail=GENERIC_ERROR) from None


if __name__ == "__main__":
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=False)
