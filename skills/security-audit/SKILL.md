---
name: security-audit
description: >-
  Use for security questions, reviews, threat models and finding triage, or
  when the user asks to audit or pen test a codebase: "security audit", "is
  this secure", "find vulnerabilities".
---

# Security Audit

Find real vulnerabilities that cross a trust boundary, verify them honestly,
rank by actual impact, and provide concrete fixes. Never attack live or
deployed systems.

## 1. Match depth to the ask

- **Focused review / question** ("is this endpoint safe?"): read the target,
  its auth middleware, callers, and config directly. Lead with a clear verdict
  (safe / do not ship), ranked findings with `file:line`, concrete exploit
  path, and complete fix. No extra subagents or output files.
- **Standard codebase audit** (default for full reviews up to ~50 source
  files): trace all entry points, auth/authz boundaries, data sinks,
  file/URL handling, secrets, business logic, and availability/DoS paths
  systematically. Read [references/checklists.md](references/checklists.md)
  for high-signal non-obvious patterns. Verify non-obvious exploits locally
  (in a temp copy/DB if runnable, or exact code trace—never guess whether a
  regex or parser fires). Run one brief adversarial self-check pass to drop
  false positives before reporting. Do not modify target files.
- **Deep multi-model audit** (only when explicitly asked for "deep" /
  "multi-model" or on very large multi-service codebases): split subsystems
  across parallel subagents and verify High/Critical findings with a fresh
  independent verifier. Keep orchestration mechanics out of the user's report.
- **Fix mode** ("find and fix the security holes"): fix **every** confirmed
  vulnerability completely AND apply standard non-breaking hardening where
  appropriate (request body-size cap, `SameSite=Lax`, opt-in `Secure` cookie
  flag via env var so local plain-HTTP dev still boots, login throttling with
  any lockout trade-off disclosed, security headers, generic 500 errors with
  no stack traces). Add regression tests proving each exploit is closed while
  normal behaviour still works, verify the app starts cleanly, and summarize
  what changed plus anything left alone.

## 2. Trust-boundary & severity discipline

Every reported finding must name: **lower-trust principal → input/action →
defeated control → concrete impact**.

- **Hardcoded secrets in source are ALWAYS confirmed findings:** API keys,
  signing secrets, private keys, or default production credentials committed
  in source are confirmed findings (Critical if granting auth/admin takeover;
  High or Medium by blast radius for third-party keys like Mailgun/Stripe).
  Tell the owner to remove, rotate, and scrub git history; note "liveness
  not checked externally" rather than hiding it under `needs_validation`.
- **Drop false positives explicitly (do not inflate to Low/Medium):**
  - `Access-Control-Allow-Origin: *` on APIs authenticated solely via
    `Authorization: Bearer` headers (no cookies / no `Allow-Credentials:
    true`) is **not** a vulnerability.
  - Parameterized SQL, validated allowlists, properly escaped template
    output, and harm solely to oneself are **not** vulnerabilities.
  - Reserve **"Needs checking"** strictly for unobservable deployment facts
    (e.g. whether an unreferenced seed script was executed in production).

**Severity scale:**
- **Critical:** unauthenticated RCE, full data-store dump, arbitrary account
  or admin takeover (e.g. `alg:none`, hardcoded JWT secret, self-role
  escalation to admin).
- **High:** auth bypass, cross-tenant read/write/delete (IDOR), path
  traversal exposing DB/source/other users' files, stored XSS stealing
  sessions or acting as victims, **SSRF reaching internal IPs / cloud
  metadata (`169.254.169.254`) / `file://` or leaking response/status/error
  oracles**, or unauthenticated remote server crash/DoS.
- **Medium:** bounded boundary violation, authenticated DoS/ReDoS, weak
  password hashing (unsalted SHA-256), CSRF, missing login throttling or
  missing body-size cap.
- **Low:** stack traces in error responses, non-secret internal disclosure.

## 3. Verification & output hygiene

- **Bounded local testing only:** never hit deployed services, real accounts
  or external APIs. If you run the local app to prove an exploit, use a
  throwaway copy/DB and clean up all temporary scripts or PoC files.
- **State uncertainty honestly:** if an exploit variant (e.g. a `javascript:`
  URL regex edge case) did not trigger when tested, say so—never overclaim.
- **Clean, user-facing report:** rank findings worst-first with `file:line`,
  exact exploit scenario, and complete fix (plus regression-test advice).
  Match the user's preference for concise, scannable prose—**never include
  internal process chatter** (verifier models, harness notes, or workflow
  boilerplate).
