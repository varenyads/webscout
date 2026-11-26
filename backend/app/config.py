"""Application configuration and provider registry.

Environment variables are read through ``os.getenv`` after ``load_dotenv()``.
Provider selection is controlled by the two one-line registries below.

IMPORTANT -- provider swap contract:
    Adding a new LLM analyzer requires exactly ONE new file (implementing the
    ``Analyzer`` protocol) and exactly ONE changed line in this module: add the
    new ``"name": "module.path:ClassName"`` entry to ``ANALYZERS``. Callers use
    ``get_analyzer()`` and never hard-code a provider name. The same applies to
    fetchers: one new file plus one registry line in ``FETCHERS``. Constructor
    arguments are supplied generically from :data:`_PROVIDER_KWARGS`, so a new
    provider never needs a special case in this file.

Set ``USE_MOCK=true`` to force both mock providers without an API key or any
network access; optional dependencies are imported lazily so that this mode
works even when Playwright, Gemini access, or other extras are unavailable.
"""

import importlib
import inspect
import os
from dataclasses import dataclass
from typing import TYPE_CHECKING

from dotenv import load_dotenv

if TYPE_CHECKING:
    from app.providers.base import Analyzer, PageFetcher

load_dotenv()


def _get_bool(name: str, default: bool = False) -> bool:
    """Parse a boolean environment variable (1/true/yes -> True)."""
    raw = os.getenv(name)
    if raw is None:
        return default
    return raw.strip().lower() in {"1", "true", "yes"}


def _get_int(name: str, default: int) -> int:
    """Parse an integer environment variable, falling back to ``default``."""
    raw = os.getenv(name)
    if raw is None:
        return default
    try:
        return int(raw)
    except ValueError:
        return default


@dataclass(frozen=True)
class Settings:
    """Immutable snapshot of the process environment configuration."""

    gemini_api_key: str
    gemini_model: str
    fetcher_name: str
    analyzer_name: str
    max_urls: int
    cors_origins: list[str]
    use_mock: bool


settings = Settings(
    gemini_api_key=os.getenv("GEMINI_API_KEY", ""),
    gemini_model=os.getenv("GEMINI_MODEL", "gemini-2.0-flash"),
    fetcher_name=os.getenv("FETCHER", "playwright"),
    analyzer_name=os.getenv("ANALYZER", "gemini"),
    max_urls=max(1, min(5, _get_int("MAX_URLS", 5))),
    cors_origins=[
        origin.strip()
        for origin in os.getenv(
            "CORS_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000"
        ).split(",")
        if origin.strip()
    ],
    use_mock=_get_bool("USE_MOCK", False),
)

# Registry: provider name -> fully-qualified "module.path:ClassName" string.
FETCHERS: dict[str, str] = {
    "playwright": "app.providers.playwright_fetcher:PlaywrightFetcher",
    "mock": "app.providers.mock_fetcher:MockFetcher",
}

# NOTE: to swap the LLM, add one new file and change exactly ONE line below.
ANALYZERS: dict[str, str] = {
    "gemini": "app.providers.gemini_analyzer:GeminiAnalyzer",
    "mock": "app.providers.mock_analyzer:MockAnalyzer",
}

# Known constructor arguments, injected only when a provider accepts them.
_PROVIDER_KWARGS: dict[str, object] = {
    "api_key": settings.gemini_api_key,
    "model": settings.gemini_model,
}


def _construct(path: str) -> object:
    """Lazily import the class named by ``path`` and construct it."""
    module_name, class_name = path.split(":", 1)
    cls = getattr(importlib.import_module(module_name), class_name)
    accepted = inspect.signature(cls).parameters
    kwargs = {key: value for key, value in _PROVIDER_KWARGS.items() if key in accepted}
    return cls(**kwargs)


def get_fetcher() -> "PageFetcher":
    """Resolve the configured fetcher (mock forced when USE_MOCK=true)."""
    name = "mock" if settings.use_mock else settings.fetcher_name
    path = FETCHERS[name]
    return _construct(path)  # type: ignore[return-value]


def get_analyzer() -> "Analyzer":
    """Resolve the configured analyzer (mock forced when USE_MOCK=true)."""
    name = "mock" if settings.use_mock else settings.analyzer_name
    path = ANALYZERS[name]
    return _construct(path)  # type: ignore[return-value]
