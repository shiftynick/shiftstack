
# Code Slop

Slop is code that adds lines without adding behaviour anyone needs. Coding
agents produce it readily. Work in the order below: the first patterns hide
bugs, the last ones only cost lines.

Measure with a count per pattern from a lint run or a grep, scoped to what
the user named. Use the rules and loop in `SKILL.md`; the guard for each
pattern is the lint rule named with it.

## 1. Errors that are swallowed or faked

Find:

- Catch blocks that are empty, only `pass`, or only log at debug level.
- Broad catches (`except Exception`, `catch (e)`) around code that cannot
  raise, or that turn any failure into `None`, `false` or an empty value.
- Failure paths that log and carry on, leaving the caller or the UI waiting
  forever.
- Fallbacks that return placeholder or hard-coded data when a call fails, so
  the failure looks like a real result.

Flag these; don't fix them unless the user asked. Surfacing a hidden failure
changes exit codes and error outcomes, so each goes on the pending list with
where it is, what it hides, and the proposed fix: catch only the errors that
can be handled, make the failure visible, let the rest propagate. Leave
alone best-effort cleanup during shutdown, a bounded retry with a clear end,
an optional-import fallback, and a catch that logs and re-raises.

One kind you cut now: a try/catch that only hides a plain lookup, catching
`KeyError`, `IndexError` or `AttributeError` to supply a default. Replace it
with the lookup that takes a default (`dict.get`, `getattr(obj, name,
default)`, `?.` with `??`) when the result is the same for every input. If
the try block also calls or parses anything, it is not plain; flag it.

Guards: Ruff `BLE001` (broad except) and `S110` (`try`/`except`/`pass`);
ESLint `no-empty` and `no-useless-catch` (catch that only rethrows).

## 2. Checks the types already rule out

Find null, emptiness or type checks on values whose declared type already
excludes the case; the same input validated again in each internal
function; and call-site patches such as `?? ""` or `|| []` added to every
caller instead of fixing the declaration they work around.

Fix: parse input once at the boundary into a precise type and let internal
code trust it. Remove only internal re-checks; a boundary check that rejects
bad input is behaviour.

Guards: typescript-eslint `no-unnecessary-condition` (needs type
information) and `no-unnecessary-type-assertion`; mypy
`warn_unreachable = true`.

## 3. Implicit state machines

Find booleans and nullable fields that together describe one status and can
contradict each other: `isLoading`, `error` and `data` all set at once, or
`isOpen` with `isClosing`. Write the truth table of their combinations; rows
that should never happen mean a missing type.

Fix: replace the fields with one status type (an enum or a discriminated
union) whose variants carry only the data valid in that state. A counter or
a single open flag does not need a state machine. Boolean parameters are the
same smell at a call site (`render(true, false)`); replace them with an
enum, separate functions or keyword-only arguments. Guards: Ruff `FBT001`,
`FBT002` and `FBT003`.

## 4. Options and state nobody uses

Find:

- Options, parameters, fields, hooks and config keys that no caller sets,
  or that every caller sets to the default.
- Parameters a function accepts and never reads.
- State stored but never read: a field, attribute, cache or variable that is
  written and never read.

Prove each one with the unused-config procedure in
`references/dead-code.md` (section 4, with the text search from section 2),
then delete it, inlining the default where code relied on it. A public
option, CLI flag, environment variable, default or serialized field is
behaviour users see; put it on the pending list instead.

Guards: Ruff `ARG001`, `ARG002` and `F841`; ESLint `no-unused-vars`;
TypeScript `noUnusedParameters`.

## 5. Repeated code

Detect clones with `jscpd` (defaults: 50 tokens, 5 lines) or PMD CPD.
Exclude generated, vendored and fixture code. Look first at clone groups
where a fix landed on one copy and not the others.

Before adding any helper, search for one that already exists. Agents often
rebuild what the repo or an installed package already does, and the copy
drops behaviour the original had.

Merge copies only when they mean the same thing and change together. When a
shared function has grown flags and branches to serve callers that differ,
inline it back into each caller, keep only the code each caller uses, then
extract again from what is left (Sandi Metz). Keep small, obvious copies;
merge copies that carry business rules. Clones that span modules or layers
belong to `references/structure.md`.

Guard: `jscpd` in CI with `--threshold` just above the measured percentage,
lowered as clones go.

## 6. Needless abstraction

Apply the deletion test to each layer: delete it in your head. If the
complexity vanishes, delete it for real. If it spreads to every caller, keep
it. Candidates: methods and classes that only forward their arguments; an
interface, factory or strategy with one implementation and no second one
planned; single-use helpers and constants that hide a one-liner.

Guard: ESLint `no-useless-constructor`. For the rest there is rarely a lint
rule.

## 7. Nesting and redundant branches

`else` after `return`, nested conditionals that guard clauses would flatten,
and redundant conditional blocks. Low consequence: let the linter fix them.
Guards: Ruff `RET505`, ESLint `no-else-return`.

## Agent diffs

When the slop comes from recent agent work, review the diff before the
codebase: check `git diff --stat` against the request and revert edits to
files the task did not need.
