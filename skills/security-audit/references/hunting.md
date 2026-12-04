# Hunting

Phase 2 of a full audit: assign ledger units to hunters, record what they
checked, and use coverage critics to find gaps.

## Split the work

Group the `planned` units by attack domain: one core class from
`attack-classes.md`, or one domain file. Give each group to one hunter, and
split a group further when it spans unrelated subsystems or boundaries. Never
leave a unit silently unassigned because of an agent limit; a unit the budget
can't reach is `deferred` with reason
`budget_cannot_reserve_critics_and_validation`.

Run hunters in parallel:

- Use the harness's subagents: Claude Code `Agent` (several calls in one
  message), Codex subagents, or Antigravity subagents. In T3 Code,
  `delegate_task` also works and lets hunters run on different providers'
  models.
- With no subagents, hunt the groups yourself, one at a time, following the
  same prompt and result contract.

Record each hunter's provider and model in `run-metadata.json` under
`agents`. Verification later needs to know who found what.

When a budget or profile limits hunters, take units in this order: (1)
unauthenticated or lowest-trust entry surfaces first; (2) boundaries guarding
the most valuable things (credentials, cross-tenant data, code execution,
release authority); (3) prior-run gaps, revalidation targets and changed
source; (4) classes that tend to produce confirmed findings for this kind of
target. Break ties by `coverage_id`.

Before launch, set each assigned unit to `in_progress` with the hunter's
agent ID, and create that agent's `scratch/` and `artifacts/` (see
[sandbox.md](sandbox.md)). Hunters read source, write only to their own
`scratch/`, and return one structured result. They never edit target source
or any shared file.

## The hunter prompt

Every hunter prompt contains, in this order:

1. Two sentences: the hunter's job is to find source-grounded failures of a
   security invariant in its assigned units, and it must return exactly one
   JSON object matching the contract at the end of the prompt.
2. `architecture.md`, verbatim.
3. Its coverage IDs, with each unit's subsystem, boundary, starting paths and
   block map from the ledger.
4. The selected blocks copied verbatim, never just their names: each core
   class from `attack-classes.md`, and for each domain file its `Core
   discipline`, the chosen class entries, `Universal moves` and `Validation
   rules`.
5. The excluded blocks with the reason for each.
6. The hunting method and candidate gate below.
7. The sandbox rules: the "Reading versus running" section of
   [sandbox.md](sandbox.md), the hunter's `scratch/` path, its agent ID, and
   the files it may ask to have kept, with their size limits.
8. Carried prior findings to skip (fingerprint, title and root cause only),
   and coverage IDs owned by other hunters that it must not duplicate.
9. The result contract below, plus the `confirmed` and `needs_validation`
   branches of `scripts/report-schema.json`, verbatim.

If the hunter finds a different boundary outside its scope, it returns it
under `uncovered` so the parent can create a unit for the next wave.

### Hunting method (include in every hunter prompt)

```text
Find source-grounded security invariant failures and the smallest fix. Stay within
source review and bounded local checks in the sandbox. Never contact deployed
endpoints, provider APIs, registries, identity systems, message brokers, shared
services, or other users. Use local dummy data only.

Read the code at depth. Follow each assigned input through parsing, identity,
authorization, normalization, state, derived copies, and the final sink. Read
sibling, legacy, batch, retry, cancellation, migration, and error paths that reach
the same effect. Compare sibling controls for equivalence, not only presence, and
compare what one component guarantees with what the next one assumes.

Work from a concrete invariant:
1. Name the lower-trust principal and what it can already do.
2. Name the accepted value, action, state change, or resource selector.
3. Find the control that should reject, bind, isolate, limit, or revoke it.
4. Trace the exact source path after that decision.
5. Stop at the smallest affected dummy record, wrong return value, process-integrity
   effect, or locally observable shared-resource effect.
6. State the source change and regression test that would enforce the invariant.

Bound the depth: trace only paths that reach your assigned boundary or that it
relies on. Stop as soon as the invariant is settled either way and record it as
covered, candidate, blocked, or uncovered.

Test the sad paths where the interface accepts them: absent, empty, zero, negative,
maximum, over-limit, duplicate, mixed encoding, stale, revoked, reordered,
concurrent, partly migrated, failed dependency, and rollback. Compare
canonicalization and units at every parser or policy handoff. In a multi-step issue,
treat each step's output as a prerequisite; if one isn't established, record a
blocker.

When a high or critical candidate shows a reusable root cause, search your own
assigned units for variants. Merge the same root cause but establish each variant's
conditions and impact separately. Return a variant outside your units as uncovered.

Use the narrowest local check that settles the claim, and only inside the sandbox
described in this prompt. If any sandbox control is missing, don't execute: return
needs_validation naming that control. Prefer an existing unit test, a minimal
function harness, a dummy-tenant service call, a small malformed fixture, a
deterministic race schedule, or a locally rendered policy. Don't install or fetch
anything. Record the input, command, limits, and minimal result. Write only in your
scratch directory, and list the scratch files you want kept; the parent decides
whether to promote them. Never stress availability, hit a live target, use a real
credential, publish anything, or continue past the minimal observed effect.

A deployment, browser, provider, broker, OS, proxy, package, secret, or identity fact
outside source is not proof either way. If one is decisive, return needs_validation
with the exact missing fact and a safe check the owner can run.
```

### Candidate gate (include in every hunter prompt)

```text
1. A candidate needs a complete repository-relative source trace and evidence for
   the claimed root cause, including the strongest control visible in source.
2. A proposed confirmed record also needs a bounded local observed result, real
   impact across a stated boundary, complete conditions, and no visible layer that
   prevents it.
3. Don't upgrade a crash into code execution, ordinary work into a shared outage, or
   a same-principal action into privilege gain.
4. If a required fact can't be seen in source or observed locally, use
   needs_validation with exact blockers and no severity.
5. A missing best practice with no affected principal or resource is a hardening
   note, not a finding. A candidate that source disproves is dropped, not
   needs_validation.
6. Give the same root cause the same fingerprint in every state. It matches
   ^[A-Za-z0-9][A-Za-z0-9._:/@+-]*$ and contains no line, wave, agent, severity, or
   verdict.
7. Return an empty candidate array when nothing passes.
```

## The hunter result

The hunter returns exactly one JSON object and no prose:

```json
{
  "units": [
    {
      "coverage_id": "one assigned ID",
      "disposition": "covered|candidate|blocked",
      "reviewed_paths": ["repo/relative/path"],
      "checks": [
        {
          "agent_id": "this hunter's ID",
          "reviewed_paths": ["repo/relative/path"],
          "invariant": "the control checked",
          "method": "source|local",
          "result": "what source or the bounded check established",
          "artifact": null,
          "keep": ["scratch-relative file to promote, local checks only"]
        }
      ],
      "candidate_fingerprints": [],
      "unresolved": []
    }
  ],
  "candidates": [],
  "hardening": ["concrete non-finding note"],
  "uncovered": [
    {
      "surface": "...",
      "boundary": "...",
      "subsystem": "...",
      "attack_class": "...",
      "starting_paths": ["repo/relative/path"],
      "reason": "why this needs its own unit"
    }
  ]
}
```

- Every assigned coverage ID appears exactly once in `units`.
- `covered`: non-empty paths and checks, nothing unresolved, no candidate.
  `candidate`: the same evidence plus linked fingerprints. `blocked`: partial
  paths and checks, a non-empty `unresolved`, no fingerprint.
- The unit's `reviewed_paths` is exactly the union of its checks' paths. All
  paths are repository-relative.
- Each `candidates` entry follows a schema branch but uses
  `proposed_verdict` instead of `verdict`. A proposed `confirmed` has every
  field of that branch: `fingerprint`, `title`, `description`, `root_cause`,
  `intended_behavior`, ordered `trace`, `evidence`, `conditions`, `execution`
  (only the bounded check already done, with the actual output in
  `observed_result`), `remediation`, `severity` and `confidence`. A proposed
  `needs_validation` has `fingerprint`, `title`, `description`,
  `claimed_root_cause`, `trace`, `evidence`, non-empty `blockers`, and a
  `validation_plan` with at least one applicable `local` or `deployment`
  step. A deployment step is something the owner observes, never a probe of a
  live target.
- A trace with several steps starts at `entrypoint`, ends at `sink`, and
  labels the steps between them `propagation`.

## Update the ledger

For each hunter result:

1. Check each unit result maps to exactly one assigned coverage ID. Reject
   duplicate or missing IDs, unsafe agent IDs, source checks with artifacts,
   and anything malformed. A failed or unsupported result leaves the unit
   `planned` for reassignment.
2. Promote requested `keep` files with the procedure in
   [sandbox.md](sandbox.md), then set each local check's `artifact` to the
   promoted path under `agents/<agent-id>/artifacts/` and drop `keep`. A
   local check whose file couldn't be promoted is not evidence.
3. Copy paths, checks, fingerprints and unresolved facts into the unit. Keep
   the hunter's `hardening` notes in a bookkeeping field on the unit for the
   report.
4. Validate the ledger. An invalid ledger can't drive the next assignment.

Merge candidates by fingerprint, then by root cause. One root cause reachable
through several paths is one candidate with the strongest complete trace.
Related but independent missing controls get separate fingerprints. Send each
candidate to validation once.

## Coverage critics

After each wave, run one fresh, read-only coverage critic. Give it
`architecture.md`, the full ledger with block maps, the current candidate
fingerprints and states, and the prior-run gap summary. It reads source,
runs nothing, and returns exactly:

```json
{
  "missing_units": [
    {
      "surface": "...",
      "boundary": "...",
      "subsystem": "...",
      "attack_class": "...",
      "starting_paths": ["repo/relative/path"],
      "selected_companion_blocks": ["domains/FILE.md#Block"],
      "excluded_blocks": [{"block": "domains/FILE.md#Block", "reason": "..."}],
      "reason": "source-backed coverage gap"
    }
  ],
  "reassign_ids": ["existing ID that didn't really close"],
  "resolved_prior_leads": ["fingerprint"],
  "stop": false
}
```

The critic looks for unmapped entry points, unchecked parallel paths, missing
lifecycle modes, selected domain classes with no unit, unjustified
exclusions, units closed without real paths or checks, and prior
`needs_validation` or changed-source gaps no unit covers. It proposes
coverage, not findings.

The parent then:

- Rejects proposed units outside scope or the sandbox boundary, derives IDs
  for the rest, and drops duplicates of current units. In a scoped run,
  out-of-scope gaps become `out_of_scope` units.
- For each valid `reassign_id`, archives the live state in `attempts` with the
  critic's reason and reopens the unit for a different hunter (see the ledger
  rules in [reconnaissance.md](reconnaissance.md)).
- Marks each `resolved_prior_leads` fingerprint resolved with the critic's
  reason.
- Validates the ledger.

In `standard` and `deep`, when a post-wave critic finds nothing and no units
are `planned`, run a separate final-clean critic. Coverage is complete only
when it also finds nothing; otherwise queue its work and repeat. In `quick`,
the single critic's additions become `deferred` with reason
`quick_profile_final_critic` and no further wave runs. If time or budget
forces an early stop, mark untouched units `deferred`, keep the reason, and
say so in the report. A wave or agent cap is never evidence of complete
coverage.
