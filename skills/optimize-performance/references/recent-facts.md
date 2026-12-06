# Recent and Specific Performance Facts (2025–2026)

Open only when a task involves these specific tools, engines or runtime
defaults. General profiling, SQL and web fundamentals are assumed.

## Web & Core Web Vitals

- **Thresholds (unchanged, p75 mobile/desktop separately):** LCP ≤ 2.5 s,
  INP ≤ 200 ms, CLS ≤ 0.1. FID was retired in March 2024; remove FID checks.
- **Safari 26.2 (Dec 2025)** added LCP and INP (paint-time LCP vs Chrome's
  presentation-time). CLS remains Chromium-only.
- **Soft navigations:** Chrome 151 measures them by default via
  `interaction-contentful-paint`; CrUX publishes experimental data (Sept
  2026), targeted for inclusion May 2027 (not yet in effect).
- **CrUX field window:** rolling 28-day Chrome window (PageSpeed Insights /
  CrUX API). Lab wins never prove field wins until the window refreshes.
- **web-vitals v5 (May 2025) / v6 (Jul 2026):** removed `onFID()`; v6
  requires `import type` for types and `includeProcessedEventEntries: true`
  for full INP attribution.
- **Lighthouse 13 (Oct 2025):** replaced several audits with `*-insight` IDs
  (`cls-culprits-insight`, `document-latency-insight`) and removed
  `offscreen-images`, `third-party-facades`, `uses-rel-preload`,
  `uses-passive-event-listeners`. Requires Node 22.19+. Update old LHCI IDs.
- **Lighthouse CI:** set `numberOfRuns` and `median` aggregation explicitly
  (default is `optimistic` with `minScore: 1`).
- **React Compiler 1.0 (Oct 2025):** memoizes automatically, but leave
  existing `useMemo`/`useCallback` alone in existing code—removing them can
  shift effect timing.
- **Image & scheduling gotchas:**
  - `fetchpriority="high"` on 1–2 hero images max, never with `loading="lazy"`.
  - `sizes="auto"` is valid only with `loading="lazy"`; missing `sizes` with
    `w` descriptors defaults to `100vw`.
  - Compare encoded WebP vs AVIF per image; AVIF is not always smaller.
  - Feature-detect `scheduler.yield()` with `setTimeout(0)` fallback; do not
    use `isInputPending()`.
  - CLS exempts shifts within 500 ms of discrete click/tap/key input, not
    scroll/hover.
- **bfcache & Speculation Rules:** `unload` listeners and `Cache-Control:
  no-store` block bfcache (use `pagehide`; changing `no-store` is a user
  decision). Speculation Rules `prerender` runs page scripts early—exclude
  logout/state-changing URLs and propose rather than silently enabling.
- **Animation & motion performance:** never animate inherited CSS custom
  properties (triggers style/paint recalc on descendants—scope locally or use
  `@property { inherits: false }`); keep animated `blur()` ≤ 8 px and
  short/one-shot, never continuous or on large surfaces; prefer CSS Scroll/View
  Timelines (`animation-timeline: view()`) and `IntersectionObserver` (pause
  off-screen loops) over `scroll` listeners; apply `will-change` only during an
  active animation; reserve View Transitions for navigation-level changes, not
  interruptible high-frequency UI.

## Databases

- **PostgreSQL 18:** `EXPLAIN ANALYZE` includes buffer counts by default and
  prints `Index Searches` (total across loops—high counts flag repeated
  nested-loop/`IN` lookups). `actual time`/`rows` are still per-loop
  averages (multiply by `loops`). Wrap write `EXPLAIN ANALYZE` in
  `BEGIN; ... ROLLBACK;`.
- **PostgreSQL partial indexes** match only when the query predicate provably
  implies the index predicate at plan time (generic prepared plans with `$1`
  may skip them—verify with `EXPLAIN`).
- **`pg_stat_statements`** needs `shared_preload_libraries` + restart +
  `CREATE EXTENSION` (propose, don't auto-enable). `pg_stat_user_indexes`
  counts only since stats reset and misses replicas/monthly jobs—dropping
  "unused" indexes is the user's call.
- **ORM N+1 guards (propose as CI/dev guards):** Django `assertNumQueries`,
  Rails `strict_loading`, SQLAlchemy `raise`/`raiseload`, Prisma query-event
  counter.

## Backend, Network & CI Guards

- **Go 1.25 (Aug 2025):** `GOMAXPROCS` defaults to the container CPU limit
  (rounded up) when `go.mod` specifies `go 1.25+`.
- **Node:** `perf_hooks.monitorEventLoopDelay()` reports nanoseconds;
  `performance.eventLoopUtilization()` gives busy ratio. Built-in `fetch`
  (undici) closes idle sockets after 4 s and defaults header/body timeouts to
  300 s. Heap snapshots pause the event loop and can double memory use.
- **zstd encoding:** supported in Chrome/Edge 123+, Firefox 126+, iOS Safari
  26.3+ (macOS Safari partial as of Dec 2026); always pair with Brotli/gzip
  negotiation via `Accept-Encoding`.
- **Load testing & CI noise:** use open-loop generators (`wrk2`, `k6`
  arrival-rate, `vegeta`) to avoid coordinated omission; never average
  percentiles across hosts. Shared CI runners have ~2–3% CV, so micro-gates
  under ~7% cause false alarms—pin thresholds above measured runner noise and
  compare against a pinned/rolling baseline.
