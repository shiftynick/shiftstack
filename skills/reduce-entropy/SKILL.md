---
name: reduce-entropy
description: >-
  Long-running, autonomous refactoring that reduces a codebase's architectural
  entropy: one source of truth per concept, one implementation per job, deep
  modules, clear boundaries, and rules enforced by types, lints and tests.
  Works in rounds in an isolated worktree, migrating every caller and
  deleting what it replaces. Triggers: "reduce entropy", "clean up the
  architecture", "converge the codebase", "make this codebase agent-ready".
---

# Reduce Entropy

Assume today is the product's first day, but you already know all its real
requirements, constraints and shape. Work out what the codebase should look
like, then converge on that through safe, incremental, verifiable refactors.
The goal is a system that is easy to understand and maintain, and that many
agents can change in parallel without colliding.

## The properties to pursue

1. **Single source of truth.** Every business rule, data definition, config
   value, piece of state and design standard has one authoritative home.
2. **One canonical implementation.** One implementation per meaning and job.
   Remove parallel legacy versions, duplicated logic, temporary patches,
   pointless compatibility layers and competing technical solutions. Keep
   compatibility only where it has real callers or a contract requires it.
3. **Deep modules** (Ousterhout, *A Philosophy of Software Design*). Hide
   complexity behind interfaces that are as small and stable as possible.
   Remove shallow modules, pass-through layers and leaky abstractions.
4. **High cohesion, low coupling.** Each module has one clear job, an owner
   and a dependency direction, and talks to others through stable contracts.
   Remove cycles, hidden coupling, cross-layer reach-ins and shared mutable
   state.
5. **Locality of change.** Changing one business concept means changing one
   place, not a scatter of unrelated files.
6. **Delete before you add.** First ask what can be removed. When you
   introduce a canonical version, migrate its callers and delete the old
   one once that's safe. Old and new never coexist for long.
7. **Enforce the architecture.** Turn each agreed standard into a check a
   machine runs: types, lint rules, AST checks, contract tests, CI. Stop the
   next change from bringing the mess back.

Apply the **deletion test** to every layer of abstraction: if you delete it,
does the complexity disappear, or does it spread to the callers? Keep only
layers that truly hide complexity.

Don't over-abstract, move directories for no gain, trade readability for
fewer lines, or merge concepts that mean different things just to look
uniform.

## Set up

- Work in an isolated git worktree on its own branch (in T3 Code, a worktree
  thread or `isolation: "worktree"`; elsewhere `git worktree add`). Commit
  each batch of real improvement on its own.
- Keep three records, in the project's existing places if it has them:
  a progress file (rounds done, what changed, what's next), architecture
  decision records for each standard you set, and a task pool of entropy
  found but not yet fixed, ranked by value.

## First pass: map it

Understand the real business, the architecture, past decisions, how modules
relate, the stack, the tests and the production constraints. Then build:
an architecture map, a dependency graph, a map of who owns which state, a
list of duplicate implementations, a list of competing technical solutions,
and a list of deviations from the standards.

Check each area in turn:

- UI components and the design system
- Business logic and the domain model
- APIs and data contracts
- State management and data flow
- Data access and caching
- Configuration and environment variables
- Error handling and retries
- Logging and observability
- Permissions and authentication
- Naming, directory layout and module boundaries
- Utilities and shared infrastructure
- Tests, build and developer tooling

## Each round

1. Scan for entropy and deviations from the standards.
2. Trace the real callers and dependencies of what you'll change.
3. Propose a few refactoring options and pick the one with the lowest total
   complexity.
4. Pin down current behavior with tests before changing anything.
5. Migrate every caller in one batch.
6. Delete the implementation you replaced.
7. Get an independent review. In T3 Code, use a delegate on a different
   provider's model (or the `council` skill for big rounds); elsewhere a
   fresh-context subagent.
8. Run the full verification: build, types, lint, tests.
9. Add the check that stops this entropy coming back.
10. Update the progress file and task pool, commit, and start the next round.

Every round closes the loop. A new abstraction, directory or interface
without its callers migrated and the old code deleted is not a finished
round.

## Don't block on the user

Record anything that needs a product decision, a major architectural change
or a breaking migration as pending in the task pool, and carry on with other
independent work. Don't ask whether to continue after each round. Keep going
until the high-value work has converged, the time or token budget runs out,
or nothing more can be improved safely. Then report what changed, the checks
now enforced, and every item waiting on the user.

## Done when

- Each core business concept has one clear authoritative implementation.
- Each core module has a clear job and a public interface.
- No meaning has several implementations without a recorded reason.
- Core modules have no unapproved dependency cycles.
- Business logic is reasonably separate from UI, storage, frameworks and
  external services.
- A new feature fits inside clear module boundaries.
- The key architectural standards have automated regression checks.
- All existing behavior, data compatibility and external contracts still
  hold.
