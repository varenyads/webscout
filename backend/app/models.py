"""Pydantic models that define the WebScout API contract.

These models are the single source of truth for request/response shapes. Both the
providers and the FastAPI application rely on them, so validation stays in one
place.
"""

from typing import Literal

from pydantic import BaseModel, Field, HttpUrl


class ResearchRequest(BaseModel):
    """A research request: a query and between one and five HTTP(S) URLs."""

    query: str = Field(min_length=3, max_length=500)
    urls: list[HttpUrl] = Field(min_length=1, max_length=5)


class PageContent(BaseModel):
    """Extracted content (or an error) for a single fetched page."""

    url: str
    title: str = ""
    text: str = ""
    error: str | None = None


class SourceStatus(BaseModel):
    """Fetch status for a source included in a research result."""

    url: str
    title: str
    status: Literal["ok", "failed"]
    error: str | None = None


class ComparisonItem(BaseModel):
    """One option in the comparison produced by an analyzer."""

    name: str
    source_url: str
    values: dict[str, str] = Field(default_factory=dict)
    pros: list[str] = Field(default_factory=list)
    cons: list[str] = Field(default_factory=list)


class Recommendation(BaseModel):
    """The analyzer's chosen winner and its justification."""

    winner: str
    reasoning: str
    source_urls: list[str] = Field(default_factory=list)


class ResearchResult(BaseModel):
    """Full response returned by ``POST /api/research``."""

    query: str
    summary: str
    criteria: list[str]
    items: list[ComparisonItem]
    recommendation: Recommendation
    sources: list[SourceStatus]
    elapsed_ms: int


class ErrorResponse(BaseModel):
    """Standard error envelope used for API error responses."""

    detail: str
