---
name: ui-craft
description: >-
  Use only when the user names ui-craft for web UI work ("use ui-craft",
  "with ui-craft", /ui-craft). Never for other frontend or design work
  unless it is named.
---

# ui-craft

Build, polish and audit web UI to a high visual, accessibility and engineering
bar, verified in a real headless browser—without fighting the user's brief or
polluting their repository.

`<skill-dir>` is the folder holding this file. The browser checker
`node <skill-dir>/scripts/check.mjs` needs only Node 22+ and Chrome/Chromium
(no `npm install`).

## 1. Precedence (never override the user)

1. **The user's brief, constraints and real content always win.**
2. **Preserve verbatim content:** never edit, trim or paraphrase attributed
   customer quotes, testimonials, prices, plans, or factual claims unless
   explicitly asked.
3. **Honour prototype scope:** if a brief explicitly asks for an on-page
   confirmation or static mock ("for now just show a confirmation on the
   page"), build it as asked and note in one sentence what isn't wired to a
   backend yet. Never invent an unrequested workflow (like `mailto:`) to
   replace it, and never invent fake metrics, logos, ratings or quotes.
4. **Never pollute the target repository:** never create `.design/`,
   screenshot folders, notes, or config files inside the user's project
   directory. Put all screenshots and scratch output under `/tmp`.

## 2. Pick the mode from the request

### A. Audit / review (read-only)
- **Edit zero files** (and add zero files inside the target directory).
- Run `node <skill-dir>/scripts/check.mjs <file-or-url> --widths <relevant widths>`
  (include tablet widths like `820,1024,1180` if iPad/tablet users are named;
  otherwise `390,768,1280`). Inspect the `/tmp` screenshots and all measured
  metrics (overflow, computed contrast ratios, Tab focus visibility,
  unfocusable controls, unnamed inputs/buttons, touch targets, row heights,
  JS errors).
- Also inspect interactive JS and semantics the script can't know from static
  load alone: modal keyboard trapping, `Escape` close and focus restore to the
  trigger, form errors linked via `aria-describedby` + `aria-invalid`,
  colour-only status indicators, live regions, sorting/filtering bugs, and
  heading structure.
- **Prioritize strictly by impact on the stated users:** blockers for named
  users (screen reader, keyboard, phone/iPad overflow, invisible focus,
  contrast failures) come first. Leave out things that are fine (e.g. an
  intentional table scroll wrapper) and skip internal code-style nits
  (like CSS variable naming) or "static prototype has no backend" unless they
  affect the user's stated goal.

### B. Polish or scoped page in an existing site
- **Match the existing system:** reuse the site's CSS variables, typography,
  layout containers, and components (cards, notices, buttons, nav with
  `aria-current="page"`).
- **Keep CSS scoped:** never add global rules (`html, body { overflow-x: clip }`,
  global `.btn` or heading overrides) to shared stylesheets that could alter
  untouched sibling pages. Fix overflow at its real cause (fluid grids,
  wrapping flex rows, `min-width: 0`, scoped table scroll wrappers).
- Fix layout hierarchy, spacing rhythm, contrast (≥ 4.5:1 body, ≥ 3:1 large
  text and UI/focus indicators), keyboard reachability, visible `:focus-visible`
  rings, semantic controls (`<button>`, `<a>`, `<details>/<summary>`, native
  radios/checkboxes, visible `<label>`s, form errors linked via
  `aria-describedby`/`aria-invalid`, never blocking paste in inputs), and
  generic marketing-slop copy (while keeping verbatim quotes and factual claims
  untouched).
- Run `check.mjs` across phone, tablet and desktop widths, **open and visually
  inspect the `/tmp` screenshots**, and fix every issue before finishing.

### C. Greenfield build or full redesign
- Read [references/craft.md](references/craft.md) before writing code. If the
  user points to an existing `taste/<slug>/` canvas (from `extract-taste`),
  follow its `:root` values, rules and pieces.
- Commit to one authentic, domain-appropriate aesthetic direction (intentional
  typography, restrained palette via CSS tokens, clear visual hierarchy,
  disciplined spacing, zero AI-slop clichés).
- Run `check.mjs` across mobile (`390`) and desktop (`1280`), **open and
  visually critique the `/tmp` screenshots**, and do a polish pass on
  anything that looks flat, cramped, misaligned or generic.

## 3. Browser verification command

```sh
node <skill-dir>/scripts/check.mjs <path/to/index.html | http://url> \
  --widths 390,768,1280
```

It prints exact overflow culprits, WCAG AA contrast failures (down to `4.49:1`),
Tab-order focus visibility, unfocusable clickable elements, unnamed controls,
small touch targets, JS/network errors, and `/tmp/.../*.png` screenshot paths
you can inspect directly. If a page has interactive states (toggles, modals,
form validation, error summaries), exercise them in the browser or a short
`/tmp` CDP check too—and delete any temp scripts you create.

## 4. Handoff

Match the user's reply style—concise, concrete, plain language. **Never
include internal rule codes, lint jargon, waiver counts, or workflow notes.**
- **Edits/builds:** summarize what changed (or what you built), any
  intentional deviations from the brief, anything deliberately left alone
  (quotes, links, unwired forms), and anything not verified.
- **Audits:** prioritized list (most serious first), each with exact
  `file` + selector/element, measured evidence, and the concrete fix.
