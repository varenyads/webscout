"""Playwright-based page fetcher with lightweight HTML-to-text extraction.

The browser is launched once, lazily, and shared across fetches. All failures
are returned as ``PageContent.error`` so callers never have to handle raised
exceptions from this provider.
"""

from __future__ import annotations

import asyncio
from types import TracebackType
from typing import TYPE_CHECKING

from bs4 import BeautifulSoup

from app.models import PageContent
from app.providers.base import PageFetcher

if TYPE_CHECKING:
    from playwright.async_api import Browser, Playwright, Route

USER_AGENT = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36"
)
BLOCKED_RESOURCE_TYPES = frozenset({"image", "media", "font"})
FETCH_TIMEOUT_SECONDS = 20
GOTO_TIMEOUT_MS = 15_000
MAX_TEXT_CHARS = 12_000
REMOVED_TAGS = (
    "script",
    "style",
    "nav",
    "footer",
    "header",
    "noscript",
    "svg",
    "iframe",
    "form",
    "aside",
)


def _friendly_error(exc: BaseException) -> str:
    """Render an exception as a short, user-safe, single-line message."""
    name = type(exc).__name__
    detail = " ".join(str(exc).split())[:160] or "Unknown error"
    return f"{name}: {detail}"[:240]


class PlaywrightFetcher(PageFetcher):
    """Fetch pages with a headless Chromium instance."""

    def __init__(self) -> None:
        self._browser: Browser | None = None
        self._playwright: Playwright | None = None
        self._launch_lock = asyncio.Lock()

    async def _ensure_browser(self) -> Browser:
        """Launch Chromium once, in a concurrency-safe way."""
        if self._browser is not None and self._browser.is_connected():
            return self._browser
        async with self._launch_lock:
            if self._browser is not None and self._browser.is_connected():
                return self._browser
            from playwright.async_api import async_playwright

            self._playwright = await async_playwright().start()
            self._browser = await self._playwright.chromium.launch(
                headless=True,
                args=["--no-sandbox", "--disable-dev-shm-usage"],
            )
            return self._browser

    @staticmethod
    def _clean_text(html: str) -> str:
        """Strip noise from HTML and collapse whitespace into readable lines."""
        soup = BeautifulSoup(html, "html.parser")
        for tag in REMOVED_TAGS:
            for element in soup.find_all(tag):
                element.decompose()

        root = soup.find("main") or soup.find("article") or soup.body or soup
        text = "\n".join(
            line.strip() for line in root.get_text("\n").splitlines() if line.strip()
        )
        if len(text) > MAX_TEXT_CHARS:
            text = text[:MAX_TEXT_CHARS] + "… [truncated]"
        return text

    async def _fetch_once(self, url: str) -> PageContent:
        """Perform a single fetch; exceptions are converted by ``fetch``."""
        browser = await self._ensure_browser()
        context = await browser.new_context(
            user_agent=USER_AGENT,
            locale="en-US",
            viewport={"width": 1280, "height": 720},
        )
        async def block_heavy_resources(route: "Route") -> None:
            """Abort images, media and fonts so pages render quickly."""
            if route.request.resource_type in BLOCKED_RESOURCE_TYPES:
                await route.abort()
            else:
                await route.continue_()

        try:
            await context.route("**/*", block_heavy_resources)
            page = await context.new_page()
            response = await page.goto(
                url, wait_until="domcontentloaded", timeout=GOTO_TIMEOUT_MS
            )
            if response is not None and response.status >= 400:
                return PageContent(
                    url=url,
                    title="",
                    text="",
                    error=f"HTTP {response.status} while loading the page",
                )
            title = await page.title()
            html = await page.content()
            return PageContent(
                url=url, title=(title or "").strip(), text=self._clean_text(html)
            )
        finally:
            await context.close()

    async def fetch(self, url: str) -> PageContent:
        """Fetch ``url`` and return extracted text or a short error string."""
        try:
            return await asyncio.wait_for(
                self._fetch_once(url), timeout=FETCH_TIMEOUT_SECONDS
            )
        except asyncio.CancelledError:
            raise
        except Exception as exc:  # noqa: BLE001 - fetcher contract: never raise
            return PageContent(url=url, title="", text="", error=_friendly_error(exc))

    async def aclose(self) -> None:
        """Close the browser and stop the Playwright driver."""
        browser, self._browser = self._browser, None
        playwright, self._playwright = self._playwright, None
        if browser is not None:
            try:
                await browser.close()
            except Exception:  # noqa: BLE001 - cleanup must not raise
                pass
        if playwright is not None:
            try:
                await playwright.stop()
            except Exception:  # noqa: BLE001 - cleanup must not raise
                pass

    async def __aenter__(self) -> "PlaywrightFetcher":
        return self

    async def __aexit__(
        self,
        exc_type: type[BaseException] | None,
        exc: BaseException | None,
        traceback: TracebackType | None,
    ) -> None:
        await self.aclose()
