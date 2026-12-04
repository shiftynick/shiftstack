# Base rules

The rules every build follows, in both modes. Mode-specific rules live in `marketing.md` and `app.md`; where a rule here gives two values, **Mkt** is Marketing (Persuade, Experience) and **App** is App (Operate, Read).

Rules marked ★ are repeated in `SKILL.md` so they bind even when this file is not loaded.

## 1. How the rules bind

**Tiers.**

- **Floor.** Never waived by the agent. Two kinds:
  - **Hard** (`H`): honesty, accessibility and correctness. Nothing lifts these, the user's request included.
  - **Taste** (`T`): bans on reliably machine-made patterns. Only the user's explicit words lift one ("I want small caps labels"), and the lift is recorded as a waiver with the user's words as the reason.
- **Reflex.** A default models fall into. Fix it, or waive it with a reason specific to this page.
- **Finish.** Craft detail. Answer each finding (fixed, or why it stays); never blocking.

**Who checks it.** `M` static check on source (CSS, markup, JSX/TSX, Tailwind class strings, `cn`/`clsx`/`cva` calls). `R` render check in a headless browser. `J` judged by the agent or the reviewer.

**Precedence**, highest first: Hard Floor → the user's explicit words → a locked `DESIGN.md` → Taste Floor → the chosen direction (theme or design record) → Reflex rules → Finish. A locked `DESIGN.md` overrides Reflex defaults such as palette and fonts; it never overrides the Floor, except Taste Floor rules it explicitly names.

**Waivers** go in `.design/waivers.json`, never in shipped source:

```json
[{ "rule": "TYP-4", "where": "h1.hero__title", "evidence": "the theme's signature, once, in the hero", "reason": "the coloured verb is the brand's spoken tagline on its packaging" }]
```

A reason is about this page and shares a word with it; a reason under 24 characters or copied from another waiver doesn't count. A Floor rule can only be waived by the user. A Reflex rule waived on three consecutive builds is a house style: offer to move it into `DESIGN.md`.

**Grades in the report:** `FAIL` (open Floor finding), `REFLEX` (open Reflex finding), `WAIVED`, `WARN` (suspected; confirm or dismiss), `ANSWERED` (Finish). Nothing ships with an open `FAIL` or `REFLEX`. Report them separately, so "0 FAIL" stays a true statement. Never report a pass you didn't run.

---

## 2. Honesty and content

| ID | Tier | Check | Mode | Rule | Fix |
|---|---|---|---|---|---|
| ★HON-1 | Floor H | M/J | both | No invented metric, testimonial, quote, customer logo, review, rating or case-study count. No certification, compliance or security claim (SOC 2, ISO 27001, HIPAA, "bank-grade encryption"), uptime or speed figure ("99.9% uptime", "3x faster"), award or press mention the user didn't give. | The user's real figure, an empty slot named in the handoff, or nothing. |
| ★HON-2 | Floor H | M/J | both | No form or control that reports success ("Sent", "You're on the list", "Saved") without a real request behind it. No `action="#"`, empty action, or submit a script swallows. | An empty `data-endpoint`, no success state until it's wired, and the handoff names the endpoint. Unwired forms say so: "This form is not connected yet." |
| HON-3 | Floor H | J | both | Sample data is allowed, claims are not. Product UI may show authored sample data at full fidelity (names, rows, values) when labelled sample in the handoff. Never a sample figure presented as a fact about the business. | Keep samples inside product UI; move any figure that reads as a claim into a slot. |
| HON-4 | Floor H | M | both | Assumed operational facts (opening hours, prices on a venue page) carry `data-assumed` and are listed in the handoff. Nothing derived from them, such as an "Open now" line, is shown. | Mark it, list it. |
| HON-5 | Floor H | M | both | Sample contact data never looks real: no house numbers, postcodes, coordinates, tax or company numbers, or phone numbers in a real format. Emails and domains on `.example`. | Street and district only; `hello@brand.example`. |
| HON-6 | Floor H | J | both | A stand-in photograph is never presented as the client's own product, people or place, and is listed in the handoff as a stand-in. | List it. Credit it in the footer (AST-6). |
| HON-7 | Reflex | J | both | The real product is shown before a built mock. If the product runs (a URL, a dev server, a project in the folder), capture it. A mock is right only when it can't run, or capturing would show private data. | Capture it in a telling state (`scripts/capture.mjs`). |

## 3. Colour and surface

| ID | Tier | Check | Mode | Rule | Fix |
|---|---|---|---|---|---|
| ★COL-1 | Floor T | M | both | Every colour and every `font-family` goes through a token declared on `:root` or a theme block. No literal outside the token block. In Tailwind: theme tokens only. No arbitrary colours (`bg-[#3a3a3a]`), no inline `style` colours. | Lift it into the tokens. |
| ★COL-2 | Floor T | M | both | No purple-to-blue, purple-to-pink, or cyan-on-dark gradient anywhere, `background-clip: text` included. | One anchor hue, solid ink. |
| COL-3 | Reflex | M | both | A violet or purple accent (OKLCH hue 270–330) needs a reason in the design record. It's the default models reach for. | Pick a hue from the subject. |
| COL-4 | Reflex | M | both | A framework's stock palette (Tailwind `indigo-500`, `violet-600`, `slate-900` and kin) used as the page's colours, unless pre-flight found it in the project already. | A colour mixed for the page in OKLCH. |
| COL-5 | Reflex | M | both | `#000` or `#fff` as a token, and zero-chroma greys, on a page with an anchor hue. App mode and modern-minimal themes may use white paper. | Tint toward the anchor hue, chroma ≥ 0.005. |
| COL-6 | Reflex | M/R | both | Pick a colour strategy and record it: **Restrained** (tinted neutrals and one accent), **Committed** (one colour carries 30–60% of the surface), **Full palette** (3–4 named roles) or **Drenched** (the surface is the colour). Under Restrained, the accent stays under about 5% of any viewport. App defaults to Restrained, but colour still does jobs: state, selection, data series, a tinted shell. | Retreat, or declare the strategy. |
| COL-7 | Reflex | M/J | both | Glow and wash: aurora or mesh blobs behind text, floating blurred orbs, a coloured radial spotlight, a coloured zero-offset glow shadow. | Solid or grained surface. Depth from lightness steps and shadows with offset and blur. |
| COL-8 | Reflex | J | Mkt | On a brief that leaves the look free, landing in a known generated cluster: cream paper + high-contrast serif + terracotta accent; near-black + one neon accent + glowing edges; editorial hairlines + italic serif + small tracked mono; flat saturated ink + black boxes + hard offset shadows. | Move one axis, accent first. |
| COL-9 | Reflex | J | both | Light or dark is picked from the use scene (who, where, what ambient light), never from the category ("it's a dev tool, so dark"). | State the scene in the design record. |
| COL-10 | Reflex | M | both | Glass and blur as decoration, or a hard offset shadow (`4px 4px 0`) outside a look that is actually neobrutalist, or the same large soft shadow on every card and panel so the whole page floats. | Remove it, or make it the look on purpose. Shadow marks the one or two surfaces that sit above the page. |
| COL-11 | Floor T | M | both | A coloured bar down one side of a box (one-sided border, inset shadow, pseudo-element), any colour or state. | Full border, a tint, or a leading icon or label. |
| COL-12 | Reflex | M | both | Gradient text in any hue (`background-clip: text`). Guard: a single-hue ramp, both stops tokens, contrast passing. | Solid ink; emphasis from weight or size. |
| COL-13 | Floor H | M/R | both | A shipped mode that breaks. When the page ships a theme toggle or a `prefers-color-scheme` block, a token left undefined in one mode, a component unstyled in it, or a contrast pair that passes in one mode and fails in the other. | Re-derive every token per mode (`dark-mode.md`) and check the pairs in each mode numerically; the render tier sees only the default. |

## 4. Type

| ID | Tier | Check | Mode | Rule | Fix |
|---|---|---|---|---|---|
| TYP-1 | Reflex | M | Mkt | An overused face as the display voice: Inter, Roboto, Open Sans, Poppins, Lato, a system face, Fraunces, Playfair Display, Cormorant, Lora, Crimson, Newsreader, Syne, Space Grotesk, Space Mono, Geist, IBM Plex, DM Sans, DM Serif, Outfit, Plus Jakarta Sans, Instrument Sans. A subject association is not a reason. | A face from the theme, or one with a point of view. |
| TYP-2 | Reflex | M | both | Font family count. **Mkt:** at most three (display, body, one outlier with one role). **App:** at most two; one well-tuned sans is often right, and system stacks are fine. | Cut a family. |
| ★TYP-3 | Floor T | M | both | One italic word inside an otherwise roman heading. | A line break, or the whole heading one way. |
| TYP-4 | Reflex | M/J | both | The accented word: one word in a heading set apart by colour, weight, highlight or underline. | The heading one weight, one style, one colour. |
| ★TYP-5 | Floor T | M | both | Tracked-caps labels: a label, caption, table head, nav link, tag or chip at 15px or under set uppercase, in small caps, or letter-spaced past 0.03em. A wordmark is exempt. In Tailwind: `uppercase` with `tracking-wide` or wider, or `text-xs uppercase`. | The body face, a step smaller, sentence case, untracked. |
| TYP-6 | Floor H | M | both | An uppercase display heading that can wrap with `line-height` under 1.0. | 1.02–1.08. |
| TYP-7 | Reflex | M | both | Monospace on labels, captions, meta rows, table heads or small type when the content isn't code, data or a measurement. | Body face. |
| TYP-8 | Reflex | M/R | both | Prose measure outside 45–75ch. A lede of two sentences or fewer may sit from 28ch. Data tables and dense app UI are exempt. | `max-width: 65ch`. |
| TYP-9 | Floor H | R | both | Running text under 16px (body), any text under 12px, multi-line prose leaded under 1.3. | Body 16px at 1.5–1.65; labels one step smaller. |
| TYP-10 | Reflex | M | both | Type scale. **Mkt:** fluid `clamp()` scale. **App:** fixed rem scale with a ratio of 1.125–1.2. A fluid heading in an app sidebar is a bug. | Use the mode's scale. |
| TYP-11 | Finish | R | both | Display headings no larger than about 6rem, tracking no tighter than −0.04em, more than three weights in running use, numerals in tables and figures not tabular (`font-variant-numeric: tabular-nums`). | Adjust. |
| TYP-12 | Finish | R | both | A paragraph ending on one word, or a heading of two or three lines ending on a stub, at 375 or 1280. | `text-wrap: balance` on h2–h4, `text-wrap: pretty` on paragraphs, or rewrite. |
| TYP-13 | Reflex | M | Mkt | An italic display system. Guard: declared on the display token, used on every heading at that level, true italic with `font-synthesis: none`. | Roman display. |

## 5. Layout and structure

| ID | Tier | Check | Mode | Rule | Fix |
|---|---|---|---|---|---|
| ★LAY-1 | Floor H | M/R | both | Horizontal scroll at any width 320–1920. `overflow-x` missing on `html` and `body`, or a `100vw` width (Tailwind `w-screen`). | `overflow-x: clip` on both (never `hidden`); `width: 100%`. |
| LAY-2 | Floor H | M | both | An image-bearing grid track on bare `1fr`; a display heading without `overflow-wrap: break-word; min-width: 0`. | `minmax(0, 1fr)`; `break-word`, never `anywhere`. |
| LAY-3 | Floor H | M | both | A full-height region sized in `vh` (Tailwind `h-screen`, `min-h-screen`). | `dvh` or `svh` (`h-dvh`, `min-h-svh`). |
| LAY-4 | Floor H | M/R | both | Two `position: sticky; top: 0` elements, or a sticky element sliding under the nav. | Offset the second by the nav height; separate z-index tokens. |
| LAY-5 | Floor H | R | both | Text painted under another element: an opaque box, image or other text covers a line of it (fixed chrome excepted). | Give it its own space. |
| LAY-6 | Floor T | M | both | Raw spacing lengths where a spacing scale exists. In Tailwind, scale utilities count as tokens; arbitrary values (`p-[13px]`, `mt-[37px]`) don't. Up to three optical nudges may be waived. | Use the scale. |
| ★LAY-7 | Floor T | M | both | A card inside a card. A section's tinted background doesn't count as a box. | One containment layer. |
| LAY-8 | Reflex | M/R | both | Card tells: three equal columns of icon-above-heading tiles as the page structure; an icon in a rounded tile above a heading. | Vary widths and heights, inline icons, hairline or no border. |
| LAY-9 | Reflex | R | both | The crowded heading: a heading nearer what precedes it than what it heads. | At least twice the space above a heading as below it. |
| LAY-10 | Reflex | R | both | The cramped box: text in a filled or bordered box closer than max(8px, 0.5em) to its sides or max(4px, 0.3em) to its top and bottom; running text within 8px of a phone's edge. | Pad it; a 16px side gutter on phones. |
| LAY-11 | Floor T | M/R | Mkt | The container has no cap: at 1920 the measure or the grid grows, or the gutters fall under 120px. | Cap at 1360–1520 and centre; hold the column count. |
| LAY-12 | Reflex | R | App | Overlays (dropdowns, popovers, menus) clipped by an `overflow: hidden` or `auto` ancestor. | `<dialog>`, the popover API, `position: fixed`, or a portal. |
| LAY-13 | Finish | R | both | Page invariants: more than one primary button style, container width, column gap below the hero, or radius per nesting level; a flex row of unequal heights without alignment; one item alone on a grid's last row. | Unify. |
| LAY-14 | Reflex | R/J | both | Chrome that covers content: a fixed bottom bar with no space reserved under the page's last item; a transparent fixed header with no surface once content scrolls under it; on a phone, a focused field hidden by the on-screen keyboard or a fixed bar. | `padding-bottom` of the bar's height plus `env(safe-area-inset-bottom)`; a header surface once scrolled; `scroll-margin` on fields so focus brings them into view. |

## 6. Motion

| ID | Tier | Check | Mode | Rule | Fix |
|---|---|---|---|---|---|
| ★MOT-1 | Floor H | M | both | `transition: all` (Tailwind `transition-all`, and bare `transition` where it expands to many properties on layout-affecting elements); animating `width`, `height`, `top` or `left`. | List the properties; `transform` and `opacity`. |
| ★MOT-2 | Floor H | M | both | A keyframe animation or transform transition without a `prefers-reduced-motion: reduce` fallback (Tailwind: `motion-safe:` / `motion-reduce:`). | Add it. |
| ★MOT-3 | Floor H | M/R | both | Content hidden at rest: a reveal class sets `opacity: 0` or `visibility: hidden` and depends on JavaScript to show it. | Visible by default. Hide only under a `.js` class, or animate from visible with `@starting-style`. |
| MOT-4 | Floor H | M | both | Auto-rotating or moving content with no pause on hover and focus; anything moving past 5 seconds without a visible pause control. | Add both. |
| MOT-5 | Floor H | M | both | A video autoplaying without `muted`; `loading="lazy"` on the largest above-the-fold image, or that image set as a CSS background or injected by script. | `autoplay muted loop playsinline`; the hero image an `<img>` in the markup with `fetchpriority="high"`. |
| MOT-6 | Reflex | M | both | Transitioning `margin` or `padding`. | `transform`. |
| MOT-7 | Reflex | M | both | Bounce or overshoot easing on UI state. | Exponential ease-out. |
| MOT-8 | Reflex | M/J | both | Motion property palette. UI state changes move `transform` and `opacity` (and colour). The one authored moment (MOT-10) may also use `filter`, `clip-path` and `mask` if it stays smooth. | Keep to the palette. |
| MOT-9 | Reflex | M/J | both | Hover: the same lift or scale on every card; more than one effect on one element; an image scaling or rotating on hover; a hover state on a non-interactive element. Hover feedback is colour, underline, background or border on the container. | One signal per element, on the container. |
| MOT-10 | Reflex | J | both | More than one authored motion moment per page; a reveal on every section; parallax on text; scroll-jacking or smooth-scroll libraries. Every motion has a purpose named in the design record. | Cut to one, or none. |
| MOT-11 | Reflex | J | both | Page-load entrance. **Mkt:** at most one hero entrance, once, about 1.2s at most. **App:** none; the product loads into the task. | Remove it. |
| MOT-12 | Reflex | M | both | Durations. UI state 150–250ms (hover in about 150ms, out about 120ms, press about 90ms). Only the authored moment runs longer. | Use the motion tokens. |

## 7. Interaction and states

| ID | Tier | Check | Mode | Rule | Fix |
|---|---|---|---|---|---|
| ★INT-1 | Floor H | M/R | both | An interactive element with no `:focus-visible` style, a focus ring under 3:1 against what it's drawn over, an outline removed with nothing in its place, or a ring that fades in. A focused control is never hidden under fixed chrome. | An instant ring at 3:1 or better (`scroll-margin-top` for fixed headers). |
| INT-2 | Reflex | M | both | Missing states. Every control has default, hover, focus, active and disabled; anything async has loading; inputs have error. App adds selected, and empty for every list and table. | Build them all. |
| INT-3 | Floor H | M | both | Input states that break: border width shifting between states, a focus ring built from `border`, an input taller or shorter than the button beside it, disabled shown by opacity alone. | Constant border; `outline` for focus; shared height; disabled shown three ways (opacity, `cursor: not-allowed`, the native attribute). |
| INT-4 | Reflex | M | both | Control height. **Mkt:** 44–52px. **App:** 32–40px on fine pointers. | Use the mode's number. |
| INT-5 | Floor H | R | both | A tap target under 44 × 44px on coarse pointers, outside running text, or two targets with less than 8px between their hit areas. | Pad it, or expand the hit area with a pseudo-element under `@media (pointer: coarse)`; space neighbours apart. |
| INT-6 | Floor H | M | both | Tooltip focus delay equal to the hover delay. | Hover 800–1000ms, focus 0. |
| INT-7 | Floor H | M/R | both | A button label or primary nav link wrapping at any width 320–1920. | Shorten it; `white-space: nowrap`. |
| INT-8 | Reflex | J | both | A modal for a task that needs neither interruption nor protected focus. | Inline or progressive disclosure. |
| INT-9 | Reflex | J | both | A toast confirming something the user can already see. | Silent success. Toasts are for failures and invisible effects. |
| INT-10 | Reflex | J | App | Spinners in the middle of content; empty states that say only "nothing here". | Skeletons; empty states that teach the next action. |
| INT-11 | Reflex | J | both | A hand-rolled complex widget (combobox, menu, listbox, dialog, tabs, drag and drop) with incomplete keyboard and ARIA behaviour. | The project's existing library (Radix, React Aria, shadcn, Headless UI) if it has one. Otherwise UI SDK: read `node_modules/@ui-sdk/react/docs/llms.txt`. Native elements (`<dialog>`, `<details>`, `popover`) where they suffice. |
| INT-12 | Reflex | J | App | Invented affordances for standard tasks: custom scrollbars that change behaviour, non-standard form controls, navigation the user has to learn. | Standard patterns: side rail or top bar, breadcrumbs, tabs, command palette. |
| INT-13 | Floor H | M | both | CSS-only radio tabs positioned `absolute; top: 0` with no script guard, so the page jumps on every click. | Radios in flow at zero size, or a handler with `preventScroll`. |
| INT-14 | Floor H | M/J | both | A dead control: a button with no handler and no form, a link to `#`, an empty `href` or `javascript:void(0)`, an in-page anchor whose target id doesn't exist, a nav item for a page or section that isn't built, a dropdown or menu that doesn't open. | Wire it, point it at something that exists, or remove it. An unbuilt destination is left out, or labelled "Coming soon" when the brief says it is coming. |
| INT-15 | Reflex | J | both | A choice between options (billing period, size, mode, filter) drawn as a row of separate bordered buttons. | A segmented control, radios, tabs, a switch or a `<select>`. |
| INT-16 | Reflex | M | both | An enabled control without `cursor: pointer` (`button`, `a[href]`, `summary`, `select`, a `label` for a checkbox or radio, a custom `role="button"`, `"tab"` or `"switch"`), or a disabled one without `cursor: not-allowed`. Common after a CSS reset. | Set both once in the base layer, never per component; never on something that does nothing. |
| INT-17 | Reflex | J | both | A phone menu toggle that is an icon alone, with every destination behind it. | The word "Menu" beside the icon, or the one or two primary destinations left in the bar. |

## 8. Forms

| ID | Tier | Check | Mode | Rule | Fix |
|---|---|---|---|---|---|
| FRM-1 | Floor H | M | both | A field without a visible `<label for>`. A placeholder or `aria-label` alone isn't a label. | Label above the field, in words that say what goes in. |
| FRM-2 | Reflex | M | both | Validation while typing; errors away from their fields. | Validate on submit (or on blur after first submit). `aria-invalid="true"` and the reason under the field through `aria-describedby`. Focus moves to the first error. |
| FRM-3 | Reflex | M | both | No status line. | One `role="status"` line under the button: "Sending…" after about 300ms, then the result. A failure keeps everything typed. |
| FRM-4 | Reflex | M | both | Wrong field types: missing `type="email"`, `autocomplete`, `inputmode`; input text under 16px (iOS zooms the page). | The right attributes; 16px input text. |
| FRM-5 | Reflex | J | both | A generic submit label ("Submit", "Send"). | The action in words ("Request a table"), and the success line uses the same words. |
| FRM-6 | Finish | M | both | A helper or error text slot with no reserved height, so the layout jumps when an error appears. | `min-height: 1lh` on the slot. |

## 9. Assets and icons

| ID | Tier | Check | Mode | Rule | Fix |
|---|---|---|---|---|---|
| ★AST-1 | Floor T | M | both | An emoji or Unicode glyph standing in for an icon. | One icon library (Lucide by default) or authored SVG, one stroke and weight. |
| AST-2 | Reflex | M | both | Two icon libraries on one page. Full-colour brand logos are allowed only for real third-party products the client actually uses, in their own colours, never redrawn. | One library. |
| AST-3 | Finish | M | both | An icon inside a coloured circle or tile as decoration. | Inline icon. |
| AST-4 | Floor H | M | both | A decorative `<svg>`, `<canvas>` or CSS-art element without `aria-hidden="true"`; a content image without `alt`; an icon-only button without an accessible name. | Hide it or name it. |
| AST-5 | Floor H | M/R | both | A broken image: no source, or one that doesn't load. A source on a machine-local path (`file://`, `/Users/…`, `/home/…`, `C:\…`) that loads only on the build machine, or a remote URL guessed rather than known. A paid stock photo. | The real file in the project on a relative path, or a library photo. |
| AST-6 | Floor H | M | both | A library or stand-in photo with no credit on the page. | One credits line in the footer. Never a caption under the image. |
| ★AST-7 | Floor T | M | both | A hand-drawn browser bar (traffic lights, URL pill) or OS title bar. | A real screenshot in a `<figure>`, or no chrome. |
| AST-8 | Reflex | M | both | More than one device frame (phone, laptop, terminal, editor) on a page, or a frame with fake content. | One frame, real content inside. |
| AST-9 | Reflex | R/J | both | A drawn illustration of an object, person, product or scene past icon size, unless it's a chart, map or diagram of real data or a real system. | A photograph, the product itself, or type at scale. |
| AST-10 | Reflex | R | both | An empty picture: a slot or gradient block of 300 × 200px or more showing only a wash. More than five empty slots on a page, or four in a row. | A library photo or the product in the slot; set the rest in type. |
| AST-11 | Reflex | J | both | Imitation material: styled-div "product UI" outside a labelled slot, a many-vertex `clip-path` faking a photo's edge, CSS bevels faking a physical object, a decorative grid or stripe background with nothing under it. Sparklines, progress rings and soft rounded rectangles standing in for content. | The product built in a slot, a real asset, or nothing. |
| AST-12 | Reflex | J | both | A caption that restates or apologises for a picture. Real `<figcaption>` on data or figures is fine. | Delete it. |
| AST-13 | Reflex | M | both | An `<img>`, `<video>` or `<iframe>` without `width` and `height` or an `aspect-ratio`; an embed, banner or ad slot that loads late with no space reserved, so the page jumps. | Intrinsic size on every media element; reserve the box; overlay a late banner rather than insert it above content. |
| AST-14 | Reflex | M/J | Mkt | Generic AI glyphs as feature icons: sparkles, a magic wand, a lightning bolt, a robot, a brain, a gem, a rocket, an orb. | An icon for what the feature does, or none; the feature's title does the work. |

## 10. Access and document

| ID | Tier | Check | Mode | Rule | Fix |
|---|---|---|---|---|---|
| ★ACC-1 | Floor H | M/R | both | Text, icons, focus rings, field edges or adjacent chart segments under contrast: body text 4.5:1 (or APCA Lc 60); large text, icons, rings, field edges and segments 3:1 (Lc 45). Text over a photograph or gradient fails at its worst spot, not its average. | Fix the pair. Compute the ratio; never pass a grey pair by eye. Over an image, a solid box or a calmer crop under the text. |
| ACC-2 | Floor H | M/R | both | Button text too close to its fill; a dark panel that doesn't swap its text colour; grey text on a coloured surface. | Paired ink tokens (`--color-accent-ink`); secondary text tinted from the surface's hue. |
| ACC-3 | Floor H | M | both | `tabindex` above 0, or a visual order that differs from the DOM order (`order`, grid placement, `row-reverse`) so focus jumps around the screen. | Reading order is tab order: reorder the source, not the paint. |
| ACC-4 | Reflex | M | both | A skipped heading level. | Step down one level at a time. |
| ACC-5 | Reflex | M | both | A document without `lang`, `<title>` or meta description, without a `<main>` landmark, or with other than one `h1`. Mkt adds `og:*` tags and a skip link as the first focusable element. | Add them. |
| ACC-6 | Floor H | M | both | A menu toggle without `aria-expanded`. | Add it, flipped by the script. |
| ACC-7 | Floor H | M | both | Zoom blocked: `user-scalable=no` or a `maximum-scale` in the viewport meta. | `<meta name="viewport" content="width=device-width, initial-scale=1">`. |
| ACC-8 | Floor H | M/J | both | A fake control: a `div` or `span` with a click handler, an `<a>` without `href` or with `href="#"` used for an action, or ARIA that contradicts the native role (`<a role="button">` with no key handling, `<button role="link">`). | An action is a `<button type="button">`, a navigation is an `<a href>`. A custom control that can't be native gets its role, its state attributes and full keyboard support (INT-11). |
| ACC-9 | Floor H | J | both | State shown by colour alone: an error that is only a red border, success only green, a selected row or a required field marked only by tint, a status chip with no word. | Pair the colour with text, an icon or a shape; an error is a sentence under its field. |
| ACC-10 | Reflex | M | both | A synchronous third-party script in `<head>` (analytics, chat, tag manager), so nothing paints until another server answers. | `defer` or `async`, or load it on interaction. |

## 11. Copy

| ID | Tier | Check | Mode | Rule | Fix |
|---|---|---|---|---|---|
| ★CPY-1 | Floor T | M | both | Copy tells: placeholder names (Jane Doe, John Smith, Acme, Nexus); buzzwords (seamless, robust, empower, supercharge, elevate, effortless, unlock, unleash, next-generation, world-class, best-in-class, industry-leading, mission-critical, future-proof); filler openers ("Built for the modern team", "In today's landscape"); the rebuttal cadence ("Not a feature. A platform.") three or more times. | Say what the product does, in its own nouns. |
| CPY-2 | Floor T | M | both | Em dashes in visible copy. En dashes only in unspaced ranges (9–5, Monday–Friday). | A comma, a full stop, or a rewrite. |
| ★CPY-3 | Floor T | M/J | both | Template punctuation: meta strings joined by middle dots (`A · B · C`), an arrow glued to link or button text (`Learn more →`), decorative status dots before labels. One dot in a byline and a dot that shows live state are fine. | Line breaks, columns, hairlines; a verb as the label. |
| ★CPY-4 | Floor T | M | both | An eyebrow or kicker: short inert text before a heading that announces it (stacked, beside, pill, ordinal, category tag, `TRUSTED BY`). Allowed: `<label>`, `<th>`, `<figcaption>`, a byline or `<time>`, a nav or tab label, a live status chip. | Delete it and let the heading speak. If the heading was figurative, the plain label becomes the heading. |
| CPY-5 | Reflex | J | both | A stock second action beside the primary (*Learn more*, *Get started*, *Book a demo*). | One action, or a second that does something different. |
| CPY-6 | Reflex | J | both | Decoration text: rotated vertical labels, scroll cues, a version or BETA pill in the hero, a weather or locale strip, a mono-caps strip under the hero, `01 / 04` counts on tiles, section numbers that carry no sequence, a decorative chip or badge on a card or image ("New", "AI-powered", "Secure", a category pill) that marks no real state and filters nothing. | Delete it. A real fact becomes a caption or a footer line; metadata is plain type, never a pill. |
| CPY-7 | Reflex | M/J | both | The echo: one fact repeated in four or more sections, or a section's last line restating its heading. | Say each fact once, where it does work. |
| CPY-8 | Reflex | J | both | Labels that don't name their action ("OK", "Submit", "Click here"); errors that don't name the problem and the recovery. | Verb and object; problem and fix. |
| CPY-9 | Finish | M | both | Straight quotes in prose; three dots instead of an ellipsis. | Curly quotes; `…`. |
| CPY-10 | Finish | M | both | Comment slop in shipped source: banner separators (`// ===== HERO =====`), a comment restating the next line, step narration (`// Step 1:`), empty labels (`// Main logic`), a TODO that names no task, emoji, end markers (`} // end if`), a paragraph around a one-line fact. | One short line that says why, or none. Keep business rules, workarounds, edge cases, security notes and licences, each in a line or two. Change comments only, never the code around them. |

The voice, registers and copy moves for Marketing pages are in `copy.md`.

## 12. Finish: browser surfaces

| ID | Tier | Check | Mode | Rule | Fix |
|---|---|---|---|---|---|
| FIN-1 | Finish | M | both | Unstyled browser surfaces on a page with a committed palette: `::selection`, `caret-color`, `scrollbar-color`, `text-underline-offset`, `accent-color` on native checkboxes and radios. | Theme them from the palette. |
| FIN-2 | Finish | R | both | Content a phone never gets: about 40 words or more shown at 1440 and hidden at 375 (navigation aside), or a table opening with two or more columns off-screen. | Restructure for the phone. |
| FIN-3 | Finish | M | both | Justified text without `hyphens: auto`. | Add it, or left-align. |
| FIN-4 | Finish | M | both | A Lottie animation where CSS or SVG would do. | CSS or SVG. |
| FIN-5 | Finish | M | both | A highlighter band at the baseline instead of behind the x-height; an underline thicker than 2px or offset more than 0.25em. | Adjust. |
| FIN-6 | Finish | R | both | A text block squeezed into a sliver at 1440 (under about 16 characters wide over four lines or more). | Widen it or restructure. |
| FIN-7 | Finish | M | both | A hairline border under a wide soft shadow on the same surface. | One or the other. |

---

## 13. Verification

One pass, budgeted.

1. **Static check** on every changed file: `node <skill-dir>/scripts/lint.mjs <files> --mode mkt|app`. It exits 1 while a `FAIL` or `REFLEX` is open. `--json` gives machine-readable findings.
2. **Render check:** add `--render` (a file) or `--url http://localhost:<port>/<route>` (a running dev server). It shoots 1280 × 800 (the fold), 1440 × 900 and full page, 1920 × 1080 (the container cap) and 375 (phone), checks overflow down to 320, and writes the screenshots to `.design/shots/` beside the page (or in the working directory for a URL). Never drive a browser by hand for this. If it reports it couldn't run (no Chrome, no `puppeteer-core`), say so in the report; the page isn't verified.
3. **Judged rules:** walk the `J` rules against the screenshots. Confirm or dismiss every `WARN`. Read every link and control's target or handler once: each goes somewhere that exists (INT-14).
4. **One fix batch,** then at most one confirming render. Fix every Floor finding; fix or waive every Reflex finding; answer every Finish finding.
5. **Fresh-context review** once, in a subagent that didn't build the page (`run_in_background: false`). It gets the screenshots, the source paths and the design record, and answers with one word first: `recapture` (screenshots were bad, retake and review again; this doesn't use up the round), `rebuild` (fidelity failed wholesale), `fix` (fix what it names), or `ship`.
6. **Report** one line: `Floor 0 FAIL · Reflex 2 (1 waived: TYP-4) · Finish 3 answered · review: fix, 4 resolved`. List every waiver, every stand-in, every assumed fact and every slot the user must fill. Never a Lighthouse score or Web Vitals figure you didn't measure; say "not measured".

Check the rendered result. Intentions in the source don't count as passing.

---

## Appendix: Tailwind equivalents for static checks

| Rule | Flag these utilities |
|---|---|
| COL-1 | `bg-[#…]`, `text-[#…]`, `border-[rgb(…)]`, inline `style={{ color }}` |
| COL-2 | `bg-gradient-to-*` / `bg-linear-*` with `from-purple-*`, `from-violet-*`, `from-fuchsia-*` to `to-blue-*`, `to-indigo-*`, `to-pink-*`, `to-cyan-*` |
| COL-4 | `indigo-*`, `violet-*`, `slate-900` as primary surfaces or accents |
| TYP-5 | `uppercase` with `tracking-wide`, `tracking-wider` or `tracking-widest`; `small-caps` |
| LAY-1 | `w-screen`, `overflow-x-hidden` on html or body |
| LAY-3 | `h-screen`, `min-h-screen` (use `h-dvh`, `min-h-svh`) |
| LAY-6 | Arbitrary spacing: `p-[…]`, `m-[…]`, `gap-[…]` |
| MOT-1 | `transition-all`; `transition-[width]`, `transition-[height]` |
| MOT-2 | `animate-*` or `transition-transform` with no `motion-reduce:` / `motion-safe:` counterpart |
| INT-1 | `outline-none` / `focus:outline-none` with no `focus-visible:ring-*` or `focus-visible:outline-*` |
| INT-16 | v4 Preflight resets `button` to `cursor: default`: add `cursor: pointer` for enabled controls once in `@layer base`, not `cursor-pointer` on each one |
