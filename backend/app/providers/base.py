"""Tiny dependency-free protocols for the pluggable provider interfaces."""

from typing import Protocol, runtime_checkable

from app.models import PageContent, ResearchResult


class AnalyzerError(Exception):
    """User-facing error raised by any analyzer implementation.

    Providers may subclass this, but the API only depends on this base class,
    so swapping the analyzer never requires touching the route handler.
    """


@runtime_checkable
class PageFetcher(Protocol):
    """Fetches and extracts readable text from a single URL."""

    async def fetch(self, url: str) -> PageContent:
        """Return the extracted page content, including errors as data."""
        ...


@runtime_checkable
class Analyzer(Protocol):
    """Turns a query and fetched pages into a structured comparison."""

    async def analyze(self, query: str, pages: list[PageContent]) -> ResearchResult:
        """Analyze the pages and return a complete research result."""
        ...


@runtime_checkable
class HistoryStore(Protocol):
    """Optional persistence interface for past research results."""

    def save(self, query: str, result: ResearchResult) -> None:
        """Persist a result for a query."""
        ...

    def recent(self, limit: int = 10) -> list[ResearchResult]:
        """Return the most recent results, newest first."""
        ...
