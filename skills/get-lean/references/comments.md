
# Comments

Comments let code lie. A stale comment describes behaviour that is gone, a
comment that excuses a hack invites the next agent to copy it, and a TODO
pointing at a fixed bug sends agents on detours. Keep only comments that
tell a reader something the code cannot, and stop new noise from piling up.

The evidence is about wrong and stale comments, not comments as such. In
Google's agent traces, 13% of sessions met a TODO or FIXME that referenced a
bug, and sessions where the agent chased one unprompted took 70% more steps
and 77% more tokens. An accurate comment describing what a method does can
help: one 2026 study found comments improved automated bug fixing by up to
three times. So this target deletes noise and keeps contracts.

Scope is what the user named: the whole codebase or one part of it. Measure
the count of comment lines in scope, excluding the exempt kinds below. Use
the shared loop in `SKILL.md`; changing only comments needs no behaviour
proof beyond a passing build.

## 1. Sort every comment

List every comment in scope with its file and line. Leave out license
headers, tool directives (`eslint-disable`, `@ts-expect-error`, `noqa`, type
annotations in comment syntax, shebangs, pragmas) and generated files, but
count them separately.

Put each comment in one bucket:

- **Narration:** repeats what the code already says. Judge from a newcomer's
  view; if a reader who knows the language would learn nothing, it is
  narration.
- **Stale:** describes code or behaviour that is no longer true.
- **Excuse:** explains away a hacky implementation ("temporary",
  "workaround", "TODO: fix properly", "this is fine because").
- **Dead TODO:** a TODO or FIXME tied to a bug that is closed, or work that
  no longer applies.
- **Contract:** a docstring or interface comment on a public or non-obvious
  function or type, saying what callers need and the signature cannot show:
  units, whether a bound is inclusive, what null means, errors raised, side
  effects, who owns a resource.
- **Why:** a short note at the line where it matters, giving a reason the
  code cannot show, such as a constraint from an external system or a
  workaround for a named upstream bug.
- **Decision record:** a non-obvious decision that shapes more than this one
  spot.

## 2. Act on each bucket

- **Narration and stale:** delete. If a stale comment is a contract, fix it
  instead, since callers rely on it. Check contracts an agent wrote against
  the code: about a fifth of comments from the best model in a 2024 study
  contained statements that were demonstrably wrong.
- **Excuse:** delete the comment and put the hack on the pending list:
  where it is, what is wrong, and what a proper fix looks like. File issues
  (`gh issue create` for GitHub) only if the user asked.
- **Dead TODO:** delete only when both the TODO and the intent behind it are
  obsolete. Check the bug's status and discussion and the file's history,
  not the bug status alone. A TODO that stays gets a link to a live issue,
  as `TODO(<issue link>): ...`.
- **Contract and why:** keep, and trim to the shortest wording that still
  tells the reader what they need.
- **Decision record:** keep it and propose an ADR on the pending list.
  Move it into an ADR only if the user asked, grouping related comments
  into one and leaving no pointer comment behind.

Change only comments. If deleting a comment makes code unclear, improve the
names or structure in a separate, clearly labeled change, or note it in the
report.

Whether code should carry comments at all is contested. Some teams ban them;
Google's style guides and Ousterhout require interface comments and forbid
only comments that restate the code. This target takes the second view
unless the user or the project has already chosen the first.

## 3. Guard

Propose a ratchet on the count of comments outside the exempt kinds, using
the project's own linter (for example ESLint `no-inline-comments`, a custom rule, or a
small script in CI). Exempt license headers, tool directives, docstrings on
exported or public symbols, and TODOs with an issue link. A new why-comment
then raises the count, which needs a reviewer's approval, as the loop
requires.

Avoid baselines that work by adding inline suppressions, such as Ruff
`--add-noqa`: they add a comment for every violation.

Propose a CI check that fails on a TODO or FIXME without an issue link. If the
tracker has an API, a scheduled job can list TODOs whose issue has closed.

In the report, give the count per bucket with the numbers, and put code
that got harder to read without its comment on the pending list.
