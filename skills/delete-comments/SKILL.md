---
name: delete-comments
description: >-
  Audit every code comment in a codebase or one part of it, delete the ones
  that don't earn their place, turn hacks the comments excuse into issues,
  move real decisions into ADRs, and add a lint rule that ratchets comments
  down from here. Triggers: "delete comments", "clean up comments", "comment
  audit", "ban comments".
---

# Delete Comments

Comments let code lie. A comment that excuses a hack lets the next agent copy
the hack. Audit them, keep only what records a real decision, and stop new
ones from piling up.

Scope is what the user named: the whole codebase or one part of it. Ask only
if it's unclear.

## 1. Sort every comment

List every comment in scope with its file and line. Leave out license
headers, tool directives (`eslint-disable`, `@ts-expect-error`, type
annotations in comment syntax, shebangs, pragmas) and generated files, but
count them separately.

Put each comment in one bucket:

- **Tautology:** repeats what the code already says.
- **Excuse:** explains away a hacky implementation ("temporary", "workaround",
  "TODO: fix properly", "this is fine because").
- **Stale:** describes code or behavior that is no longer true.
- **Decision record:** documents an important, non-obvious decision about
  the code.

## 2. Act on each bucket

- **Tautology and stale:** delete the comment.
- **Excuse:** delete the comment and file an issue to fix the hack: where it
  is, what's wrong, and what a proper fix looks like. Use the project's
  tracker (`gh issue create` for GitHub) or its task file if it has no
  tracker. Show the user the list before filing more than a handful.
- **Decision record:** move it into an architecture decision record, in the
  project's ADR folder if it has one (otherwise `docs/adr/`). Group related
  comments into one ADR. Leave no pointer comment behind; the code should
  read without it.

Change only comments. If deleting a comment makes code unclear, improve the
names or structure in a separate, clearly labeled change, or leave a note in
the report.

## 3. Ratchet it

Add a lint rule that bans comments in the scope, with the project's own
linter (for example ESLint's `no-warning-comments` or `no-inline-comments`,
a custom rule, or a small script in CI). Not every comment will go in this
pass, so make it a ratchet:

- Record the current count, or the current comments, as the baseline.
- Fail when the count goes up or a new comment appears outside the
  baseline.
- Lower the baseline whenever comments are removed.

Allow the exemptions from step 1 explicitly in the rule.

## 4. Make it repeatable

Add a project-level `delete-comments` skill to the repo
(`.claude/skills/` and `.agents/skills/`, or wherever the project keeps
skills) that records this repo's specifics: the scope, the lint rule and
baseline file, where ADRs go, and where issues are filed. Keep the method
itself short and point to this skill's steps.

## 5. Report

- Counts per bucket, and comments deleted, issues filed, ADRs written.
- Lines of code shed by this pass, and an estimate of the lines that
  deleting every remaining comment would shed.
- Any code that got harder to read without its comment.
