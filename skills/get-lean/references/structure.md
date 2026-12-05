
# Structure (long-running mode)

Use this mode when bloat is architectural: one concept implemented several
ways across modules, cycles between core modules, clones that span layers,
or cuts that need design decisions. It runs for many rounds, each one a pass
of the shared loop in `SKILL.md`.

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
6. **Delete before you add.** When you introduce a canonical version, migrate
   its callers and delete the old one in the same round. Old and new never
   coexist for long.
7. **Enforce the architecture.** Turn each agreed standard into a check a
   machine runs, so the next change cannot bring the mess back.

Apply the deletion test from `references/slop.md` to every layer, and don't
move directories for no gain or merge concepts that mean different things
just to look uniform.

## Set up

Keep a progress file (rounds done, what changed, the numbers, what's next)
and a task pool of entropy found but not yet fixed, ranked by value: in the
project's existing places if it has them, otherwise in scratch space outside
the repo. Each standard you set goes on the pending list as a proposed ADR
unless the user asked for ADRs.

Track a few numbers across rounds: dependency cycles between modules, the
count of concepts with more than one implementation, cross-module
duplication from `jscpd`, and boundary violations from the checks below.

## First pass: map it

Understand the real business, the architecture, past decisions, how modules
relate, the stack, the tests and the production constraints. Then build: an
architecture map, a dependency graph, a map of who owns which state, a list
of duplicate implementations, a list of competing technical solutions, and a
list of deviations from the standards.

Check each area in turn: UI components and the design system; business
logic and the domain model; APIs and data contracts; state management and
data flow; data access and caching; configuration and environment
variables; error handling and retries; logging and observability;
permissions and authentication; naming, directory layout and module
boundaries; utilities and shared infrastructure; tests, build and developer
tooling.

## Each round

1. Pick the highest-value item from the task pool.
2. Trace the real callers and dependencies of what you will change.
3. Sketch a few options and pick the one with the lowest total complexity.
4. Pin down current behaviour, then migrate every caller in one batch, and
   delete the implementation you replaced. For many call sites, use a
   codemod with its own tests, including a case that must stay unchanged,
   and keep it apart from hand edits.
5. Get an independent review. In T3 Code, use a delegate on a different
   provider's model (or the `council` skill for big rounds); elsewhere a
   fresh-context subagent.
6. Run the full verification and add or propose the guard for this round.
7. Update the progress file and task pool, commit only if the user asked
   for commits, and start the next round.

A new abstraction, directory or interface without its callers migrated and
the old code deleted is not a finished round.

## Guards for architecture

Propose these; add one only where the repo already runs the tool.

- **JavaScript and TypeScript:** dependency-cruiser `forbidden` rules for
  cycles (`to: { circular: true }`), layer boundaries and orphan modules.
  Set `severity: "error"`; the default is `warn`, which CI does not fail
  on. Or eslint-plugin-boundaries for element types and allowed imports.
- **Python:** import-linter contracts (`forbidden`, `layers`,
  `independence`) checked with `lint-imports`.
- **Elsewhere:** the build system's visibility rules or a CI script over the
  import graph.

## Keep going

Don't ask whether to continue after each round. Keep going until the
high-value work has converged, the time or token budget runs out, or
nothing more can be improved safely. Then report what changed, the checks
now enforced, and every item on the pending list.

## Done when

- Each core business concept has one clear authoritative implementation.
- Each core module has a clear job and a public interface.
- No meaning has several implementations without a recorded reason.
- Core modules have no unapproved dependency cycles.
- Business logic is reasonably separate from UI, storage, frameworks and
  external services.
- A new feature fits inside clear module boundaries.
- The key architectural standards have automated regression checks.
- All existing behaviour, data compatibility and external contracts still
  hold.
