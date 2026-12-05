
# Dead Code and Code Size

Dead code costs twice: people and agents read it, and agents copy it. Delete
it, but only on evidence that nothing reaches it. Tests cannot prove code is
dead, because a test may be the only thing calling it.

Measure with the tool's issue count plus lines of code for the scope. Use the
shared loop in `SKILL.md`.

## 1. Find candidates with a reachability tool

Configure entry points before you trust any report: every `main`, route,
CLI command, job, plugin, script and public export. Most false positives are
missing entry points, not tool bugs.

- **JavaScript and TypeScript:** `knip`. It replaces depcheck and ts-prune,
  which are both archived. Run it without `--fix` and review the report.
  Then `knip --fix` removes unused exports and dependencies, and
  `--allow-remove-files` must be added before it deletes files. Narrow a run
  with `--fix-type exports,types`. Reach for its `ignore*` options only after
  entry and project files are configured.
- **Go:** `deadcode` (`go install golang.org/x/tools/cmd/deadcode@latest`,
  then `deadcode ./...`). It cannot see functions called only from assembly
  or through `go:linkname`. `-whylive=<function>` prints the call chain
  keeping a function alive. With `-test`, functions that only tests reach
  stay live, so run it both ways.
- **Python:** `vulture`. Start with `--min-confidence 100`, which reports
  only unused arguments and unreachable code. Functions, classes and
  attributes score 60%, which is a rough guess, so check each by hand. Pass
  every file that might use the code; usage in files you leave out is
  invisible. Record framework hooks and `getattr` targets in a whitelist
  file (`vulture src --make-whitelist > whitelist.py`), outside the repo
  unless the project already keeps one.
- **Rust:** the compiler's `dead_code` and `unused_*` warnings.
- **Other languages:** turn on the compiler's or linter's unused-symbol
  warnings for private code, and use the build graph to find libraries and
  targets that no binary or test links.

Remove dead code in whole clusters: a set of functions that only call each
other is dead together. Rerun the tool after each pass, because deleting
code exposes more.

## 2. Prove it is dead

Before deleting each candidate:

1. Search the whole repo as text for its name, including strings, config,
   templates, SQL, other languages, dependency injection registrations and
   reflection. Static tools miss these, and Meta's large-scale deleter uses
   the same text search as a fallback.
2. If it is reachable only through a path the code cannot settle, such as a
   public endpoint, a flag value or a dynamic lookup, look for runtime
   evidence: request logs, metrics, flag evaluation counts. If there is none,
   put it on the pending list with a proposal to add a counter and wait for
   real traffic. Absence from logs is evidence, not proof.
3. If it is exported from a published package or called by other repos,
   deleting it is a breaking change. Put it on the pending list.

Delete commented-out code without this check; version control keeps it.

## 3. Stale feature flags

A flag is a removal candidate when it has been fully rolled out or rolled
back and has not changed for a period the team sets. Uber's Piranha used
eight weeks as an example. Some flags are kept on purpose as kill switches,
so confirm with the flag's owner before removing one.

To remove a flag: replace each check with the branch that won, delete the
losing branch, the flag's definition and registration, and tests that only
cover the losing branch. Use a syntax-aware tool (Piranha, a codemod, or
your IDE's refactoring) rather than regex. Send the change to the flag's
owner for review.

## 4. Config, options and fields nobody sets

Most options in configurable systems go unused. A 2015 study of one
commercial storage system and two open-source systems found that the
majority of users set only 6.1% to 16.7% of the parameters, and up to 54.1%
were rarely set by anyone.

List every config key, environment variable, option, parameter and field
in scope. For each, search as in section 2 for anything that sets it to a
non-default value (deployed config, environment, tests, documented users)
and anything that reads it. For an option nobody changes, inline its default as
a constant and delete the plumbing. For an enum option with many values,
keep the values in use. Keys that outside users may set are a breaking
change; put them on the pending list.

## Guard

Propose the reachability tool in CI, failing on new findings: `knip` for
JavaScript and TypeScript, `deadcode` for Go, `vulture` with its whitelist
for Python, unused warnings as errors where the compiler has them (for
TypeScript, `noUnusedLocals` and `noUnusedParameters`). Baseline existing
findings per the loop in `SKILL.md`.
