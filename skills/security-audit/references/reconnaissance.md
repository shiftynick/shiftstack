# Setup and reconnaissance

Phase 1 of a full audit: set up the run, map the target, and seed the coverage
ledger. Reconnaissance reads the target and local build and configuration
files only. It never contacts deployed endpoints, identity providers,
registries, brokers, cloud APIs or other shared services.

## Set up the run

Resolve these before anything else:

- **Skill directory**: the absolute path of the folder holding this skill's
  `SKILL.md`. The validators are in `<skill-dir>/scripts/`.
- **Target**: the absolute repository root under review.
- **Repo name**: a stable name from the directory or the local Git remote.
- **Output directory**: a new directory outside the target, by default
  `~/security-audits/<repo-name>/run-<N>` with the next unused `N`. Use a
  directory inside the target only when the user picks it and you have checked
  that version control ignores the whole directory. Otherwise ask for an
  outside path.
- **Source ref**: the commit under review and whether the worktree is dirty.

Then write `run-metadata.json` with at least: `run_id`, `repo`, `target`,
`source_ref`, `profile`, `scope_paths`, `budget` (null if unset),
`execution_policy: "sandboxed-source-and-local-only"`, the domain files
selected, prior-run paths, `agents` (a map from each agent ID to its role and
the provider and model it ran on, filled in as agents start), and
`run_status: "in_progress"`. Update it only when those facts change.

## Pick a profile and scope

Take the profile from the request, or propose one from the target's size and
stakes. The default is `standard`. Record it and state it in the report.

- **`quick`**: a small target, a re-run or a fast first look. Coarsen units to
  surface × boundary × attack class, using the fixed subsystem reference
  `profile/quick/all-in-scope-subsystems`. Run exactly one hunter wave and one
  coverage critic. One fresh verifier per candidate does both candidate
  validation and final verification. Anything the critic adds is recorded as
  `deferred` with reason `quick_profile_final_critic`, not hunted.
- **`standard`**: the workflow as written.
- **`deep`**: high stakes or a large target. Split units by subsystem and
  lifecycle mode, run critic waves until one comes back clean, keep candidate
  validation and final verification as separate agents, and give
  `prior_covered_same_source` units a second independent pass.

A **scoped run** covers named paths, one subsystem, one domain, or the diff
between two refs. Seed units only for in-scope surfaces and record everything
else you see as `out_of_scope`, never `covered`. A scoped or `quick` run
calls itself partial coverage in the report.

Profiles change breadth and redundancy, never the evidence bar: the candidate
gate, the sandbox rules, `needs_validation` discipline, schema validation and
independent verification of `confirmed` records always apply.

## Budget

When the user sets a budget, record it as the maximum number of agent
invocations across all phases. One ledger unit is roughly one hunter; one
candidate is one or two verifiers depending on profile.

- Before launching anything, reserve the four reconnaissance agents, the
  critics the profile needs (one for `quick`; for `standard` and `deep`, one
  after each wave plus one final-clean critic), and at least one verifier. If
  the budget can't cover that, launch nothing: ask for more budget, a narrower
  scope or a lighter profile. If the user keeps the request as is, set
  `run_status: "incomplete"` with `incomplete_reason:
  "budget_cannot_fund_reconnaissance_and_reserves"` and report that no audit
  ran.
- Before each hunter wave, reserve that wave's critic, the final-clean critic,
  and verifier cost (about 1 or 2 per expected candidate; when unsure, 30% of
  what remains after critics). Never spend those reserves on hunters. Assign
  hunters in priority order until the hunting allowance runs out; mark the
  rest `deferred` with reason `budget_cannot_reserve_critics_and_validation`.
- If candidates outnumber what's left for validation, stop hunting, validate
  in fingerprint order while budget remains, and set `run_status:
  "incomplete"` with `incomplete_reason: "validation_budget_exhausted"`. An
  unvalidated candidate stays in the ledger only; it never enters
  `findings.json` or the report as a finding.
- Never exceed a budget the user set without saying so.

## Read prior runs

Look for earlier runs of the same repo (by default, sibling `run-*`
directories). Read every compatible `coverage-ledger.json` and `findings.json`
before planning. If none exist, say so in the report's coverage section.

- A prior source ref alone doesn't prove a path is unchanged. Compare the
  relevant current source with each prior record and unit.
- **Prior `confirmed`, source unchanged**: carry it into the current candidate
  set with the same fingerprint, linked to a current `planned` unit with
  `prior_status: "prior_confirmed_same_source"`. Exclude only that root cause
  from hunters. It still goes through current verification; its Phase 3
  verifier becomes the unit's owner and moves it to `candidate`.
- **Prior `confirmed`, source changed**: seed a planned
  `prior_confirmed_changed_source` unit. Don't exclude it from hunting. It
  stays confirmed only if current validation re-establishes it.
- **Prior `needs_validation`**: if current source still supports the trace,
  carry it with the same fingerprint, linked to a `planned` unit with
  `prior_status: "prior_needs_validation"`, and verify it again.
- **Prior `deferred`, `blocked`, `out_of_scope` or changed-source units**:
  current work. They never suppress a current unit.
- **Prior `rejected`**: suppresses only that exact unchanged claim, not the
  unit it came from.
- A prior same-source `covered` unit can lower priority but stays visible. A
  prior `quick` or scoped run contributes only its recorded evidence, never an
  implied "the rest is fine".

## Map the target

Launch four read-only reconnaissance agents in parallel (inline, one after
another, when no subagents exist). They return facts with
repository-relative `file:line` references and write nothing.

**1a. Product, stack and local operation**

```text
Read the target at <target>. Do not use network access. Return:
1. Product type, users, operators, and ordinary trust-sensitive actions.
2. Languages, frameworks, build system, runtimes, and locally visible deployment models.
3. Repository-relative entry points and subsystem boundaries.
4. Exact build and test commands that could run offline with local dependencies, where
   they write, and which target-controlled inputs they process. Do not run them.
5. Comparable software or protocol visible from local docs and dependencies, or say none.
6. Missing local toolchains or runtime facts that limit bounded execution.
Return only source facts with repository-relative file:line references.
```

**1b. Principals, authority and controls**

```text
Read all source that establishes identity, authorization, isolation, and privilege. Map:
1. Each lower-trust principal and the actions it has by design.
2. Authentication or peer identity at each entry surface.
3. Per-resource authorization and tenant or owner scope.
4. Process, browser, workload, CI, plugin, model/tool, device, or local-IPC authority.
5. Privilege changes, confirmation, revocation, recovery, and fallback paths.
6. Which controls are visible in source and which depend on an unobserved deployment fact.
Return trust boundaries and control locations with file:line references. Do not infer
live reachability.
```

**1c. Entry surfaces, copies and sinks**

```text
Inventory every place in source where external or lower-trust input enters:
HTTP/browser, RPC/message/protocol, files/archives/documents, CLI/env/config,
plugins/dependencies/CI, cloud events/IAM selectors, model context/tool arguments,
mobile/deep-link/webview, and local IPC. For each, follow major transformations,
stored or derived copies, and security-relevant sinks. Record visible limits and
parallel paths to the same effect. Return file:line references. Be complete, but do not
execute anything or send any input.
```

**1d. Local execution and deployment visibility**

```text
Read tests, build definitions, manifests, packaging, and environment overlays. Return:
1. Small offline tests or fixtures that could check trust boundaries with dummy data
   inside an OS-enforced sandbox.
2. Processes that could run on isolated loopback without external or shared dependencies.
3. Commands that would fetch dependencies, publish, call paid or provider APIs, or touch
   shared state. Mark them prohibited.
4. Deployed controls that source can't establish and would need owner confirmation.
5. The active source path for each deployment mode, where the repository fixes it.
6. Whether this machine can enforce: empty allowlisted environment, no external network,
   read-only target and toolchain, scratch-only writes, and CPU, memory, process,
   file-size, disk, and wall-clock limits. Name the tool that would do it.
```

Add a focused reconnaissance agent for each materially different deployment
mode or subsystem these four don't cover. If the budget blocks one, seed that
area as a `deferred` unit and disclose the gap.

## Write the architecture summary

Write `<output-dir>/architecture.md`, about 1,000 words at most:

1. Product, principals, normal authority, and protected resources.
2. A comparable-software baseline, when source supports one. Use it to
   calibrate effort and severity, never to dismiss a demonstrated finding.
3. Stack, deployment paths visible in source, and offline build and test
   limits, including which sandbox controls this machine can enforce.
4. Entry surfaces and the important source-to-sink and lifecycle paths.
5. Trust boundaries and the strongest visible control on each.
6. Starting paths.
7. Prior-run gaps, revalidation targets and carried exclusions.
8. Which domain files were selected and the boundary that required each.

Select a domain file because reconnaissance found the boundary its "When to
use this file" section describes, never because a language or dependency
name appears.

## Seed the coverage ledger

Write `<output-dir>/coverage-ledger.json` as a top-level JSON array. Create
one unit for every material combination of entry surface, trust boundary,
subsystem and applicable attack class, at the profile's granularity (`deep`
adds lifecycle modes).

Each dimension has a human label plus a stable, source-derived reference in
`canonical_refs`: an entry path plus exported scope, a route or message name
defined in source, the control that defines a boundary, a package path, or an
attack-class block. A block reference is the file path relative to
`references/`, `#`, and the class name exactly as written in bold or as a
heading, for example `attack-classes.md#Access control` or
`domains/web-protocol-and-auth.md#Core discipline`. Use the same reference for
the same object across runs. Never lowercase or slug labels to make one.

`coverage_id` is each reference percent-encoded (RFC 3986, uppercase `%HH`,
only `A-Za-z0-9-._~` left bare) and joined with `::` in the order surface,
boundary, subsystem, attack class, then lifecycle when present. Don't compute
it by hand:

```sh
node -e 'console.log(require("<skill-dir>/scripts/validate-coverage-ledger.cjs").canonicalCoverageId(JSON.parse(process.argv[1])))' '{"surface":"...","boundary":"...","subsystem":"...","attack_class":"..."}'
```

Never put a wave, agent, verdict, severity or line number into a reference.
Sort units by `coverage_id`. Duplicate IDs are an error, never a merge.

Each unit:

```json
{
  "coverage_id": "...",
  "canonical_refs": {
    "surface": "src/router.ts#POST /users/:id",
    "boundary": "src/authz.ts#requireOwner",
    "subsystem": "packages/api",
    "attack_class": "attack-classes.md#Access control"
  },
  "surface": "Update-user route",
  "boundary": "Object ownership",
  "subsystem": "API",
  "attack_class": "Access control",
  "starting_paths": ["src/router.ts", "src/authz.ts"],
  "ordinary_attack_class_block": "attack-classes.md#Access control",
  "selected_companion_blocks": [],
  "excluded_blocks": [{"block": "domains/web-protocol-and-auth.md#Web cache poisoning through unkeyed input", "reason": "The route is never cached."}],
  "prior_status": "none",
  "attempts": [],
  "wave": 1,
  "status": "planned",
  "agent_id": null,
  "reviewed_paths": [],
  "local_checks": [],
  "result_fingerprints": [],
  "unresolved": []
}
```

- When a lifecycle mode matters, add both `canonical_refs.lifecycle` and a
  human `lifecycle` field.
- `ordinary_attack_class_block` is null only when no core class applies.
  `selected_companion_blocks` lists each domain class chosen plus that domain
  file's `Core discipline`, `Universal moves` and `Validation rules`.
  `excluded_blocks` lists every block considered and not chosen, with the
  source fact that rules it out.
- `prior_status` is one of `new`, `prior_confirmed_same_source`,
  `prior_confirmed_changed_source`, `prior_needs_validation`,
  `prior_deferred`, `prior_blocked`, `prior_out_of_scope`,
  `prior_covered_same_source`, `prior_covered_changed_source`,
  `prior_rejected_claim_changed`, or `none` (no compatible prior ledger).
  `new` means first seen in this run when prior ledgers exist.
- You may add your own bookkeeping fields (for example `hardening`) but keep
  the fields above stable.

States must follow this table exactly:

| `status` | `agent_id` | `reviewed_paths`, `local_checks` | `result_fingerprints` | `unresolved` |
|---|---|---|---|---|
| `planned` | null | empty | empty | empty |
| `not_applicable`, `out_of_scope`, `deferred` | null | empty | empty | a reason |
| `in_progress` | owner | empty | empty | empty |
| `blocked` | owner | both non-empty | empty | the blocker |
| `covered` | owner | both non-empty | empty | empty |
| `candidate` | owner | both non-empty | non-empty | optional |

Each entry in `local_checks` has its own `agent_id`, non-empty
`reviewed_paths`, `invariant`, `method` (`source` or `local`), `result`, and
`artifact`: null for a source check, or a parent-promoted file under
`agents/<that check's agent_id>/artifacts/` for a local one. The unit's
`reviewed_paths` is exactly the union of its checks' paths. This lets a
hunter's and a verifier's checks sit in the same unit.

When a coverage critic reopens a `blocked`, `covered` or `candidate` unit,
append its live state (`wave`, `status`, `agent_id`, `reviewed_paths`,
`local_checks`, `result_fingerprints`, `unresolved`) plus the critic's
`reassignment_reason` to `attempts`. Then increment `wave`, clear the live
evidence, and assign a different agent. Never copy an archived attempt's
checks or artifacts into the live state.

The ledger is the coverage claim. An architecture summary, an agent count or
"auth reviewed" is not coverage. Validate after seeding, after every update,
and before the report; fix every error before assigning work:

```sh
node <skill-dir>/scripts/validate-coverage-ledger.cjs <output-dir>/coverage-ledger.json
```
