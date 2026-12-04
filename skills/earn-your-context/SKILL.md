---
name: earn-your-context
description: >-
  Audit the agent-facing prose in a repo (AGENTS.md, CLAUDE.md, skills, rules,
  architecture and spec docs), turn every rule a machine can check into code,
  types, lints or tests, delete the rest that doesn't pay for itself, and
  prove what remains earns its place with a blinded ablation eval. Triggers:
  "earn your context", "audit our agent docs", "prune AGENTS.md", "which
  skills actually help".
---

# Earn Your Context

Every line of agent-facing text costs context on every task. Replace as much
of it as possible with things that are enforced, then prove empirically that
what's left helps.

## 1. Inventory

List every agent-facing text file: AGENTS.md, CLAUDE.md, GEMINI.md, skills,
Cursor and other rule files, architecture and spec docs agents are pointed
at. Give each its size in bytes and whether it's loaded every session or
only on demand.

Sort each claim in each file into one of three buckets:

- **Restates code or types:** delete it.
- **Mechanically enforceable:** turn it into a lint rule, compiler check,
  typed API or test, then delete the prose.
- **Irreducible judgment call:** a candidate to keep, only if it's short.

## 2. Prune and enforce

- Move the enforceable rules into CI, lints, types and tests first, and
  confirm each new check fails on a violation.
- Delete the dead prose.
- Shrink the root instructions to only what automated checks can't catch.

Commit this as its own change before the eval, so the eval measures what's
left.

## 3. Run a blinded ablation eval

Do this before keeping any remaining instructions or skills.

1. Pick 1 or 2 representative real tasks from this repo, each with an
   objective rubric and stress tests (probe tests the solution must pass,
   written before any run).
2. Pre-register a prune rule and write it down before running, for example:
   "drop the larger text set unless its median score beats the smaller set's
   by at least 2 points."
3. Build three conditions on clean commits that differ only in the text
   under test:
   - **A:** the full current instructions and skills.
   - **B:** domain-only instructions.
   - **C:** minimal root instructions only, with no skills or extra docs.
4. Run 3 fresh, isolated replicates per condition per task, each in its own
   worktree from its condition's commit. In T3 Code, use `delegate_task`
   with `isolation: "worktree"`; elsewhere, separate worktrees and fresh
   agent sessions. Use the same model and settings for every run.
5. Audit the transcripts for leaks: which text files each run actually
   opened, versus text that only sat in the system prompt, and whether any
   run saw another condition's text.
6. Grade blind. Strip branch names, SHAs, commit messages and notes, then
   grade only the diffs and built artifacts, with the probe tests plus a
   judge on a different model from the one that did the work (in T3 Code, a
   delegate on another provider).

## 4. Report and act

- A scorecard: each condition's scores per task, with the medians and the
  pre-registered rule's verdict.
- The docs and skills no run ever opened.
- Where extra text hurt, where it helped, and where it made no difference.
- Delete everything that fails the pre-registered prune rule. Don't
  re-argue the rule after seeing the results.
- Turn any recurring failure you saw into a test or lint, not new prose.

Show the user the deletion list before deleting text they wrote by hand,
unless they said to go ahead.
