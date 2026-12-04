# Upstream

| Source | Path | Commit | Synced | How |
|---|---|---|---|---|
| cloudflare/security-audit-skill | skills/security-audit | c1c8a8c1471069fb0e188eeaff69b8e8db6564a8 | 2026-12-04 | adapted by hand; MIT, see LICENSE-cloudflare |

## What came from upstream

- `scripts/validate-findings.cjs`, `scripts/validate-coverage-ledger.cjs`,
  `scripts/report-schema.json` and both `*.test.cjs` files: unchanged copies,
  moved into `scripts/`.
- `references/domains/*.md`: the ten domain files, lowercased file names,
  with the `subagent_type` labels removed and cross-references renamed. The
  content is otherwise upstream's.
- `references/attack-classes.md`: upstream's core classes, with a new table
  routing to the domain files.
- `references/reconnaissance.md`, `hunting.md`, `validation-and-reporting.md`
  and `sandbox.md`: upstream's workflow (two modes, reconnaissance, coverage
  ledger, hunter and critic waves, adversarial validation, schema-checked
  findings, independent verification, sandbox and write-isolation rules),
  rewritten shorter in our style.

## What we changed

- Verification prefers a model from a different provider than the hunter,
  resolved through T3 Code's `orchestrator_capabilities` and run as read-only
  `delegate_task` verifiers, falling back to the harness's subagents and then
  a fresh-context pass. The report states any independence gap.
- Hunters are grouped by attack domain and run in parallel when subagents
  exist, inline otherwise. `run-metadata.json` records each agent's provider
  and model.
- One `REPORT.md` (findings ranked by severity, each with exploit scenario,
  location and fix, then leads, hardening notes and coverage) replaces
  upstream's `REPORT.md`, `FINDINGS-DETAIL.md` and `NEEDS-VALIDATION.md`.
- The artifact promotion procedure appears once, in `sandbox.md`, instead of
  being copied into every hunter and verifier prompt; agents now list the
  scratch files they want kept and the parent promotes them.
- Guidance mode gained short output shapes for a focused review and a threat
  model.
- The default output directory is `~/security-audits/<repo>/run-<N>`.

## Dropped

- Upstream's README, install instructions and contact details.
- Platform terminology (`research` and `general` agent roles,
  `subagent_type`), replaced by the harness-specific routing above.
