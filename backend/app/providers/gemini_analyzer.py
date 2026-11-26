"""Gemini-backed analyzer using the REST generateContent endpoint."""

from __future__ import annotations

import json
import re
from urllib.parse import urlsplit

import httpx
from pydantic import BaseModel, ValidationError

from app.models import (
    ComparisonItem,
    PageContent,
    Recommendation,
    ResearchResult,
    SourceStatus,
)
from app.providers.base import Analyzer, AnalyzerError

BUSY_MESSAGE = "Gemini is busy right now (rate limited). Please try again in a moment."
NETWORK_MESSAGE = "Could not reach Gemini. Check GEMINI_API_KEY and network."
FORMAT_MESSAGE = "Gemini returned an unexpected format. Please try again."
MISSING_KEY_MESSAGE = "GEMINI_API_KEY is not set. Please configure it to use the Gemini analyzer."
MAX_PAGE_CHARS = 6_000
MAX_TOTAL_CHARS = 24_000

SYSTEM_PROMPT = """You are WebScout, a meticulous comparison researcher.
You will receive a user query and a numbered list of web pages with extracted text.

Rules:
1. Use ONLY the extracted page text supplied below. Never invent facts, prices,
   specifications, product names, or URLs.
2. Cite a source URL for every claim: each item's `source_url` must be one of the
   supplied page URLs, and `recommendation.source_urls` must list the URLs that
   support the recommendation.
3. Do not use any page marked as unavailable. If the supplied text does not
   contain enough information, say so plainly in the summary rather than guessing.
4. Compare at least two options when the text supports it. Use consistent criteria.
5. Return STRICT JSON only, with exactly these four top-level keys:
   - "summary": string
   - "criteria": array of strings
   - "items": array of objects with keys "name" (string), "source_url" (string),
     "values" (object mapping criterion to string), "pros" (array of strings),
     "cons" (array of strings)
   - "recommendation": object with keys "winner" (string), "reasoning" (string),
     "source_urls" (array of strings)
Do NOT include "query", "sources", or "elapsed_ms"; the service adds those.
Do not wrap the JSON in explanations or markdown."""


class GeminiError(AnalyzerError):
    """A user-facing error raised when Gemini cannot produce a result."""


class GeminiPayload(BaseModel):
    """The exact JSON subset the Gemini model is asked to produce."""

    summary: str
    criteria: list[str]
    items: list[ComparisonItem]
    recommendation: Recommendation


def _title_for(url: str) -> str:
    """Derive a readable title from a URL when a page has no title."""
    host = (urlsplit(url).hostname or "source").lower().removeprefix("www.")
    return host.replace(".", " ").replace("-", " ").title() or "Source"


def _truncate(text: str, limit: int) -> str:
    """Trim text to ``limit`` characters, marking truncation explicitly."""
    return text if len(text) <= limit else text[:limit] + "… [truncated]"


def _build_user_prompt(
    query: str, pages: list[PageContent], correction: str = ""
) -> str:
    """Assemble the user prompt from the query and numbered page excerpts."""
    usable = [page for page in pages if not page.error and page.text.strip()]
    failed = [page for page in pages if page.error or not page.text.strip()]

    sections = [f"USER QUERY: {query}\n"]
    for index, page in enumerate(usable, start=1):
        sections.append(
            f"PAGE {index}\nURL: {page.url}\nTITLE: {page.title or _title_for(page.url)}\n"
            f"EXTRACTED TEXT:\n{_truncate(page.text, MAX_PAGE_CHARS)}\n"
        )
    if failed:
        failed_lines = "\n".join(
            f"- {page.url} ({page.error or 'no readable text'})" for page in failed
        )
        sections.append(f"UNAVAILABLE PAGES (do not cite):\n{failed_lines}\n")
    sections.append(
        "Return STRICT JSON with only summary, criteria, items and recommendation."
    )
    if correction:
        sections.append(correction)
    return _truncate("\n".join(sections), MAX_TOTAL_CHARS)


def _strip_fences(text: str) -> str:
    """Remove optional Markdown code fences around a JSON document."""
    cleaned = text.strip()
    cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned, flags=re.IGNORECASE)
    return re.sub(r"\s*```$", "", cleaned).strip()


def _extract_model_text(response: httpx.Response) -> str:
    """Pull the concatenated model text out of a generateContent response."""
    payload: dict[str, object] = response.json()
    candidates = payload.get("candidates")
    if not isinstance(candidates, list) or not candidates:
        raise ValueError("Gemini returned no candidates")
    first = candidates[0]
    if not isinstance(first, dict):
        raise ValueError("Unexpected candidate shape")
    content = first.get("content")
    if not isinstance(content, dict):
        raise ValueError("Unexpected content shape")
    parts = content.get("parts")
    if not isinstance(parts, list):
        raise ValueError("Unexpected parts shape")
    text = "".join(
        str(part.get("text", ""))
        for part in parts
        if isinstance(part, dict) and part.get("text")
    )
    if not text.strip():
        raise ValueError("Gemini returned empty text")
    return text


class GeminiAnalyzer(Analyzer):
    """Analyze pages by asking Gemini for schema-conformant JSON."""

    def __init__(self, api_key: str, model: str = "gemini-2.0-flash") -> None:
        if not api_key or not api_key.strip():
            raise GeminiError(MISSING_KEY_MESSAGE)
        self._api_key = api_key.strip()
        self._model = model

    async def _call_gemini(self, user_prompt: str) -> str:
        """POST one generation request and return the raw model text."""
        url = (
            "https://generativelanguage.googleapis.com/v1beta/models/"
            f"{self._model}:generateContent"
        )
        body = {
            "systemInstruction": {"parts": [{"text": SYSTEM_PROMPT}]},
            "contents": [{"role": "user", "parts": [{"text": user_prompt}]}],
            "generationConfig": {
                "temperature": 0.2,
                "responseMimeType": "application/json",
                "maxOutputTokens": 4096,
            },
        }
        try:
            async with httpx.AsyncClient(timeout=45) as client:
                response = await client.post(
                    url,
                    headers={
                        "x-goog-api-key": self._api_key,
                        "Content-Type": "application/json",
                    },
                    json=body,
                )
        except httpx.RequestError as exc:
            raise GeminiError(NETWORK_MESSAGE) from exc

        status = response.status_code
        if status == 429 or 500 <= status < 600:
            raise GeminiError(BUSY_MESSAGE)
        if status >= 400:
            raise GeminiError(
                "Gemini rejected the request. Check GEMINI_API_KEY and try again."
            )
        try:
            return _extract_model_text(response)
        except (ValueError, TypeError, json.JSONDecodeError) as exc:
            raise GeminiError(FORMAT_MESSAGE) from exc

    @staticmethod
    def _parse_payload(text: str) -> GeminiPayload:
        """Parse and validate the model's JSON document."""
        return GeminiPayload.model_validate(json.loads(_strip_fences(text)))

    @staticmethod
    def _check_citations(payload: GeminiPayload, allowed_urls: set[str]) -> None:
        """Reject payloads that cite URLs which were not supplied as sources."""
        if any(item.source_url not in allowed_urls for item in payload.items):
            raise ValueError("An item cited an unknown URL")
        if any(
            url not in allowed_urls for url in payload.recommendation.source_urls
        ):
            raise ValueError("The recommendation cited an unknown URL")

    async def analyze(self, query: str, pages: list[PageContent]) -> ResearchResult:
        """Return a validated comparison, retrying once on a bad model format."""
        allowed_urls = {
            page.url for page in pages if not page.error and page.text.strip()
        }
        prompt = _build_user_prompt(query, pages)
        payload: GeminiPayload | None = None
        for attempt in range(2):
            correction = (
                "CORRECTION: your previous answer was not valid JSON matching the "
                "required schema. Return only a JSON object with summary, criteria, "
                "items and recommendation, using only the supplied URLs."
                if attempt == 1
                else ""
            )
            raw = await self._call_gemini(prompt + ("\n\n" + correction if correction else ""))
            try:
                candidate = self._parse_payload(raw)
                self._check_citations(candidate, allowed_urls)
                payload = candidate
                break
            except (ValueError, TypeError, ValidationError, json.JSONDecodeError):
                continue
        if payload is None:
            raise GeminiError(FORMAT_MESSAGE)

        sources = [
            SourceStatus(
                url=page.url,
                title=page.title.strip() or _title_for(page.url),
                status="failed" if page.error else "ok",
                error=page.error,
            )
            for page in pages
        ]
        return ResearchResult(
            query=query,
            summary=payload.summary,
            criteria=payload.criteria,
            items=payload.items,
            recommendation=payload.recommendation,
            sources=sources,
            elapsed_ms=0,
        )
