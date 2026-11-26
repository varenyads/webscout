"""Deterministic analyzer used for offline demos and end-to-end testing."""

from urllib.parse import urlsplit

from app.models import (
    ComparisonItem,
    PageContent,
    Recommendation,
    ResearchResult,
    SourceStatus,
)
from app.providers.base import Analyzer

CRITERIA: list[str] = [
    "Price",
    "Processor",
    "Battery life",
    "Display",
    "Weight",
    "Best for",
]

OPTIONS: tuple[dict[str, str], ...] = (
    {
        "name": "Aurora Air 14",
        "Price": "$999",
        "Processor": "Intel Core Ultra 5 125H",
        "Battery life": "11h 20m",
        "Display": '14" 2240x1400 IPS',
        "Weight": "1.24 kg",
        "Best for": "Students and travel",
        "pros": "Excellent keyboard|Quiet fans|Bright matte panel|Strong value",
        "cons": "Only two USB-C ports|Limited base storage|Average speakers",
    },
    {
        "name": "Nova Pro 14",
        "Price": "$1,299",
        "Processor": "AMD Ryzen 7 8845HS",
        "Battery life": "9h 45m",
        "Display": '14.5" 2880x1800 OLED 120 Hz',
        "Weight": "1.38 kg",
        "Best for": "Creators and photo editing",
        "pros": "Stunning OLED display|Fast multi-core|32 GB RAM|Good ports",
        "cons": "Premium price|Glossy screen|Warm under load",
    },
    {
        "name": "Terra Book 15",
        "Price": "$849",
        "Processor": "Intel Core i5-1335U",
        "Battery life": "8h 10m",
        "Display": '15.6" 1920x1080 IPS',
        "Weight": "1.62 kg",
        "Best for": "Budget and big-screen use",
        "pros": "Lowest price|Large screen|Upgradeable RAM|SD reader",
        "cons": "Heaviest option|Dimmer panel|Plastic build|Slower exports",
    },
)


def _title_for(url: str) -> str:
    """Produce a readable source title from a URL's hostname."""
    host = (urlsplit(url).hostname or "source").lower().removeprefix("www.")
    return host.replace(".", " ").replace("-", " ").title() or "Source"


def _item(option: dict[str, str], source_url: str) -> ComparisonItem:
    """Turn a canned option dictionary into a validated comparison item."""
    return ComparisonItem(
        name=option["name"],
        source_url=source_url,
        values={criterion: option[criterion] for criterion in CRITERIA},
        pros=option["pros"].split("|"),
        cons=option["cons"].split("|"),
    )


def _source_statuses(pages: list[PageContent]) -> list[SourceStatus]:
    """Report every input page, successful or failed."""
    return [
        SourceStatus(
            url=page.url,
            title=page.title.strip() or _title_for(page.url),
            status="failed" if page.error else "ok",
            error=page.error,
        )
        for page in pages
    ]


class MockAnalyzer(Analyzer):
    """Produce a realistic laptop comparison without calling any LLM."""

    async def analyze(self, query: str, pages: list[PageContent]) -> ResearchResult:
        """Analyze ``pages`` deterministically and return a full result."""
        usable_urls = [
            page.url for page in pages if not page.error and page.text.strip()
        ]

        if not usable_urls:
            item = ComparisonItem(
                name="No sources available",
                source_url="",
                values={criterion: "Unavailable" for criterion in CRITERIA},
                pros=[],
                cons=["No readable pages were supplied"],
            )
            return ResearchResult(
                query=query,
                summary=(
                    "No sources could be read, so no comparison could be made. "
                    "Please provide at least one reachable product page."
                ),
                criteria=list(CRITERIA),
                items=[item],
                recommendation=Recommendation(
                    winner=item.name,
                    reasoning="No source URLs were available to support a recommendation.",
                    source_urls=[],
                ),
                sources=_source_statuses(pages),
                elapsed_ms=0,
            )

        # Reuse real page URLs only; never fabricate a source link.
        urls = usable_urls[:3]
        if len(urls) == 1:
            urls = [urls[0], urls[0]]
        items = [_item(option, urls[index]) for index, option in enumerate(OPTIONS[: len(urls)])]
        winner = items[1] if len(items) >= 3 else items[0]

        summary = (
            f"Based on {len(usable_urls)} readable source(s), this comparison of "
            "three current laptops covers price, processor, battery life, display, "
            "weight and ideal use case. The Aurora Air 14 offers the best balance "
            "of portability and battery life, while the Nova Pro 14 is the stronger "
            "choice for creative work and the Terra Book 15 is the budget option."
        )
        reasoning = (
            f"{winner.name} is the recommended option: it delivers the best overall "
            "balance of performance, battery life and value among the reviewed "
            f"laptops. This conclusion is supported by the supplied sources: "
            f"{', '.join(usable_urls)}."
        )
        return ResearchResult(
            query=query,
            summary=summary,
            criteria=list(CRITERIA),
            items=items,
            recommendation=Recommendation(
                winner=winner.name, reasoning=reasoning, source_urls=list(dict.fromkeys(usable_urls))
            ),
            sources=_source_statuses(pages),
            elapsed_ms=0,
        )
