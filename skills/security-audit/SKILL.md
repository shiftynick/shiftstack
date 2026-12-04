---
name: security-audit
description: >-
  Find security vulnerabilities in a codebase and report each one with a
  concrete exploit scenario, its location and the smallest fix. Two modes.
  Security questions, focused reviews, threat models and triage of a specific
  finding get direct guidance. A full audit (reconnaissance, coverage-tracked
  hunting by parallel agents, adversarial validation, verification by a model
  from another provider, and a written report) runs only when explicitly asked
  to audit or pen test a codebase. Triggers: "security audit", "pen test",
  "is this secure", "threat model", "find vulnerabilities", "security review".
---

# Security Audit

Find vulnerabilities that break a real trust boundary, then give the owner the
source evidence, a safe reproduction, a priority, and the smallest fix that
works. This is defensive, source-first work. A lead with no concrete affected
principal, resource or outcome is not a finding.

## Pick the mode

Guidance is the default. Loading this skill doesn't authorize a full audit or
creating files.

- **Guidance** for security questions ("is this secure?"), a focused review of
  some code or a diff, a threat model, methodology, or triage of a specific
  finding. Use only the parts of this skill that help. Don't create an output
  directory or audit files. Focused subagents are fine when they help; they
  report back into the conversation.
- **Full audit** only when the user explicitly asks to audit or pen test a
  codebase, asks for a full, comprehensive or end-to-end security review, or
  asks for audit files. Run every phase below.

If the request could mean either, ask one short question before starting a
full audit.

Never use it to run attacks against live systems.

## Safety rules (both modes)

Reading source is always fine. Running anything the target controls (its
builds, tests, binaries, browsers, fuzzers, fixtures) happens only inside an
OS-enforced sandbox with no external network, an empty allowlisted
environment, a read-only target, scratch-only writes and hard resource limits.
If you can't enforce all of that, don't run it; keep the lead as
`needs_validation`. Never probe deployed services, real accounts, shared
infrastructure or paid APIs. Read [references/sandbox.md](references/sandbox.md)
before running any target code.

## Core principles

**Require a boundary and a result.** For every candidate, name the lower-trust
principal, the input or action it sends, the control that should stop it, the
boundary crossed, the affected principal or resource, and the concrete result.
A missing best practice, a guessed deployment behavior, a generic parser crash
or harm only to yourself is not a finding.

**Use bounded local evidence.** Source establishes the path. A small sandboxed
check settles behavior: an existing test, a minimal harness, a malformed
fixture, a dummy-tenant call, a locally rendered policy. Stop at the minimum
effect that proves the point.

**Respect what source can't show.** Proxies, provider settings, identity
policy, browser headers, broker ACLs and deployment topology are real
controls. If one is decisive and not in the repository, don't assume it's
present or absent. Call the lead `needs_validation` and name the exact
missing fact and a safe way for the owner to check it.

**Separate priority from certainty.** Only confirmed findings get a severity,
and it can't exceed the demonstrated impact:

- **Critical**: an unauthenticated attacker gains code execution, full data
  store access, or takeover of arbitrary accounts.
- **High**: an explicit security control is fully defeated with real
  consequences: authentication bypass, cross-tenant read or write, stored
  script execution against other users, authenticated code execution, or an
  unauthenticated remote stop of a shared service.
- **Medium**: a real boundary violation with limited reach, uncommon
  preconditions, or a narrow set of affected resources.
- **Low**: disclosure of non-secret internals, or an effect that takes
  sustained effort for little gain.
- **Informational**: confirmed but minimal, mainly useful as a step in a
  larger chain.

Between high and medium, ask: does the result fully defeat a control guarding
something that matters, or only weaken it? If you can't state the concrete
damage, the severity is lower than it feels.

**Recommend the smallest effective fix.** Name the invariant the code must
enforce and the narrowest source change that enforces it at the last trusted
decision point, plus a regression test. Prefer that to generic hardening
advice. An audit describes fixes; it doesn't edit the target unless the user
asks.

## Guidance mode

Answer the question that was asked. Pull in only what fits:

- [references/attack-classes.md](references/attack-classes.md) for the core
  classes (injection, access control, files and resources, crypto and
  secrets, business logic, feature abuse, chained issues, wildcard, obvious
  exposures) and the table of domain files.
- One domain file from `references/domains/` when the code crosses that
  domain's boundary, for example `ai-and-llm.md` for an agent's tool calls.
  Apply its `Validation rules` before reporting anything from it.

For a **focused review**, report findings ranked by severity, each with its
location (`path:line`), a concrete exploit scenario (who, what input, what
happens), and the fix. Keep unproven leads separate as needs-validation, with
the exact missing fact. End with one or two sentences on what you examined
and what you didn't, so nobody mistakes a partial look for a clean bill.

For a **threat model**, map the principals, protected resources, entry
surfaces and trust boundaries, then name the few attack paths that matter
most and the control that should stop each. Mark which controls you saw in
source and which you're assuming.

## Full audit

Set up the run, then work through six phases in order. Read each reference
when you reach its phase.

| Phase | What happens | Read |
|---|---|---|
| Setup and 1. Reconnaissance | Pick the output directory, profile (`quick`, `standard`, `deep`) and any budget; read prior runs; map the product, principals, entry surfaces and local test options with four parallel read-only agents; write `architecture.md`; seed `coverage-ledger.json`. | [reconnaissance.md](references/reconnaissance.md) |
| 2. Hunting | Split ledger units by attack domain across parallel hunters; record what each one checked; run coverage critics until no gaps remain or the profile stops. | [hunting.md](references/hunting.md), [attack-classes.md](references/attack-classes.md), the selected `domains/` files |
| 3. Validation | A fresh verifier, on another provider's model when one is reachable, tries to refute each candidate. | [validation-and-reporting.md](references/validation-and-reporting.md) |
| 4. Structured output | Write `findings.json` (`confirmed`, `needs_validation`, `rejected`) and run both validators. | same |
| 5. Verification | One independent verifier per final record; material changes get another fresh verifier. | same |
| 6. Report | Write `REPORT.md`: findings ranked by severity with exploit scenario, location and fix, then leads, hardening notes and coverage. | same |

Default output directory: `~/security-audits/<repo-name>/run-<N>`, outside the
target. The validators live in `scripts/` and need only Node:

```sh
node <skill-dir>/scripts/validate-coverage-ledger.cjs <output-dir>/coverage-ledger.json
node <skill-dir>/scripts/validate-findings.cjs <output-dir>/findings.json
```

**Agents.** Hunters and reconnaissance run as the harness's subagents in
parallel (Claude Code `Agent`, Codex or Antigravity subagents, or T3 Code's
`delegate_task`); with none, run them inline one after another. Verifiers must
be independent of the hunter: in T3 Code, resolve models with
`orchestrator_capabilities` and use read-only `delegate_task` verifiers on a
different provider's model; otherwise a fresh subagent; otherwise a
fresh-context pass of your own. If no other provider was reachable, the
report says so. Record every agent's provider and model in
`run-metadata.json`.

Only you, the parent, write the shared run files. Each agent writes only its
own `agents/<agent-id>/scratch/`.

The run ends in one of two states: the report is written and both validators
pass, or `run_status: "incomplete"` is recorded with its reason and the report
says what's missing. Never stop mid-phase.

## Don't

1. Present a checklist deviation as a vulnerability.
2. Report defense-in-depth advice with no reachable boundary violation. If
   layer A stops the attack, a missing layer B is a hardening note.
3. Test against a live or shared environment.
4. Guess provider, proxy, browser, identity or deployment behavior that isn't
   in source.
5. Treat a principal's intended authority, or harm to itself, as crossing a
   boundary.
6. Claim a stronger effect than you observed.
7. Accept prose-only hunter results that can't be deduplicated or verified.
8. Re-report carried prior findings, or show them to hunters as examples.
9. Give a severity to a `needs_validation` lead.
10. Write the report before independent verification, or let the prose and
    `findings.json` disagree.
