
# Dependencies

Every dependency is code you ship and trust, along with everything it pulls
in. The Go team calls a small dependency tree the strongest supply-chain
mitigation, and OpenSSF advises avoiding any dependency that existing
components can replace. Cut the ones you don't use, then the ones you
barely use.

Measure the number of direct dependencies, split into runtime and
development, and the number of packages in the lockfile. Use the shared loop
in `SKILL.md`.

## 1. Unused and misdeclared dependencies

- **JavaScript and TypeScript:** `knip --dependencies`. Review, then
  `knip --fix --fix-type dependencies`.
- **Python:** `deptry .` from the project root, inside the project's virtual
  environment. `DEP002` is declared but unused. Also fix `DEP001` (imported
  but not declared) and `DEP004` (imported at runtime but declared only for
  development): both break a clean install. Put ignores in `[tool.deptry]` in
  `pyproject.toml`.
- **Rust:** `cargo machete`. It is fast but imprecise, so treat findings as
  candidates. Rerun with `--with-metadata` to clear false positives from
  renamed crates; it may modify `Cargo.lock`. Record real exceptions in
  `[package.metadata.cargo-machete] ignored = [...]`.
- **Other ecosystems:** compare the manifest with the imports found by a
  text search, then check each unmatched entry by hand.

Before removing a package that no import uses, check the other ways it can
be used: a CLI called from scripts or CI, a plugin named in a config file
(linters, bundlers, test runners), a build script, a peer dependency of
another package, type packages, and dynamic imports.

## 2. Packages the platform or the tree already covers

- **Native replacements.** For JavaScript, check each package against the
  e18e module-replacements lists: `native` (the platform now has it),
  `micro-utilities` (tiny packages to inline or drop) and `preferred`
  (lighter alternatives; opinionated, so treat as suggestions). Confirm the
  native API works in every runtime and browser you support before
  swapping.
- **One function from a large package.** Replace it with a few lines of your
  own code, or a smaller package, when the piece is small, stable and easy
  to test. Keep the dependency for anything with real edge cases, such as
  time zones, parsing, cryptography or Unicode.
- **Two packages for one job** (two date libraries, two HTTP clients): pick
  one and migrate. If callers span several modules, this is structure work.
- **The reverse case.** Hand-rolled code that duplicates a package already
  in the tree (agents often write their own string distance, retry or
  deep-clone) should call the package instead.

## Guard

Propose these; add one only where the repo already runs the tool.

- Run the unused-dependency check in CI and fail on new findings.
- For JavaScript, `eslint-plugin-depend` or `@e18e/eslint-plugin` to
  flag packages with native or lighter replacements.
- Require a short reason for each new dependency in the pull request: what
  it does that existing code and packages cannot, and how many transitive
  packages it adds.
