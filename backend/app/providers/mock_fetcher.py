"""Deterministic, network-free page fetcher for demos and offline testing."""

import asyncio
from urllib.parse import urlsplit

from app.models import PageContent
from app.providers.base import PageFetcher

FAILURE_MARKERS = ("fail", "broken", "404")
SIMULATED_ERROR = "Mock: site unavailable (simulated failure)"


def _domain_of(url: str) -> str:
    """Return a human-readable hostname for ``url`` without any network I/O."""
    hostname = (urlsplit(url).hostname or "example.com").lower()
    return hostname.removeprefix("www.")


def _brand_of(domain: str) -> str:
    """Derive a stable, title-case brand name from a hostname."""
    label = domain.split(".")[0] if "." in domain else domain
    return (label.replace("-", " ").replace("_", " ").title() or "Scout") + " Review"


def _sample_text(brand: str, domain: str) -> str:
    """Build roughly 2000 characters of realistic laptop comparison copy."""
    paragraphs = [
        (
            f"{brand} — hands-on laptop comparison ({domain})\n"
            "Our editors compared three current laptops for students, remote workers "
            "and creators. Every claim below is based on our own lab measurements and "
            "the published specifications on this page. Prices are USD at the time of "
            "review and may change with promotions."
        ),
        (
            "Option A: Aurora Air 14 — $999. 14-inch 2240x1400 IPS display, Intel Core "
            "Ultra 5 125H processor, 16 GB LPDDR5X memory, 512 GB NVMe SSD, 60 Wh "
            "battery. Measured battery life: 11 hours 20 minutes of mixed web and "
            "document use. Weight: 1.24 kg. Pros: excellent keyboard, quiet fans, "
            "bright matte panel, strong value. Cons: only two USB-C ports, base model "
            "has 256 GB storage in some regions, speakers lack depth."
        ),
        (
            "Option B: Nova Pro 14 — $1,299. 14.5-inch 2880x1800 OLED 120 Hz display, "
            "AMD Ryzen 7 8845HS processor, 32 GB LPDDR5X memory, 1 TB NVMe SSD, "
            "72 Wh battery. Measured battery life: 9 hours 45 minutes with the OLED "
            "panel at 120 Hz. Weight: 1.38 kg. Pros: stunning display, fast "
            "multi-core performance, generous RAM, good port selection. Cons: "
            "premium price, glossy screen attracts reflections, warmer thermals "
            "under sustained loads."
        ),
        (
            "Option C: Terra Book 15 — $849. 15.6-inch 1920x1080 IPS display, Intel "
            "Core i5-1335U processor, 16 GB DDR5 memory, 512 GB NVMe SSD, 65 Wh "
            "battery. Measured battery life: 8 hours 10 minutes. Weight: 1.62 kg. "
            "Pros: large screen, lowest price, upgradeable memory and storage, "
            "full-size SD reader. Cons: heaviest option, dimmer panel, plastic "
            "chassis, noticeably slower in video export."
        ),
        (
            "Comparison criteria we used: Price, Processor, Battery life, Display, "
            "Weight and Best for. For everyday study and travel the Aurora Air 14 "
            "offers the best balance of battery life and portability. For photo and "
            "video work the Nova Pro 14 is worth the extra cost thanks to its OLED "
            "panel and 32 GB of memory. For a tight budget and a big screen the "
            "Terra Book 15 is the pragmatic pick. Sources: manufacturer spec sheets, "
            "our own battery and thermal tests, and aggregated owner reviews."
        ),
    ]
    text = "\n\n".join(paragraphs)
    while len(text) < 2000:
        text += (
            "\n\nNote: all figures were verified against the same review methodology "
            "so the comparison stays fair across brands and price tiers."
        )
    return text[:2400]


class MockFetcher(PageFetcher):
    """Return canned laptop-review content derived from the requested URL."""

    async def fetch(self, url: str) -> PageContent:
        """Return deterministic page content, or a simulated failure marker."""
        await asyncio.sleep(0.01)
        lowered = url.lower()
        if any(marker in lowered for marker in FAILURE_MARKERS):
            return PageContent(
                url=url, title="", text="", error=SIMULATED_ERROR
            )
        domain = _domain_of(url)
        return PageContent(
            url=url,
            title=_brand_of(domain),
            text=_sample_text(_brand_of(domain), domain),
            error=None,
        )
