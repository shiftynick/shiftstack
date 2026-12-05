
# Tests

The goal is a suite that catches the same bugs with fewer tests, less time
and fewer false alarms. Test bloat is not just size: a test that passes
whatever the code does gives false confidence, and a test that breaks on
every refactor makes the next cleanup expensive.

Measure test count, test lines, suite wall time and the number of flaky or
skipped tests. For the area you will cut, also record the mutation score;
it is the number that must not fall. Use the shared loop in `SKILL.md`.

## Find candidates, worst first

1. **Tests that check nothing.** No assertion at all; only existence or
   not-null checks; only a boolean with no value compared; only a check that
   a mock was called; only a snapshot match. These confirm the code ran, not
   that it was right. In a 2026 study of 86,156 test-file patches from five
   coding agents, 80.2% had only weak oracles or none.
2. **Change-detector tests.** Tests that pin the current implementation
   (call order, private helpers, exact mock interactions) rather than
   behaviour a caller sees. They fail on refactors without catching bugs.
3. **Over-mocking.** Mocks standing in for collaborators that could run for
   real or as a simple fake. Each mock removes confidence in that
   integration.
4. **Duplicates.** Many tests driving the same path with different literals
   (fold them into one parameterized test), or the same behaviour tested at
   several layers.
5. **Skipped, disabled and flaky tests** nobody has touched in months, and
   tests whose only subject is code you deleted.

Rewrite before you delete when a weak test is the only one touching some
behaviour: give it a real assertion on the value or error a caller sees.

## Delete a test only on evidence

A test goes only when evidence shows it catches nothing another test does
not. Coverage is not that evidence: two tests can cover the same lines and
check different things. When researchers reduced suites by standard
criteria and replayed 1,478 real failed CI builds, the reduced suites missed
faults in up to 52.2% of those builds, and the usual reduction metrics did
not predict the loss.

For each batch of candidates, one module at a time:

1. Run mutation testing on the module's source with the full suite, and
   save the list of killed mutants.
2. Remove the candidates and run it again on the same source.
3. If any mutant that was killed now survives, a candidate was catching
   something. Find which one, and keep it or move its assertion into a test
   that stays.
4. Check the history of each candidate (`git log --follow` on the test
   file). A test added with a bug fix guards a real past failure. Keep it
   unless reverting that fix in a scratch branch makes another test fail.
5. Delete the batch, run the full suite, and record for the report which
   tests went and the mutation score before and after.

Treat surviving mutants on lines no test reaches as a coverage gap, not as
evidence about the tests you are judging.

## Mutation testing commands

Scope mutation to the code you are changing; a whole-codebase run is slow
and buries you in survivors. Google runs it on changed lines in code review,
with at most one mutant per line.

- **JavaScript and TypeScript, Stryker:** `npx stryker run --incremental`
  reuses earlier results from `reports/stryker-incremental.json`. It only
  notices changes to mutated files and test files, so add `--force` after
  dependency or environment changes. Narrow with `--mutate src/file.ts`.
- **Rust, cargo-mutants:** `git diff main > changes.diff`, then
  `cargo mutants --in-diff changes.diff`. A diff that only touches tests
  runs no mutants. It is a fast check, not a substitute for a full run.
- **Python, mutmut:** `mutmut run "package.module*"`, then `mutmut browse` to
  review survivors. Set `mutate_only_covered_lines = true` to skip lines no
  test runs. Results are cached in `mutants/`; delete it when done.
- **Java, PIT:** run it with target classes limited to the module.

## Guard

Propose these; add one only where the repo already runs the tool.

- New tests must fail without the change they test. Revert the code change
  in a scratch branch, run the new tests, and expect red. Never accept an
  edit that changes an expected value to match wrong output.
- Lint for assertion-free tests with `jest/expect-expect` or
  `vitest/expect-expect`, set to error. Add the project's assertion helpers
  to its `assertFunctionNames` option, or tests that assert through a helper
  get flagged.
- Run diff-scoped mutation testing in CI on changed source files, and fail
  when the score on changed code drops below the recorded level.
- Budget suite wall time in CI, and fail or flag when it grows past the
  budget.
