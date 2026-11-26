# WebScout

**An AI browser that browses for you.** Enter a question and a short list of URLs; WebScout opens every tab, extracts readable content, compares the findings with Gemini, and returns a structured table, a cited recommendation, and a source list.

Built for **wHACKiest 2026 — Track 2**. Frontend-first, deliberately simple swappable backend: no database, no auth, no queue, no Docker.

> The repository already contained an earlier root-level Python prototype (`app.py`, `ai_engine.py`, `scraper.py`, etc.). Those files were left untouched; this deliverable lives in `frontend/` and `backend/`.

---

## Quick start (demo mode, no API key)

Requires Node 18.18+ and Python 3.11+.

```bash
# Terminal 1 — API (mock provider, no network needed)
cd backend
python -m venv .venv
.venv\Scripts\activate          # macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
copy .env.example .env          # USE_MOCK=true is already set
uvicorn app.main:app --reload   # http://localhost:8000

# Terminal 2 — web app
cd frontend
npm install
copy .env.local.example .env.local
npm run dev                     # http://localhost:3000
```

Open <http://localhost:3000>, click an example chip, and press **Start research**. With `USE_MOCK=true` the API returns a realistic canned comparison; the whole flow (progress view, results, exports, history) works without Gemini or Playwright.

If the API is not running at all, the frontend gracefully renders its own demo result with a visible **Demo data** badge, so the UI is always presentable.

## Real mode

```bash
cd backend
# .env
USE_MOCK=false
ANALYZER=gemini
FETCHER=playwright
GEMINI_API_KEY=your-real-key
GEMINI_MODEL=gemini-2.0-flash

python -m playwright install chromium
uvicorn app.main:app --reload
```

Then submit a query with 2–3 real URLs. Individual site failures are reported as `failed` sources; the rest of the comparison still completes. A typical request finishes in well under 60 seconds.

Health check: `curl http://localhost:8000/api/health`
API docs: <http://localhost:8000/docs>

---

## Environment variables

| Variable | Default | Purpose |
| --- | --- | --- |
| `GEMINI_API_KEY` | empty | Gemini REST API key (required only for `ANALYZER=gemini`) |
| `GEMINI_MODEL` | `gemini-2.0-flash` | Model name passed to `generateContent` |
| `FETCHER` | `playwright` | Registry key for the page fetcher (`playwright`, `mock`) |
| `ANALYZER` | `gemini` | Registry key for the analyzer (`gemini`, `mock`) |
| `USE_MOCK` | `false` | Forces both mock providers; no API key or network |
| `MAX_URLS` | `5` | Maximum URLs accepted (clamped to 1–5) |
| `CORS_ORIGINS` | `http://localhost:3000,http://127.0.0.1:3000` | Comma-separated allowed origins |
| `NEXT_PUBLIC_API_URL` (frontend) | `http://localhost:8000` | Backend base URL, read only in `lib/api.ts` |

User queries are **never logged or persisted server-side**. Browser history lives only in `localStorage`.

---

## Architecture

```mermaid
flowchart LR
  U[User: query + 1-5 URLs] --> FE[Next.js App Router\nlanding / research / history]
  FE -->|POST /api/research| API[FastAPI\nmain.py]
  API --> S[service.py\nonly orchestration]
  S -->|asyncio.gather, 20s each| F[PageFetcher protocol]
  F --> P[PlaywrightFetcher\nBeautifulSoup cleanup\n12k chars]
  S --> A[Analyzer protocol]
  A --> G[GeminiAnalyzer\nstrict JSON + 1 retry]
  S --> R[ResearchResult JSON]
  R --> FE
  FE --> LS[(localStorage history)]
  FE --> E[Markdown / CSV export]
```

```text
backend/app/
  main.py        two routes, CORS, friendly HTTP errors
  config.py      env + one-line provider registries
  models.py      Pydantic API contract (single source of truth)
  service.py     validate -> fetch concurrently -> analyze -> time it
  providers/
    base.py              PageFetcher / Analyzer / HistoryStore protocols
    playwright_fetcher.py  default fetcher
    gemini_analyzer.py     default analyzer
    mock_fetcher.py        offline fetcher (USE_MOCK)
    mock_analyzer.py       offline analyzer (USE_MOCK)
frontend/
  app/           pages + globals.css (all design tokens)
  components/    layout, landing, research, history, shadcn-style ui
  hooks/         useResearch (state + stage), useHistory, useTheme
  lib/           api.ts (only backend caller), types.ts, storage.ts, mock.ts, export.ts
```

### API contract

`POST /api/research`

```json
{
  "query": "Compare laptops under ₹70k for coding",
  "urls": ["https://shop-a.example/laptops", "https://shop-b.example/laptops"]
}
```

```json
{
  "query": "…",
  "summary": "…",
  "criteria": ["Price", "Processor", "Battery life"],
  "items": [
    {
      "name": "…",
      "source_url": "https://shop-a.example/laptops",
      "values": { "Price": "₹64,900", "Processor": "M3", "Battery life": "18h" },
      "pros": ["…"],
      "cons": ["…"]
    }
  ],
  "recommendation": {
    "winner": "…",
    "reasoning": "…",
    "source_urls": ["https://shop-a.example/laptops"]
  },
  "sources": [
    { "url": "…", "title": "…", "status": "ok", "error": null },
    { "url": "…", "title": "…", "status": "failed", "error": "HTTP 404 …" }
  ],
  "elapsed_ms": 18400
}
```

`GET /api/health` → `{ "status": "ok", "version": "1.0.0", "analyzer": "mock", "fetcher": "mock" }`

---

## Swapping a provider (one file + one line)

The provider registries in `backend/app/config.py` are the only selection point:

```python
FETCHERS = {
    "playwright": "app.providers.playwright_fetcher:PlaywrightFetcher",
    "mock": "app.providers.mock_fetcher:MockFetcher",
}

ANALYZERS = {
    "gemini": "app.providers.gemini_analyzer:GeminiAnalyzer",
    "mock": "app.providers.mock_analyzer:MockAnalyzer",
}
```

**Example — replace Gemini with Claude:**

1. Add **one new file** `backend/app/providers/claude_analyzer.py` implementing
   `async def analyze(self, query: str, pages: list[PageContent]) -> ResearchResult`
   (subclass/raise `AnalyzerError` from `providers/base.py` for friendly failures).
2. Change **exactly one line** in `config.py`:

   ```python
   ANALYZERS = {
       "gemini": "app.providers.gemini_analyzer:GeminiAnalyzer",
       "mock": "app.providers.mock_analyzer:MockAnalyzer",
       "claude": "app.providers.claude_analyzer:ClaudeAnalyzer",  # <- the one line
   }
   ```

3. Set `ANALYZER=claude`. No route, service, or UI changes are needed.

The same recipe works for `FETCHERS` (e.g. a scraping API instead of Playwright). Constructor kwargs (`api_key`, `model`) are injected automatically when the new class accepts them.

---

## Error behaviour

- A failed/timed-out site becomes `status: "failed"` with a reason; other sites continue.
- If **every** site fails, `POST /api/research` returns `502` with a clear message.
- Gemini rate limits, missing keys, network errors, and invalid JSON return `503` with a friendly detail; malformed JSON is retried once before failing.
- The frontend shows a partial-failure warning, a total-failure state with Retry, and a backend-unreachable fallback with a **Demo data** badge.

## Quality notes

- Strict TypeScript (`"strict": true`, no `any`) and `npm run typecheck`.
- Pydantic v2 models are the single API contract; TypeScript types mirror them in `frontend/lib/types.ts`.
- Design tokens are defined once in `frontend/app/globals.css` and mapped in `frontend/tailwind.config.ts` — see [DESIGN.md](DESIGN.md).
- Framer Motion is used only for subtle entrances/hovers and honours `prefers-reduced-motion`.
