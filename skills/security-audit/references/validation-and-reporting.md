# Validation, verification and reporting

Phases 3 to 6 of a full audit: try to refute every candidate, write
`findings.json`, verify each final record with an independent model, then
write the report.

## Choosing independent verifiers

The agent that checks a finding is never the agent that found it, and where
possible it runs on a different provider's model, so the same blind spots
don't confirm themselves.

1. **T3 Code (`delegate_task` is available).** Call
   `orchestrator_capabilities` once to see which providers and models are
   reachable. For each candidate, pick a flagship model from a different
   provider than the hunter that found it (look it up in `run-metadata.json`
   under `agents`). In Phase 5, prefer a provider that neither hunted nor ran
   Phase 3 on that record; with only two providers, use the one that didn't
   hunt. Start each verifier with its own `delegate_task`, high reasoning
   effort, review role, and wait for the result. Verifier delegates are
   read-only: they read source and the evidence you give them, and change
   nothing.
2. **No T3, but the harness has subagents** (Claude Code `Agent`, Codex
   subagents, Antigravity subagents). Use a fresh subagent per candidate. If
   the harness lets you choose a model, choose a different one from the
   hunter's.
3. **No subagents.** Do a fresh-context pass yourself: verify from the
   written record and the source alone, re-reading every cited line, without
   relying on your hunting notes.

Record each verifier's provider and model in `run-metadata.json`. If a
different provider wasn't reachable, say so in the report's verification
line (for example "verified by a second Claude model; no other provider was
available") rather than letting a same-model check pass as independent. Never
substitute another model silently when the one you chose is unavailable.

A read-only verifier that needs a local check to decide returns the exact
check it wants (command, input, limits) instead of a decision. Run it in the
sandbox under that verifier's agent ID, promote the output, and start a new
verifier on the same model with the candidate, its own earlier request and
the check output. Never send a follow-up to an old delegate.

## Phase 3: Try to refute every candidate

After the final coverage critic (or a recorded early stop), merge the
hunters' candidates and any carried prior records by fingerprint and root
cause. Give each unique candidate to its own fresh verifier, chosen as above.

The verifier gets only: the candidate, its linked ledger checks and artifact
paths, the architecture facts needed to read the path, the relevant domain
`Validation rules` blocks, the "Reading versus running" section of
[sandbox.md](sandbox.md), the three branches of `scripts/report-schema.json`
verbatim, and any prior records with the same fingerprint. Never another
verifier's conclusion.

```text
You did not write this candidate. Try to refute it from repository source and the
evidence provided. Never contact deployed endpoints or external or shared services.

1. Check every trace and evidence file, line, scope, and description. The first
   entry must be a real lower-trust entry point and the last the claimed sink or
   boundary effect.
2. Rebuild the strongest controls on the path that source shows: validation,
   identity, authorization, normalization, lifecycle, framework, and containment.
   If the architecture names a comparable product, note whether it shares the
   pattern, as calibration only.
3. For a proposed confirmed candidate, check the observed result, the input and
   interface shape, the conditions, and the affected dummy principal or resource.
   Don't infer a stronger result. If you need a local check to decide and can't run
   one, return {"decision": "needs_check", "check": {...}} with the exact command,
   input, and limits instead.
4. Check that likelihood, impact, confidence, and the proposed fix match only what
   the evidence shows.
5. For a proposed needs_validation candidate, decide whether the blocker is truly
   outside source and local observation. If source refutes the trace, reject it. If
   the missing fact is still decisive, keep needs_validation and make the local and
   owner-run plans exact and harmless.
6. Keep the fingerprint unless you found a genuinely different root cause.

Return exactly one JSON object and no prose:
{"decision": "confirmed|needs_validation|rejected", "record": { ... }}
where record matches the schema branch for that decision. Your record replaces the
hunter's wording.
```

Rules for decisions:

- `needs_validation` becomes `confirmed` only when the verifier
  independently establishes the full path and the bounded observed result.
- `confirmed` drops to `needs_validation` when a specific deployment or
  runtime fact is still unknown.
- `rejected` when source, local behavior, a visible control, missing real
  impact or an impossible prerequisite refutes the claim.
  `needs_validation` is never a parking place for a speculative idea.

The parent checks the fingerprint came back unchanged (or that a new root
cause really is new), merges corrections, records the decision in every
linked ledger unit, and keeps one record per fingerprint. A verifier's own
local evidence goes into the unit as a check with the verifier's agent ID,
next to the hunter's. For a carried prior record's unit, the Phase 3 verifier
becomes the unit's owner and moves it to `candidate`. Discard a malformed or
prose-wrapped result without repairing it and use a fresh verifier if budget
allows; otherwise the candidate stays unvalidated in the ledger and the run is
incomplete.

## Phase 4: Write and validate `findings.json`

Write every decided record to `<output-dir>/findings.json`, sorted by
fingerprint. Read `scripts/report-schema.json` just before writing; it
rejects extra fields, so strip hunter wrapper fields like `proposed_verdict`.

- **`confirmed`** uses `root_cause`, `intended_behavior`, `trace`,
  `evidence`, `conditions`, `execution`, `remediation`, `severity` and
  `confidence`. `execution` uses the target's own interface (an HTTP request,
  a CLI call, a library call, a message, a file fixture, a browser action, a
  rendered policy or a local harness), and `observed_result` states what
  actually happened.
- **`needs_validation`** uses `claimed_root_cause`, `trace`, `evidence`,
  `blockers`, and a `validation_plan` with `local`, `deployment` or both
  (both only when each settles a different fact). No severity, execution,
  remediation or reason.
- **`rejected`** uses `claimed_root_cause`, `trace`, `evidence` and
  `reason`. It's kept so later runs don't repeat the claim without new
  evidence.

Every record has a stable fingerprint, title, description and
repository-relative paths. Overall severity never exceeds demonstrated
impact. Then run both validators and fix every error:

```sh
node <skill-dir>/scripts/validate-findings.cjs <output-dir>/findings.json
node <skill-dir>/scripts/validate-coverage-ledger.cjs <output-dir>/coverage-ledger.json
```

Passing proves format and consistency only, not that a finding is real.

## Phase 5: Verify each final record

Start one independent verifier per `confirmed` and `needs_validation`
record, in parallel, chosen as described at the top of this file. It checks
the structured record, not the hunter's write-up. In a `quick` run, the Phase
3 verifier already did this and Phases 3 and 5 merge. No profile skips
independent review of a `confirmed` record.

For `confirmed`, the verifier checks:

1. Every trace and evidence path, line, scope and described operation.
2. The real entry interface and the exact input shape.
3. Every condition, parser or policy step, preventing layer, and the observed
   result.
4. The affected principal or resource and the demonstrated impact.
5. Severity: realistic likelihood, demonstrated impact, overall no higher than
   impact.
6. The fix: does it enforce the invariant, or just move trust somewhere else?

For `needs_validation`, the verifier checks:

1. The source path is real and supports only the stated `claimed_root_cause`.
2. Every blocker is decisive and can't already be answered locally.
3. It names a boundary and a concrete possible result, not a generic worry.
4. The validation plan is exact. `local` uses a bounded fixture;
   `deployment` asks the owner to look at a configuration, identity, route,
   policy or runtime fact, and never sends audit traffic to a deployment.
5. The fingerprint matches prior and current records for the same root cause.

It returns exactly one JSON object and no prose:
`{"decision":"verified","fingerprint":"..."}` or
`{"decision":"replace","reason":"...","record":{...}}`, where a replacement
matches its schema branch.

- A wording or line-number correction that doesn't change meaning can be
  applied directly.
- A material replacement (a stronger verdict, or a changed root cause, trace,
  input, observed result, impact or severity) goes to another new verifier
  that hunted nothing, didn't do Phase 3, and didn't propose the
  replacement. Apply it only once that verifier agrees; repeat if it
  proposes another material change. If budget or independence runs out,
  remove the disputed record from `findings.json`, leave its unit as an
  unresolved candidate, and mark the run incomplete with the exact reason.
- If a verifier finds a separate root cause, give it a new fingerprint and
  send it through Phase 3 first.

After every applied change, rerun both validators and update the ledger. Set
`run_status: "complete"` only when every ledger candidate has an independent
final decision and every retained record passed this phase.

The run ends in one of exactly two states: (a) the report is written and both
validators pass, or (b) `run_status: "incomplete"` is recorded with its exact
reason and the report discloses the gap. Never stop mid-phase.

## Phase 6: Write `REPORT.md`

Only after Phase 5, write `<output-dir>/REPORT.md` from the final records,
the ledger, and the hunters' hardening notes. The prose never changes a
verdict, severity, blocker or impact from `findings.json`.

```markdown
# Security audit: <repo> at <short source ref>

<Two or three sentences: overall posture, the most serious result, and whether
this was a full, partial or incomplete pass.>

Profile: <quick|standard|deep>, <full or scoped to ...>. Budget: <n agents used of
m, or none set>. Execution: source review plus sandboxed local checks only.

## Findings

| # | Severity | Title | Where |
|---|---|---|---|
| 1 | High | ... | `src/authz.ts:42` |

### 1. <Title> (<Severity>)

- **Where:** `path:line` for the entry point and the sink.
- **Exploit scenario:** who the attacker is, what they can already do, the exact
  input or action they send, and what happens to which principal or resource.
- **Evidence:** the bounded local reproduction in the target's own interface, the
  conditions it needs, and the observed result.
- **Why this severity:** likelihood and impact in one or two sentences.
- **Fix:** the invariant to enforce, the smallest source change at the last
  trusted decision point, and a regression test.

## Needs validation

<Each lead: title, source trace, the exact blocker, a bounded local next step,
and a safe check the owner can run. No severity; these are not confirmed.>

## Hardening notes

<Gaps with no reachable boundary violation, and good patterns worth keeping.>

## Coverage

- **Examined:** <counts of covered, candidate and blocked units, and the main
  surfaces and attack domains they span>.
- **Not examined:** <deferred and out-of-scope units with their reasons; for a
  quick, scoped, budget-limited or incomplete run, say plainly that it is
  partial>.
- **Prior runs:** <which were used, carried confirmations, changed-source
  revalidations, or "no prior run">.
- **Critics:** <the final critic's result, or which critic didn't run>.
- **Verification:** <which providers and models verified the findings, and any
  independence gap, for example no second provider available>.
```

Rank findings by severity, highest first. If candidate validation ran out of
budget, open the report by saying the run is incomplete and list each
unvalidated fingerprint and unit; never present those as findings. Mention
rejected records only where they explain a prior disagreement or a coverage
decision.

The exploit scenario and evidence describe only the bounded local check that
was run. Don't add live-probe instructions, and don't assume an HTTP endpoint,
external account or live environment the target doesn't have: a library
finding may be a function call, a parser finding a fixture, a CLI finding a
command.

Keep the report proportional to the evidence. A clean run can have zero
confirmed findings. Say so, and state what coverage and validation limits
remain, without inventing low-severity findings to fill the page.
