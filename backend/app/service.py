"""Request orchestration for WebScout research.

This module only coordinates fetching and analysis. It contains no prompting,
HTML parsing, or persistence, and it never stores user queries.
"""

import asyncio
from time import perf_counter
from urllib.parse import urlsplit

from app import config
from app.models import PageContent, ResearchRequest, ResearchResult

ALLOWED_SCHEMES = frozenset({"http", "https"})


class ResearchServiceError(Exception):
    """A user-facing error raised while orchestrating a research request."""


def _normalize_urls(candidate_urls: list[object]) -> list[str]:
    """Strip, validate, de-duplicate and cap the submitted URLs."""
    normalized: list[str] = []
    seen: set[str] = set()
    for raw in candidate_urls:
        url = str(raw).strip()
        parsed = urlsplit(url)
        if parsed.scheme.lower() not in ALLOWED_SCHEMES or not parsed.netloc:
            raise ResearchServiceError("Only valid http(s) URLs can be researched.")
        if url in seen:
            continue
        seen.add(url)
        normalized.append(url)
        if len(normalized) >= config.settings.max_urls:
            break
    if not normalized:
        raise ResearchServiceError("At least one valid http(s) URL is required.")
    return normalized


async def run_research(request: ResearchRequest) -> ResearchResult:
    """Fetch all submitted pages concurrently and return a structured result."""
    started = perf_counter()
    query = request.query.strip()
    if not query:
        raise ResearchServiceError("The query must not be empty.")
    urls = _normalize_urls(list(request.urls))

    fetcher = config.get_fetcher()
    analyzer = config.get_analyzer()
    try:
        pages: list[PageContent] = list(
            await asyncio.gather(*(fetcher.fetch(url) for url in urls))
        )
        usable_pages = [
            page for page in pages if not page.error and page.text.strip()
        ]
        if not usable_pages:
            raise ResearchServiceError(
                "None of the provided sites could be read. Please check the URLs "
                "and try again."
            )

        # Providers build their own source statuses, so pass every page,
        # including failures, while still telling the analyzer which are usable.
        result = await analyzer.analyze(query, pages)
        result.query = query
        result.elapsed_ms = int((perf_counter() - started) * 1000)
        return result
    finally:
        close = getattr(fetcher, "aclose", None)
        if callable(close):
            try:
                await close()
            except Exception:  # noqa: BLE001 - cleanup must not mask the result
                pass
