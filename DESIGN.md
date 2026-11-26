# WebScout design system

WebScout is designed as **a browser that browses for you**: a Spotify-inspired dark shell (sidebar, top bar, persistent "Now Browsing" bar) around Pinterest-style rounded card grids. The visual language is original — electric violet accent, soft surfaces, oversized display type — with no borrowed brand assets.

## Tokens

All tokens are declared once in [`frontend/app/globals.css`](frontend/app/globals.css) as CSS variables and mapped to Tailwind utilities in [`frontend/tailwind.config.ts`](frontend/tailwind.config.ts).

| Token group | Dark (default) | Light |
| --- | --- | --- |
| Background | `#0B0B0F` | `#FAFAF8` |
| Surface / elevated | `#15151B` / `#1E1E26` | `#FFFFFF` / `#F3F2EE` |
| Border | `rgba(255,255,255,.08)` | `rgba(0,0,0,.08)` |
| Text / muted | `#F5F5F7` / `#9C9CA8` | `#1A1A1F` / `#6B6B75` |
| Accent | `#9177FF` | `#6C47F5` |
| Accent soft / glow | 14% / 38% alpha | 12% / 32% alpha |
| Success / warning / danger | `#4AD9A3` / `#F0B359` / `#FF7B84` | `#12805C` / `#A26100` / `#C93845` |
| Shadow | Border + glow (no heavy shadows) | `0 10px 30px -12px rgba(24,20,40,.14)` |

Semantic Tailwind names: `bg-bg`, `bg-surface`, `bg-elevated`, `border-line`, `text-fg`, `text-muted`, `bg-accent`, `bg-accent-soft`, `shadow-glow`, `text-success`, `bg-warning-soft`, `text-danger`, etc.

**Typography:** Inter for UI; Sora for display headings (`font-display`). Headings use `tracking-tight` and 700–800 weight; metadata text is small and quiet. Fonts are loaded via a single CSS `@import` so builds work offline with a system-font fallback.

**Radius / spacing:** `rounded-2xl` cards, `rounded-3xl` hero, panels and recommendation, `rounded-full` chips and buttons. All spacing sits on a 4px grid with generous section rhythm.

**Motion tokens:** micro 150ms, UI 250ms, page 400ms, easing `cubic-bezier(.2,.8,.2,1)` (`ease-smooth`). Only entrance, hover-lift, scanning and indeterminate progress animations are used. `MotionConfig reducedMotion="user"` plus a CSS media query disable non-essential motion.

## Component map

| Area | Components | Notes |
| --- | --- | --- |
| Shell | `Sidebar`, `TopBar`, `BottomTabBar`, `NowBrowsingBar`, `AppShell` | Desktop sidebar collapses; mobile bottom tabs with safe-area inset; the browsing bar is persistent and has Cancel while loading / Reopen after completion. Back and forward chevrons really navigate. |
| Browser metaphor | `AddressBarInput`, `UrlTabStrip`, `BrowsingWindow` | Address-bar query input with play-style Go button; URL tabs with favicons, close buttons, arrow-key navigation and inline validation; faux browser window with traffic lights, scanning skeleton and indeterminate line. No fake percentages. |
| Landing | `Hero`, `HowItWorks`, `ComparisonVsOthers`, `FeatureGrid` | Oversized hero with gradient mesh; four-step row; sticky-first-column comparison table with highlighted WebScout column; bento feature grid. |
| Loading | `ProgressStepper`, skeleton cards | Stages cycle while the request is in flight (the API responds once at the end), with per-URL status chips and `aria-live="polite"`. |
| Results | `ResultsHeader`, `RecommendationCard`, `ItemCard`, `ComparisonTable`, `SourcesList` | Playlist-style header with Markdown/CSV exports and re-run; gradient-border top pick; masonry-style cards with winner ring and crown; sticky first column + winner column highlight + per-cell source chips; Spotify-track-style source rows with expandable failure reasons. |
| History | `HistoryGrid`, `ConfirmDialog` | Local-only board of past searches with favicon stacks, hover play/delete actions, and a confirm step for Clear all. |
| States | `ErrorBanner`, `EmptyState`, `Alert`, `Skeleton` | Partial failure warning, total failure with Retry, backend unreachable fallback (`Demo data` badge), form validation, and loading skeletons. |

## Retheme in one place

1. Change `--accent`, `--accent-fg`, `--accent-soft`, `--accent-glow` and `--accent-gradient` in both `:root` and `.dark` in `globals.css`.
2. Optionally swap the two font names in the `@import` and the `fontFamily` entries in `tailwind.config.ts`.
3. Everything else (buttons, focus rings, tabs, progress, winner highlight, source chips, hero mesh) follows the variables automatically.

Verify AA contrast for `--accent-fg` on `--accent` in both themes when changing the accent.

## Accessibility

- Visible 2px accent focus rings with 2px offset; icon-only buttons have `aria-label`.
- Labels and `aria-describedby` on the query field and each URL tab; inline errors are announced politely.
- Stage changes and tab errors use `aria-live="polite"`.
- Tab inputs support Arrow Left/Right, Enter (add next tab) and Escape (blur); dialogs support Escape via Radix.
- Touch targets are at least 44px; mobile tabs include a safe-area inset.
- Contrast-checked foreground/muted colours on both surfaces; decorative gradients are `aria-hidden`.

## Data flow

`lib/api.ts` is the only file that calls the backend. `hooks/useResearch.ts` owns request state and stage cycling; `hooks/useHistory.ts` owns localStorage history; `hooks/useTheme.ts` owns the theme class. `lib/mock.ts` supplies the same response shape as the API for offline demos.
