---
name: ui-craft
description: "Use only when the user asks for ui-craft by name, such as \"use ui-craft\", \"with ui-craft\" or /ui-craft. Do not use it for other frontend or UI work, however design-related, unless the user names it. When named, it builds, redesigns, critiques, audits or polishes web UI in Marketing mode (landing pages, sites, pricing, portfolios) or App mode (app screens, dashboards, settings, tools, docs)."
argument-hint: "[<prompt> | <command> <target>] where command is critique, audit, polish, harden, bolder, quieter, distill, typeset, colorize, animate, onboard, layout, clarify, adapt, optimize, delight"
---

# ui-craft

Builds UI that a good team would ship: a hard floor against the defaults models fall into, a direction committed to rather than averaged, real material instead of decoration, and every result checked in a real browser before it's called done.

`<skill-dir>` is the folder holding this file. Scripts need Node 18+; screenshots also need Chrome or Chromium (set `CHROME_PATH` if it isn't found).

The files name Claude Code's tools. On another agent, use its equivalent: for `AskUserQuestion`, its question tool (Antigravity's `ask_question`) or one plain chat message, then wait; for a subagent with `run_in_background: false`, its own subagent tool run in the foreground, or do the review yourself in a fresh pass and say it was single-context. Skip the Claude Code hook in `flow.md`.

## The floor

These bind every output, even when nothing else is loaded. Full rules, tiers and fixes: [`references/base-rules.md`](references/base-rules.md).

1. Every colour and font goes through a token on `:root` or the Tailwind theme. No literals past the token block, no arbitrary Tailwind colours. (COL-1)
2. Never invent a metric, testimonial, quote, logo wall, rating or case-study count. Never show success from a form that sent nothing. (HON-1, HON-2)
3. No purple-to-blue or purple-to-pink gradient, and no gradient text by default. (COL-2, COL-12)
4. No eyebrow or kicker above a heading. No small labels in tracked capitals or small caps. (CPY-4, TYP-5)
5. Never one italic word inside an otherwise roman heading, and by default no single word set apart by colour, weight or highlight. (TYP-3, TYP-4)
6. No card inside a card. No coloured stripe down one side of a box. (LAY-7, COL-11)
7. No emoji as icons; one icon library. No hand-drawn browser or OS window chrome. (AST-1, AST-7)
8. Never `transition: all` (`transition-all`). Never animate width, height, top or left. Every animation has a `prefers-reduced-motion` fallback, and content is visible with scripts off. (MOT-1, MOT-2, MOT-3)
9. Every interactive element has an instant `:focus-visible` ring at 3:1 contrast. Body text 4.5:1. (INT-1, ACC-1)
10. `overflow-x: clip` on `html` and `body`; never `100vw` (`w-screen`) or `vh` heights (`h-screen`): use `dvh`/`svh`. (LAY-1, LAY-3)
11. No buzzwords (seamless, robust, empower, elevate, unlock…), placeholder names (Jane Doe, Acme), em dashes in visible copy, middle-dot meta strings or arrows glued to link text. (CPY-1, CPY-2, CPY-3)
12. Design decisions go in `.design/`, never in shipped source: no design-note comments, hidden DOM or `data-*` notes.
13. Run `node <skill-dir>/scripts/lint.mjs <files> --render` (or `--url` for a dev server) before handing back. Fix every `FAIL`; fix or waive every `REFLEX`.

## Pick the mode

The mode comes from the surface being built, not the product.

| Mode | Surfaces | Load |
|---|---|---|
| **Marketing** | Landing pages, product and company sites, pricing, launches, campaigns (Persuade); portfolios, galleries, showcases (Experience) | [`references/marketing.md`](references/marketing.md) |
| **App** | App UI, dashboards, admin, settings, editors, tools (Operate); docs, guides, help, changelogs, articles (Read) | [`references/app.md`](references/app.md) |

A dev tool's landing page is Marketing. A fashion brand's docs are App (Read). If one request spans both (an app plus its landing page), do each surface in its own mode. If the mode is genuinely unclear, ask once.

## Routing

- **A build or design request:** load the mode's file and follow its flow. Both start by reading the project before asking anything.
- **A named command** (`/ui-craft polish src/app/page.tsx`): load [`references/commands/index.md`](references/commands/index.md), then that command's file. Ask once if two commands fit.
- **No argument:** read `references/commands/index.md` § No argument and offer the commands that fit the project's state. Never auto-run one.
- **A small change to existing UI** (a colour, a spacing fix, a new button): do it in the project's own system, then lint the changed files. No question round, no direction step, no record.

**Refinement preserves; redesign replaces.** Refinement keeps the existing identity, behaviour and copy, and everything outside the request. Ask before replacing factual copy or adding claims. Redesign keeps product truth, content and function but replaces the look; never split the difference.

**The brief wins.** Honour pinned aesthetics, eras, fonts and palettes even when a Reflex rule would warn. Only the Floor still binds, and only the user's own words lift a Taste Floor rule (`base-rules.md` § 1).

## Stack

- **Existing project:** build in its stack, components and conventions. Reuse its tokens, its component library and its patterns. Name the files you'll touch first; never delete a route or component tree without a file-level plan the user approved.
- **Empty folder:** Vite + React + TypeScript + Tailwind v4, unless the user asks for something else. A single static HTML file when the user asks for a quick page or a prototype.
- **Tailwind:** tokens live in `@theme` (v4) or `theme.extend` (v3) and are used through utilities. Arbitrary values (`bg-[#…]`, `p-[13px]`) break COL-1 and LAY-6. The linter reads Tailwind classes in `.tsx/.jsx/.vue/.svelte/.astro`, including `cn`/`clsx`/`cva` calls.
- **Complex widgets** (combobox, menu, listbox, dialog, tabs, drag and drop): the project's component library first. If there is none, use UI SDK (`@ui-sdk/react` and `@ui-sdk/core`; read `node_modules/@ui-sdk/react/docs/llms.txt`). Native `<dialog>`, `<details>` and `popover` where they suffice.

## Project files

ui-craft keeps its working files in `.design/` at the project root (add it to `.gitignore` in a git repo):

| File | What |
|---|---|
| `.design/record.md` | The design record: mode, direction, Picks block, decisions and why. Shown to the user before building. |
| `.design/stamp.css` | Machine-readable fields the linter reads (genre, theme, posture, hero, nav, footer, job). |
| `.design/waivers.json` | Waivers (`base-rules.md` § 1). |
| `.design/log.json` | Build history, so consecutive Marketing builds don't converge. |
| `.design/shots/` | Render-tier screenshots. |
| `.design/critique/`, `.design/audit/` | Reports from the `critique` and `audit` commands, with a `status` field that `polish` reads and closes. |

Durable, shared decisions belong in `PRODUCT.md` (product truth) and `DESIGN.md` (a locked visual system) at the root, written only when the user agrees (`references/design-md.md`).

## Verify, then report

Follow `base-rules.md` § 13: one static and render pass, one fix batch, at most one confirming render, then one fresh-context review in a subagent that didn't build the page (`run_in_background: false`), told to read `<skill-dir>/references/review-finish.md` (Marketing) or given the App questions in `app.md` § Sweep. Act on its first word: `recapture`, `rebuild`, `fix` or `ship`.

The final reply opens with the result and how to open it (dev server URL, command, or file path), then one line of counts (`Floor 0 FAIL · Reflex 1 waived (MOT-9) · review: ship`), then what the user must supply: every slot, every stand-in photo, every assumed fact, every unwired form endpoint. A pass you didn't run is never reported as one. If the render tier couldn't run, say so.

## Tools

All in `<skill-dir>/scripts/`:

| Script | Use |
|---|---|
| `lint.mjs` | The checker. `--mode mkt\|app`, `--scope component`, `--stage hero`, `--render`, `--url <dev server>`, `--json`. |
| `theme.mjs` | Marketing themes: `deal`, `draw`, `scaffold`, `photos`, `log`, `check`. Pass `--log .design/log.json`. |
| `capture.mjs` | Screenshots of the real product for use on a page. |
| `copy-lint.mjs` | Copy checks; `lint.mjs` runs it in Marketing mode. |

## Sources

Merged from Hallmark (MIT), Impeccable (Apache 2.0), taste-skill (MIT), anti-slop (MIT) and Gemini Frontend Design from demolab (Apache 2.0); commits in `UPSTREAM.md`, licences in `licenses/`.
