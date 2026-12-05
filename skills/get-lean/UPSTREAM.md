# Upstream

get-lean merges two skills from this repository and adds four targets.

- `references/comments.md` comes from `skills/delete-comments`. Its method
  (sort every comment, act per bucket, ratchet) is kept. It now keeps
  interface contracts and why-comments, adds a bucket for dead TODOs, and
  drops the step that created a per-project skill, since the guard and
  baseline file carry the repo's specifics.
- `references/structure.md` comes from `skills/reduce-entropy`. Its
  properties, mapping pass, rounds and done-when list are kept; steps now
  shared with every target (rules, measure, prove, guard) moved to
  `SKILL.md`, and architecture guard tools were added.
- `SKILL.md`, `references/tests.md`, `references/dead-code.md`,
  `references/dependencies.md` and `references/slop.md` are new.

No wording or code was copied from outside sources. Everything below is
paraphrased facts and rules.

## Sources

- Google Developers Blog, "Agent Distraction" (2026-11-06):
  https://developers.googleblog.com/agent-distraction/
- Goel, Steenhoek, Hu, "How Much Do Coding Agents Over-Edit, and Why?"
  (arXiv 2611.34875, 2026): https://arxiv.org/abs/2611.34875
- Banik, Chowdhury, Shamim, "All Smoke, No Alarm: Oracle Signals in
  Agent-Authored Test Code" (arXiv 2606.18168, 2026):
  https://arxiv.org/html/2606.18168v1
- Shi, Gyori, Mahmood, Zhao, Marinov, "Evaluating Test-Suite Reduction in
  Real Software Evolution" (ISSTA 2018):
  https://experts.illinois.edu/en/publications/evaluating-test-suite-reduction-in-real-software-evolution/
- Petrović, Ivanković, Fraser, Just, "Practical Mutation Testing at Scale"
  (IEEE TSE 2021): https://arxiv.org/abs/2102.11378
- Seemann, "Empirical characterization testing" (2025):
  https://blog.ploeh.dk/2025/11/03/empirical-characterization-testing/
- Stryker incremental mode: https://stryker-mutator.io/docs/stryker-js/incremental/
- cargo-mutants `--in-diff`: https://mutants.rs/in-diff.html
- mutmut docs: https://mutmut.readthedocs.io/en/latest/
- Meta Engineering, "Automating dead code cleanup" (2023):
  https://engineering.fb.com/2023/10/24/developer-tools/automating-dead-code-cleanup/
- Go blog, "Finding unreachable functions with deadcode" (2023):
  https://go.dev/blog/deadcode
- Knip docs: https://knip.dev/features/auto-fix and
  https://knip.dev/explanations/comparison-and-migration
- vulture README: https://github.com/jendrikseipp/vulture
- Uber, "Piranha" (2020): https://www.uber.com/blog/piranha/
- Xu et al., "Hey, you have given me too many knobs!" (FSE 2015), via
  https://neverworkintheory.org/2016/06/09/too-many-knobs.html
- deptry README: https://github.com/fpgmaas/deptry
- cargo-machete README: https://github.com/bnjbvr/cargo-machete
- e18e module-replacements: https://github.com/es-tooling/module-replacements
- Go blog, "How Go Mitigates Supply Chain Attacks" (2022):
  https://go.dev/blog/supply-chain
- OpenSSF Concise Guide for Evaluating Open Source Software:
  https://best.openssf.org/Concise-Guide-for-Evaluating-Open-Source-Software
- ESLint bulk suppressions: https://eslint.org/docs/latest/use/suppressions
- Notion, ratcheting with custom ESLint rules:
  https://www.notion.com/blog/how-we-evolved-our-code-notions-ratcheting-system-using-custom-eslint-rules
- Ruff rules BLE001, RET505 and the linter docs: https://docs.astral.sh/ruff/
- typescript-eslint `no-unnecessary-condition`:
  https://typescript-eslint.io/rules/no-unnecessary-condition/
- Columbia DAPLab, "9 critical failure patterns of coding agents" (2026):
  https://daplab.cs.columbia.edu/general/2026/01/08/9-critical-failure-patterns-of-coding-agents.html
- Doernenburg, "Assessing internal quality while coding with an agent"
  (2026): https://www.martinfowler.com/articles/exploring-gen-ai/ccmenu-quality.html
- Alexis King, "Parse, don't validate" (2019):
  https://lexi-lambda.github.io/blog/2019/11/05/parse-don-t-validate/
- Sandi Metz, "The Wrong Abstraction" (2016):
  https://sandimetz.com/blog/2016/1/20/the-wrong-abstraction
- Juergens et al., "Do Code Clones Matter?" (ICSE 2009):
  https://arxiv.org/abs/1701.05472
- jscpd docs: https://github.com/kucherenko/jscpd
- Kang, Milliken, Yoo, inaccurate LLM-generated comments (arXiv 2406.14836):
  https://arxiv.org/abs/2406.14836
- Comments and automated bug fixing (arXiv 2601.23059):
  https://arxiv.org/abs/2601.23059
- Google Python Style Guide, comments and docstrings:
  https://google.github.io/styleguide/pyguide.html
- dependency-cruiser rules reference:
  https://github.com/sverweij/dependency-cruiser/blob/main/doc/rules-reference.md
- import-linter docs: https://import-linter.readthedocs.io/en/stable/
- Kadam, "Beyond Passing Tests" (arXiv 2610.38977, 2026):
  https://arxiv.org/abs/2610.38977
