# Commands

> Adapted from Impeccable (pbakaus/impeccable, Apache 2.0, commit b49177d). Modified for ui-craft.

Each command works on an existing surface. Load the command's file and follow it; the rules in `../base-rules.md` bind every one of them, and where a playbook cites a rule ID, the rule wins. Invoke as `/ui-craft <command> [target]`.

| Command | Category | Description | File |
|---|---|---|---|
| `critique` | Evaluate | Design review: two isolated assessments, Nielsen scoring, personas, priority issues | [critique.md](critique.md) (rubric: [critique-rubric.md](critique-rubric.md)) |
| `audit` | Evaluate | Technical quality report: accessibility, performance, theming, responsive, integrity | [audit.md](audit.md) |
| `polish` | Refine | Final quality pass before shipping, without redesigning | [polish.md](polish.md) |
| `bolder` | Refine | Raise one flat section to the conviction the rest of the page already has | [bolder.md](bolder.md) |
| `quieter` | Refine | Tone down loud or overstimulating design without going generic | [quieter.md](quieter.md) |
| `distill` | Refine | Strip to the essence: remove what doesn't earn its place | [distill.md](distill.md) |
| `harden` | Refine | Make it production-ready: errors, edge cases, i18n, long and empty data | [harden.md](harden.md) |
| `onboard` | Refine | Design first-run flows, empty states and activation | [onboard.md](onboard.md) |
| `animate` | Enhance | Add purposeful motion: feedback, continuity, at most one authored moment | [animate.md](animate.md) |
| `colorize` | Enhance | Add strategic colour to a monochrome or grey interface | [colorize.md](colorize.md) |
| `typeset` | Enhance | Improve typographic hierarchy, scale, measure and font delivery | [typeset.md](typeset.md) |
| `layout` | Enhance | Fix spacing, rhythm, grouping and structural hierarchy | [layout.md](layout.md) |
| `delight` | Enhance | Add personality at the moments that earn it | [delight.md](delight.md) |
| `clarify` | Fix | Rewrite unclear labels, errors, empty states and helper text | [clarify.md](clarify.md) |
| `adapt` | Fix | Rethink the design for another screen size, input method or medium | [adapt.md](adapt.md) |
| `optimize` | Fix | Find and fix the actual UI performance bottleneck, then measure | [optimize.md](optimize.md) |

**Explicit or clearly implied request:** load that command's file and follow it. If two commands fit, ask once which one.

**Workflow or command-selection question** ("what's the difference between polish and distill?"): answer it without running anything. Read the relevant command files for prerequisites and scope. If the user also asks for execution, follow that request.

## No argument

`/ui-craft` with no command means "what should I do?" Answer with a short menu fitted to the project, never a static list, and **never auto-run a command**: the recommendation is a suggestion the user confirms.

Look at the project's state first, once, cheaply:

- **Context files.** Read PRODUCT.md and DESIGN.md at the project root if they exist, and `.design/record.md`. If none exist, say so in one line: the commands still work from the code, but critique and colorize will be guessing at audience and brand.
- **Past reviews.** The newest file in `.design/critique/` and `.design/audit/`. No critique ever, on a project with a real surface: `critique <surface>` is a strong default. A critique with a low score or open P0/P1 issues (`status: open`): `polish`, which reads that file as its backlog and closes it.
- **What changed.** `git status` and the recent diff. Changes concentrated on one surface: scope `audit` or `polish` to those files, and name them.
- **The lint.** If there are changed markup or style files, run `node <skill-dir>/scripts/lint.mjs <changed files> --mode mkt|app` once, without `--render` (it's a signal, not the verification pass). Fold the findings into the picks: many accessibility or contrast findings point to `audit` or `polish`; a specific family points to its command (eyebrows, tracked-caps labels or accented headings to `typeset`; grey or stock palettes to `colorize`; glow, wash or motion on every section to `quieter`; copy tells to `clarify`; overflow at 320 to `adapt`). If the lint errors or the tree is large and slow, skip it and suggest `audit` instead; never block the menu on it.
- **Otherwise**, group by intent (judge what's there, refine it, add to it, fix a specific problem) and fit it to the surface and its mode.

Lead with the **3–5 most relevant commands**, each with a one-line reason drawn from what you found and the exact command to type (`/ui-craft polish src/app/settings`). Then show the table above as the fallback. Keep the lede short; the picks are the point.
