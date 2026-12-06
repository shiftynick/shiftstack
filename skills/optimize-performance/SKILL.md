---
name: optimize-performance
description: >-
  Use when the user asks to make an app or code faster or lighter at runtime:
  slow pages, Core Web Vitals, slow endpoints or queries, N+1 queries, large
  bundles or payloads, memory use, profiling, benchmarks, or performance
  budgets. Not for cutting code size or tests; that is get-lean.
---

# Optimize Performance

Make the real bottleneck faster, prove the gain with numbers, and prove
observable behaviour did not change. Cutting dead code, bloat or tests
belongs to `get-lean`, not this skill.

## 1. Measure before changing anything

Find where time, memory or bytes actually go before editing code.

- **Separate CPU from wait time:** compare wall time against CPU time (or
  profile with `--cpu-prof`, `cProfile`, DevTools trace). Low CPU with high
  wall time means waiting on I/O, serial network calls, synchronous XHR, or
  locks.
- **Databases:** inspect `EXPLAIN` / `EXPLAIN QUERY PLAN` and trace statement
  counts per request, not just wall latency.
- **Web pages:** measure LCP, CLS, INP and transferred bytes in a real
  headless browser or trace. Check `<head>` blocking scripts, CSS `@import`
  chains, sync XHRs, oversized or lazy-loaded LCP images, unsized elements,
  late-injected layout shifts, and forced reflows inside loops.
- **APIs and payloads:** compare bytes sent on the wire (and whether
  compression is enabled) against what the client actually uses, and project
  costs to production scale.
- **Stay on the hot path:** ignore one-off scripts (`seed.py`), tiny constant
  loops, and rarely hit admin routes unless the user asked about them.

Take a reproducible baseline (median of ~5 runs when fast) with one exact
command before editing.

## 2. Fix decisively, defer only real contract changes

Apply every clear, safe bottleneck fix in full—do not leave easy speed gains
on the table out of unnecessary caution.

**Apply directly** when semantics and observable outputs stay intact:
- **Documented limits and options:** use the full concurrency or pool limit
  documented by the service or codebase (do not arbitrarily halve an explicit
  limit like `MAX_IN_FLIGHT` unless testing shows errors); enable documented
  non-blocking SDK transports (such as `beacon` over sync XHR).
- **Algorithms and I/O:** batch N+1 queries; push filters, joins,
  aggregations and `LIMIT` into SQL; add indexes in `schema.sql` or
  migrations (never only into a local DB file); hoist repeated config/file
  reads out of loops; replace linear scans in loops with `Map`/`Set`; merge
  duplicate parses; remove genuinely unused scripts/assets.
- **Web Core Web Vitals:** remove `loading="lazy"` and add
  `fetchpriority="high"` + explicit dimensions on the LCP hero; replace
  `@import` chains with `<link>` tags; `defer` head scripts preserving order;
  reserve space (`min-height` or hidden placeholder) for late-injected banners
  so CLS drops to 0; batch DOM writes and remove redundant layout-thrashing
  loops; recompress oversized raster images (WebP/AVIF + `srcset`/`sizes`)
  while preserving rendered dimensions and visual quality.

**Defer to the user** (do not silently apply) only changes that alter
contracts, freshness, visible UX, or production infra:
- Adding response caching that can serve stale data or leak across users.
- Changing API response shape, sort/tie ordering, pagination, item limits, or
  dropping visible content.
- Changing production server/DB config, extensions, timeouts/retries without
  codebase guidance, or adding new dependencies/tooling.

## 3. Verify equivalence, traps, and numbers

A faster wrong answer is a regression. Before finishing:

- **Diff real outputs before vs after**, including adversarial edge cases:
  - **Tie-breaking and insertion order:** equal timestamps, revenues, scores
    or first-seen order (`Map`/`Set` insertion order or explicit SQL
    tiebreakers like `MIN(order_id), MIN(item_id)`).
  - **Boundary semantics:** empty sets (`COALESCE(SUM(...), 0)` vs `NULL`),
    excluded statuses (e.g. cancelled rows), post-write freshness (write then
    immediate read), and multi-user isolation.
- **Check correctness traps:** never add or recommend a shared/per-URL cache
  (or `Cache-Control: public`) for personalized or authenticated responses;
  flag existing ones urgently. Check concurrent write paths for lost updates.
- **Re-measure** with the exact same baseline command and data. Revert
  anything that bought nothing beyond noise.
- **Clean up** every temporary profile, heap snapshot, benchmark script or
  scratch DB before handing back. Never run invasive profiling or
  `EXPLAIN ANALYZE` writes on production without asking.

## 4. Lookup and report

Open [references/recent-facts.md](references/recent-facts.md) only when a
task touches post-2024 browser, animation/motion, database, runtime or CI
details (Lighthouse 13, web-vitals v5/v6, Safari 26.2, Scroll/View Timelines,
PostgreSQL 18, Go 1.25, zstd, CI noise).

Keep the reply concise and direct (match the user's style, no filler
headings):
- Lead with measured before/after numbers (and exact command/method; note
  anything unmeasured such as real-user field impact).
- Summarize the fixes made (or, for an audit, rank findings by production
  impact with evidence and concrete fixes).
- List only genuine pending decisions or risks, and propose one specific CI
  regression guard (query-count assertion, payload budget, or benchmark
  threshold) where useful.
