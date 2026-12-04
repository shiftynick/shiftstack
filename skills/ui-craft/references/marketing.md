# Marketing mode

For surfaces where the design is what the visitor judges: landing pages, product and company sites, pricing, launches, campaigns (Persuade), and portfolios, galleries and showcases (Experience). A tool's landing page is Marketing even when the tool itself is App.

The flow and most of the references come from Hallmark. The page-kind vocabulary and the copy layer come from taste-skill. The direction and commitment rules come from Impeccable.

## The flow

### 0. Pre-flight

Read the project before asking anything. Signals, in order:

1. `DESIGN.md` at the root. It's a locked system: it overrides the theme, the palette and the fonts below, and every page shares it.
2. `PRODUCT.md` at the root: product truth (who it's for, what it does, proof the user has supplied).
3. A real brand named in the prompt, or `.design/brand-spec.md`: run `brand-truth.md`. Never theme a real brand from memory.
4. The project's stack and existing system: `package.json`, Tailwind config or `@theme`, `:root` tokens, font links, component library, motion libraries.
5. **The product itself:** a URL, a running dev server, a project that starts with one command. The build captures it with `scripts/capture.mjs` (`imagery.md` § 4) instead of drawing a mock (HON-7).

Say what you found in one short block: what's preserved, what's introduced, with file:line citations.

### 1. Ask once

One question round, through the structured question tool, only for what pre-flight and the prompt didn't answer:

1. **Material**, the one that matters most: screenshots or the app itself, photos, real numbers, a named quote, logos they may use. Without photos, stand-ins come from the bundled library and the user's own replace them later. Numbers, quotes and logos are never invented (HON-1).
2. **Audience:** who visits, and what they care about.
3. **The job:** the one action the page drives (subscribe, book, visit, attend, buy, try, sign up, hire, join, listen).
4. **Tone:** an extreme (editorial, brutalist, soft, utilitarian, luxury, playful, technical, austere). "Clean and modern" isn't a tone.

Skipped answers are opt-outs: infer them and state the inferences in one line. When the prompt answers all four, the user says "go ahead", or nobody can answer (a headless run), don't ask.

**Genre**, silently: AI tool, generative, music, video, voice, dark, atmospheric → `atmospheric`; SaaS, enterprise, API, platform, developer tool, infra, B2B → `modern-minimal`; playful, fun, friendly, kids, games, community → `playful`; otherwise `editorial`. A dealt theme's genre wins over this guess.

**Kind** (what's sold decides the imagery):

| Brief | Kind | Imagery leads with | Effects (WebGL, shaders, scenes) |
|---|---|---|---|
| App, SaaS, AI, developer tool, fintech | software | the product's own UI, captured | allowed if the direction calls for it |
| A game | gaming | the game's key art and world | allowed |
| Hardware, a tech device | tech | photographs of it | allowed |
| Any other physical product or brand | product | photographs of it, big | never |
| People are hired: clinic, law firm, agency, studio, trade | service | the people, the rooms, the work | never |
| People come to it: cafe, bar, restaurant, hotel, shop, gym | place | photographs of the place | never |

A maker that also opens its door (a bakery with a web shop) is a place.

**Scope.** A prompt naming one element (button, card, modal, nav, footer, tab strip) or saying "just the X" is component scope: see Component scope below.

### 2. Shape

- **Material inventory**, one line each: *real* (every concrete thing the prompt and project supply), *pictures* (what the page shows and where each comes from), *absent* (every proof it won't have). The shape follows it: a page with pictures leads with them; a page about words carries type and facts.
- **The job's anatomy.** Read the job's part of `anatomy.md`: where real sites in the category put the action, the sections they're built around (the menu, the lineup, the issues), and how they end. Build from that, never from a default run of hero, three features, call to action, footer (MKT-4, MKT-11).
- **The page.** Its shape, how it opens, each section's content and composition, the nav and footer. Starting points: the 21 shapes in `macrostructures.md` (load only the one you pick) and the compositions in `layout.md`.
- **The draw.** On a theme build, once step 3 has picked the theme: `node <skill-dir>/scripts/theme.mjs draw --material photo|product|words --job <job> --theme <slug> --log .design/log.json`. It deals a shape, hero posture, nav, footer and first section clear of the log. Take it unless the material refuses a pick, and name any swap. **Mirror test:** would a neighbouring prompt in the same category get this exact combination? If yes, change one decision and say which.
- **Signature.** The one thing a visitor would remember: the prompt's strongest real thing at its best (the photograph that is the place, the product doing its one job, a price set huge because it's the offer). It's on the first screen.

### 3. Direction

First match wins:

1. **The user named a theme** → build it.
2. **The user asked for custom** ("bespoke", "no theme", "its own world") → `direction.md`. It replaces the draw, the shapes, `layout.md` and the genre file; the rules and the sweep still hold.
3. **A locked `DESIGN.md`** → build in it. No deal.
4. **Everything else deals a theme:**

   ```
   node <skill-dir>/scripts/theme.mjs deal --genre <genre> --prompt "<the prompt>" --log .design/log.json
   ```

   It deals three themes that fit and clear the log. Look at the three pictures, pick the one whose material can carry this prompt, say which and why, and load only `references/themes/<slug>.md`. Re-deal only when asked (`--reroll 1`).

A theme is a material, not a plan: it sets palette, type voice, surfaces and the sections it can make without a photograph. It never sets what the page contains or in what order.

**Commit.** Build the chosen direction, not a safer version of it. Every atom (nav, buttons, inputs, links) is rebuilt in the direction's vocabulary; a stock component inside a committed look is a lapse. When torn between refined and committed, commit.

### 4. Load

For a page build, exactly these: `layout.md`, the job's part of `anatomy.md`, `imagery.md`, `craft.md`, `genres/<genre>.md`, `themes/<slug>.md` (and its picture), and `copy.md`. A custom run loads `direction.md` instead of the layout, genre and theme files.

Only when needed: one macrostructure file; `patterns.md` before the build (controls in all states, slots, missing facts, unwired forms, one reveal); `microinteractions.md` for stateful UI; `interaction-and-states.md` for forms; `responsive.md` for an unusual layout; `texture.md` when the theme names texture; `scroll-choreography.md` for a scroll story; `dark-mode.md` for both modes; `data-viz.md` for charts; `fonts.md` on custom runs; `design-md.md` to lock the system; `export-formats.md` when writing into an existing token system.

### 5. The design record

Write `.design/record.md` (create `.design/` and add it to `.gitignore` if the project is a git repo and it isn't listed) and show its Picks block to the user. It's their window to redirect before the build:

```markdown
**ui-craft · Marketing**

- **Kind** · software · genre modern-minimal · job: sign up, the action in the hero and beside the price
- **Shape** · Workbench, from draw 7f3a2c
- **Theme** · Coral, dealt 2/3 (warm grey, one coral signal, General Sans, soft pills) · clears Cobalt in the log
- **Chrome** · nav: edge-aligned, a wordmark and one action · footer: a mast, the wordmark over the links
- **Hero** · Stage: head on columns 1 to 5, the product capture on 6 to 12
- **Signature** · the invoice list chasing a late payment, captured from the running app
- **Sections** · Hero · Pinned (one late payment, three panels) · Switcher (the client's view and yours) · Table (pricing) · Footer
- **Material** · real: 2-minute setup, CSV import, Lisbon · pictures: product captures, two library photos (muted) · absent: logos, quotes, metrics
- **Motion** · hero entrance: none · moment: the pinned panels, because the chase is the product
- **Sweep** · run after build
```

Then write `.design/stamp.css`: the stamp skeleton `theme.mjs scaffold` prints, every field filled. The linter reads it for the posture, hero, nav, footer and job fields. **Never put the stamp, the record or any design note into shipped source** (no CSS comments, HTML comments, `data-*` attributes or hidden DOM).

### 6. Build

- **Start from the scaffold:** `node <skill-dir>/scripts/theme.mjs scaffold <slug> --dealt "<n>/3, seed <seed>" --dir <beside the project's stylesheet>` (`--custom` on a custom run). It writes `tokens.css` and `base.css`. In a Tailwind project, map the tokens into the theme (`@theme` in v4, `theme.extend` in v3) and use them through utilities; reuse the project's own token names where they exist (`export-formats.md`).
- **React by default.** In an existing project, build in its stack and component conventions. In an empty folder, Vite + React + Tailwind, or a single static HTML file when the user asks for a quick page.
- **Hero first.** Write the nav and hero only, then `node <skill-dir>/scripts/lint.mjs <files> --mode mkt --stage hero --render` (or `--url` for a dev server), then the hero review in a fresh-context subagent: start it with "Read `<skill-dir>/references/review-hero.md` and follow it", passing the hero screenshots, `.design/stamp.css`, the Material and Signature lines and the theme's picture. Build the rest once the hero holds.
- **One idea per screen, set big.** Hero: a headline of about seven words, one sentence of about twelve, one or two actions (MKT-1, MKT-2). Six to nine sections including hero and footer (five on a thin prompt), about 450 visible words at most. Fullness comes from scale and pictures, never from more words.
- **Show, don't describe.** The user's pictures; captures of the real product; the product built at full fidelity only when it can't be reached; library photographs (`node <skill-dir>/scripts/theme.mjs photos "<subject>" --theme <slug>`), each credited in the footer (AST-6). Pictures cover at most a third of the page below the hero (MKT-10).
- **Copy** per `copy.md`: write it before building sections.
- **Motion:** the hero may enter once (MOT-11); at most one authored moment, and only with a purpose in the record (MOT-10); hover is colour, underline or background on the container, no photo zoom (MOT-9).
- **Log** the build: `node <skill-dir>/scripts/theme.mjs log --entry '<json>' --log .design/log.json` with `shape`, `theme`, `axes`, `hero`, `nav`, `footer`, `imagery`, `photos`, `entry`, `fingerprint`, `sections`, `signature`, `waived`, `prompt`.

### 7. Sweep

Follow `base-rules.md` § 13. In Marketing mode the review prompt is `references/review-finish.md`. Close with the **material ask**: every slot, its size and what belongs there, then the one piece of material that would most improve the page. Update the record's last row with the outcome.

## Marketing rules

These add to `base-rules.md`. Same tiers and columns.

| ID | Tier | Check | Rule | Fix |
|---|---|---|---|---|
| MKT-1 | Floor T | M/R | More than about 80 words in any 900px-tall window at 1440, or a hero with more than two text blocks before its actions. | Headline, one sentence, actions. A section is a heading block, then its composition (`layout.md` § 4). |
| MKT-2 | Floor T | R/J | The hero's headline, lede, primary action and the visual's focal point aren't all visible at 1280 × 800 without scrolling. | Pull the display size down, tighten leading, trim padding. |
| MKT-3 | Reflex | R/J | The hero isn't one screen at 1440 × 900, its content isn't centred in that screen for its posture, its visual drifts away from the text, or title, lede, action and mark are all stacked on one centred axis. | `layout.md` § 6. At most two centred elements; break one alignment. |
| MKT-4 | Reflex | J | The AI template (hero, three features, call to action, footer), or the same shape and composition order as one of the last three builds in `.design/log.json`. | Build from the job's anatomy; change a composition or the order. |
| MKT-5 | Reflex | M/R/J | Section rhythm: under 120px between sections at 1440 (64px where the ground changes), or every gap and every seam the same. | One spacing scale, varied use; different rungs of the surface ladder (`craft.md` § 3). |
| MKT-6 | Reflex | M | Chrome by reflex: the stock nav (wordmark left, inline links, button right, hairline under) or stock footer (four link columns, social row, copyright) without the record naming it as a choice. | Decide it and name it in the record, or build another shape. |
| MKT-7 | Reflex | J | A bare figure as the hero's only headline. | Pair it with the line that says what it means, and its source. |
| MKT-8 | Reflex | R | A thin page: a section body under three quarters of the container that isn't a statement; a section with no mass; median section heading under 40px at 1440; more than 160px of nothing between the hero's content and the fold. | A bigger visual, a wider body, a heading at section size; never more words. |
| MKT-9 | Reflex | R | The counting device: 24 or more identical marks standing for a quantity. | Set the number in type. |
| MKT-10 | Reflex | R | The photo wall: photographs cover more than about a third of the page below the hero (45% on a photographic or portfolio shape). | Keep the strongest, set big; carry the rest in the theme's material. |
| MKT-11 | Reflex | R | The stock close: an email sign-up as the last section on a page whose job isn't subscribe, join, attend, listen or visit. | End on the job's own action: the booking, the buy box, the download, the next date and address. |
| MKT-12 | Reflex | J | Words on a photograph outside the hero and one closing band, or over a scrim or gradient, or on a place page. | A calm, dark, empty crop, or a solid box. |
| MKT-13 | Reflex | J | Effects (WebGL, shaders, scenes, CSS art grounds) on a product, service or place page, or on any page whose direction didn't ask for them. | Photographs, flat grounds, type. |
| MKT-14 | Reflex | J | FAQs hidden behind an accordion. | Open in full. |
| MKT-15 | Reflex | J | A content-first page behind a marketing hero: a blog or news front, a directory or search index, a CV, whose first screen is a banner instead of the stories, the entries or the CV itself. | Open on the content: a masthead with the lead items, the index with its search, the document. |
| MKT-16 | Reflex | J | The borrowed look: with the product's name covered, the page reads as Linear, Vercel, Stripe, Notion or Apple's site, and the brief didn't ask for it. | Take the reference's discipline, not its look; move the palette, type or composition until it reads as this product. |

## Component scope

Signals: the prompt names one element, the target file is one component, or the user says "just the X". Ambiguous ("a pricing section"): ask once, defaulting to component.

Keep: pre-flight, the question round, existing tokens (otherwise the theme deal), two families at most, and every interactive state: default, hover, focus-visible, active, disabled, loading, error, success (`interaction-and-states.md`). Skip: shape, chrome, hero, imagery, the log.

Emit the component in the project's convention, plus a state preview (`Button.preview.tsx` or `.html`) that renders every state stacked and labelled, each forced by a helper class beside the real pseudo-class (`.btn:hover, .btn.is-hover`). Lint with `--scope component`.

## Existing pages

**Refinement preserves; redesign replaces.** A change to an existing page keeps its identity, behaviour, copy and everything outside the request. Ask before replacing factual copy or adding claims. A redesign keeps product truth, content and function, treats the old look as evidence, and picks a new direction through step 3. Never split the difference into polish on a look you're replacing. Read `redesign.md` first for either.

A sweep over a page ui-craft didn't build fixes only the material half in place (tokens, colour, type, motion, states, contrast, single elements). Structural findings (MKT-1 to MKT-6, LAY-11) are printed as a list with file:line and a one-line fix, not rebuilt. The user decides.

## Fast mode

"Quick", "rough", "prototype" or `--fast`: skip the question round with a one-line disclosure, cap narration at three lines, skip the Finish tier and the reviews, allow Reflex waivers with a one-line reason. The Floor, tokens, contrast and the record still hold.
