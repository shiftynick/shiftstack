# Upstream

Written from scratch on 2026-12-06. No wording or code is copied from third-party
skills. Dates and post-2024 facts in [references/recent-facts.md](references/recent-facts.md)
were checked against primary sources on 2026-12-05:

## Primary sources

- web.dev: Core Web Vitals thresholds and "LCP and INP are now Baseline Newly available" (2025-12-17)
- Chrome for Developers: Lighthouse 13.0 (2025-10-10), CrUX methodology & soft navigations (2026-09-20), Speculation Rules, bfcache
- GoogleChrome/web-vitals: v5 (May 2025) and v6 (Jul 2026) changelogs
- GoogleChrome/lighthouse-ci: configuration documentation (`numberOfRuns`, aggregation methods)
- React blog: "React Compiler v1.0" (2025-10-07)
- WHATWG HTML spec (`sizes="auto"` with `loading="lazy"`) and caniuse (`zstd` support)
- PostgreSQL 18 docs (`EXPLAIN ANALYZE` buffers & `Index Searches`, partial indexes, `pg_stat_statements`, `pg_stat_user_indexes`)
- Django (`assertNumQueries`), Rails (`strict_loading`), SQLAlchemy (`raise`/`raiseload`), Prisma query logging docs
- Go 1.25 release notes & "Container-aware GOMAXPROCS" (2025-08-20)
- Node.js docs (`perf_hooks`, undici `fetch` socket/timeout defaults, heap snapshots)
- Abseil Fast Tip #39 ("Beware microbenchmarks bearing gifts"), Dan Luu ("Some latency measurement pitfalls"), CodSpeed CI variance data (2025-07-30)
- Animation & motion constraints adapted from `ibelick/skills` (`fixing-motion-performance`, commit `aa3806d`, MIT)
