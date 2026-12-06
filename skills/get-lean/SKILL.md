---
name: get-lean
description: >-
  Use when the user asks to cut bloat from a codebase: "get lean", too much
  code, too many tests, unused dependencies, dead code, repeated code, code
  slop, implicit state machines, comment cleanup, or a long-running
  architectural cleanup ("reduce entropy"). Not for runtime speed.
---

# Get Lean

Make the codebase carry less without changing what it does. Every target uses
the same rules and loop, below. Each target has its own reference file; load
only the one for the target you are working on.

Runtime speed, payload size, queries and bundle size belong to the
optimize-performance skill, not this one.

| Target | Reference | Typical signs |
|---|---|---|
| Code slop | `references/slop.md` | swallowed errors, checks the types already rule out, flag soup, repeated code, wrappers that only forward, options and state nobody uses |
| Dead code and size | `references/dead-code.md` | unused files, exports and functions, stale feature flags, config options nobody sets |
| Tests | `references/tests.md` | tests that assert nothing, tests that break on every refactor, duplicate cases, slow suite |
| Dependencies | `references/dependencies.md` | declared but unused packages, a heavy package used for one function, packages the platform now replaces |
| Comments | `references/comments.md` | comments that narrate code, stale TODOs, excuses for hacks |
| Structure | `references/structure.md` | one meaning implemented several ways across modules, dependency cycles, layers that leak |

## Rules for every lean pass

These override anything in a reference file.

1. **Never apply a behaviour change.** A cut that changes anything a user,
   caller or script can observe is never applied in a lean pass: exit codes,
   whether an error is raised, swallowed or reported, output, public options
   and their defaults, an exported API, a wire or storage format. It goes on
   the pending list with the evidence, and the user decides. Swallowed
   errors are flagged this way, not fixed, unless the user asked for that.
2. **No side effects nobody asked for.** Don't add tools, config files, dev
   dependencies, ADRs, issues, git commits or `git init` unless the user
   asked. Leave changes uncommitted. If the user asked for commits, commit
   each batch on its own and keep automated changes (codemods, `--fix` runs)
   apart from hand edits. Before you finish, delete every cache, report,
   diff file and scratch test you created.
3. **Don't block on the user.** Anything that needs a product decision, or
   deletes something an owner may still want, also goes on the pending list.
   Carry on with other work, and ask only when nothing safe is left.

## Pick a target when the user names none

Run a read-only scan of about fifteen minutes and change nothing. For each
target, get one number with whatever the repo already has, or the tools named
in the reference files: the dead-code tool's issue count, the
unused-dependency count, the duplication percentage from `jscpd`, the count
of tests with no real assertion, the count of broad or empty catch blocks,
the count of comment lines and of TODOs pointing at closed bugs, and lines of
code per top-level directory (`tokei`, `scc` or `cloc`).

Rank the targets by consequence, not by size:

1. Bloat that hides failures or misleads the next reader: swallowed errors,
   fallbacks that return fake data, tests that pass whatever the code does,
   TODOs and comments that point at fixed bugs or describe old behaviour.
2. Bloat that every future change pays for: duplicated logic, dead code,
   options and flags that agents read and imitate, unused dependencies.
3. Bloat that only costs size: narration comments, else-after-return,
   single-use helpers.

Show the ranked list with its numbers in a few lines, then start on the top
target unless the user chooses another.

Switch to the structure target's long-running mode (`references/structure.md`)
when the scan shows the same concept implemented in more than one module,
dependency cycles between core modules, clones that live in different
modules or layers, or a cut that needs a design decision or more than a few
reviewable changes. Small, local repetition stays in the slop target.

## The loop, for every target

1. **Measure.** Pick the target's number and record the exact command that
   produces it. Run the build, type check, lint and tests before you touch
   anything. If the build or tests fail, stop and report: you cannot show
   behaviour is unchanged against a red baseline. Existing lint and type
   errors are part of the baseline.
2. **Cut.** Remove the smallest batch that makes a reviewable change, one kind
   of change per batch. Before applying each cut, ask: could a user, caller
   or script see any difference (exit code, error outcome, output, option,
   default)? If yes, or if you cannot tell, don't apply it; put it on the
   pending list with the evidence (rule 1). Don't trade readability for line
   count, and don't merge things that mean different things to look uniform.
3. **Prove behaviour is unchanged.** Passing tests prove little when the tests
   are weak: in one study, pruning agent patches until the visible tests
   still passed removed needed code more often than not. Choose the proof:
   - The changed lines are covered by tests with real assertions: run the
     full suite.
   - The code is not covered: write characterization tests first. Assert
     what the code does now, not what it should do, and check each one can
     fail by breaking the code on purpose. Remove them afterwards unless the
     user wants them kept.
   - You doubt the covering tests would notice a change: run mutation
     testing scoped to the changed code (`references/tests.md`).
   - You are deleting code because nothing reaches it: the proof is
     reachability evidence, not tests (`references/dead-code.md`).
4. **Measure again** with the same command. If the number did not move, or
   moved only because code went somewhere else (denser lines, code moved
   into config), revert the batch. Judge the number together with step 3,
   never alone.
5. **Guard.** Name the cheapest automated check that would stop this bloat
   growing back. Add it only when the repo already runs that tool and the
   guard is a rule in its existing config: set it to error, and baseline
   current violations so only new ones fail (ESLint `--suppress-rule
   <rule>`; elsewhere a ratchet file of allowed counts that only goes down).
   Otherwise propose it in the report. Every cut gets a guard added or
   proposed; if none fits, say why.

## Report

Four parts, in this order, and nothing else. No method narrative, no extra
metrics.

1. **Numbers:** each target's number before and after, with the command.
2. **Cut:** what was removed, one line per batch.
3. **Pending:** every behaviour change, contract change and decision left
   for the user, each with its evidence; anything you could not verify and
   any step you skipped.
4. **Guards:** added (only where the tool already existed) or proposed.
