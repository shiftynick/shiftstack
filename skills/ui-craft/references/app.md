# App mode

For surfaces where the visitor is doing a task (Operate): app UI, dashboards, admin, settings, editors, tools, anything behind a sign-in. And surfaces where the visitor is understanding something (Read): docs, guides, help centres, changelogs, long articles.

The bar is earned familiarity. Someone fluent in the category should know where everything is before they notice the look. The failure mode here isn't flatness; it's strangeness without purpose: over-decorated buttons, mismatched controls, gratuitous motion, display fonts on labels, invented affordances for standard tasks. The tool disappears into the task.

The rules and depth come from Impeccable (Operate and Read modes). The app-screen scope rules and the linter come from Hallmark.

## The flow

### 0. Pre-flight

Read the project first: `DESIGN.md` and `PRODUCT.md` at the root, `.design/record.md`, the stack (`package.json`, Tailwind config, component library such as shadcn, Radix, MUI, Mantine, Chakra), existing tokens, the router, and two or three representative screens. Say what you found in one short block.

**An established look is inherited.** A new screen, section or component inside an existing app inherits its look, its components and its patterns. Never turn a local addition into a new identity exercise. A missing `DESIGN.md` doesn't mean there's no system: if the code has a coherent one, follow it (and offer to document it).

### 1. Ask once

One round through the structured question tool, only for what the code and the prompt didn't answer:

- **Operate:** the task, how often it's done, the data it reads and writes, the important states (empty, loading, error, partial, permission-denied), constraints (density, devices, existing components).
- **Read:** the reader's question, the source material, the structure, how they find their way.

Skip on "go ahead", on a precise request, or headless.

### 2. Direction

- **Inside an existing app:** no direction step. Use its system.
- **A new app or a replacement look:** pick one direction and record it in `.design/record.md`. The direction lends exactly four things: **type, palette, density, and one signature move**. It never supplies the layout, the navigation model or the controls. To borrow a palette and faces from a catalog theme: `node <skill-dir>/scripts/theme.mjs scaffold <slug> --scope app --dir <beside the stylesheet>`, which writes the fixed type scale and an app stamp. No dealing in App mode.
- **Name the signature move concretely**, so the build can find it: service health drawn as a transit map, a schedule set in a timetable's column rhythm, the ledger as the app's home. A direction that shows up only as a colour scheme hasn't found its move yet. Never a greeting above four stat cards.
- **No costume.** A look taken from a tool the audience uses (a terminal, a cockpit, an oscilloscope) comes back only as type, palette, density and the signature move. Never a terminal's function-key bar, an instrument bezel, or ruled ledger paper standing in for a table.

Write the record's Picks block, shorter than Marketing's:

```markdown
**ui-craft · App (Operate)**

- **Screen** · transactions: table with an inline filter row, detail in a side panel
- **System** · inherited from the app (shadcn + Tailwind tokens in `app/globals.css`)
- **Signature** · the reconciliation status drawn as a running balance line under the table
- **States** · loading, empty (no transactions yet), empty (filter matched nothing), error, permission-denied
- **Sweep** · run after build
```

Write `.design/stamp.css` with at least `/* Hallmark · shape: app screen · genre: <genre> · theme: <slug, inherited or custom> */` so the linter reads the app scope. Never put design notes into shipped source.

### 3. Build

- **Shell first.** Write the screen's shell before its content: navigation and where the user is in it, the work areas and what each is for, the data the user reads first and its states, then where the signature move lives.
- **Build around the screen's one decision.** Name the job and the decision the user makes here, and lead with the data that decides it. The stock dashboard (sidebar, four stat cards, a chart, a table) picked before the job is known is the landing-page template in an app; if the job is "find the failing sync and retry it", the failing syncs are the page and the stat row is a footnote.
- **The shell is the project's own.** For a new one, a top bar. A sidebar is earned by more than about seven destinations, never reached for by reflex, and collapses to a menu under 60rem. Standard patterns beat invented ones (INT-12): top bar plus side nav, breadcrumbs, tabs, a command palette.
- **Design the shell, don't leave it at its starter.** Destinations grouped under quiet labels, not one flat list of eight identical rows; the current one marked by weight or shape as well as tint, a marker that survives the collapse to icons; collapse is a button with `aria-expanded`; every icon-only destination keeps its accessible name; on a phone the rail returns as a sheet with a trigger, Escape closes it and focus goes back to the trigger.
- **Every control is a standard one** the user already knows: buttons, tabs, inputs, selects, filters, tables with sortable headers, navigation that reads as navigation. A screen an engineer couldn't build from standard components is a picture of the tool, not the tool.
- **Complex widgets** use the project's component library. If it has none, use UI SDK for comboboxes, menus, listboxes, dialogs, tabs and drag and drop: read `node_modules/@ui-sdk/react/docs/llms.txt` (React; other adapters: Vue, Svelte, Solid, Web Components), and `docs/core.md` for custom primitives. It's unstyled; style its parts from the tokens. Native `<dialog>`, `<details>` and `popover` where they suffice (INT-11).
- **Lint the shell** before filling it: `node <skill-dir>/scripts/lint.mjs <files> --mode app` (add `--url http://localhost:<port>/<route> --render` once the dev server runs).

## Rules

These add to `base-rules.md`.

### Type

- **One family is often right.** A well-tuned sans carries headings, buttons, labels, body and data. System stacks and familiar workhorse faces are fine here (TYP-2).
- **Fixed rem scale, ratio 1.125–1.2** (TYP-10). No fluid headings; a heading that shrinks in a sidebar looks worse, not better.
- No display faces on labels, buttons or data. Tabular numerals in every table and figure (TYP-11).
- Prose still keeps its measure (65–75ch). Tables and compact UI may run wider.

### Colour

- **Restrained by default** (COL-6): tinted neutrals plus one accent. A single surface can earn Committed (a report where one category colour carries the data, a drenched welcome screen), but Restrained is the floor.
- The accent marks primary actions, current selection and state, nothing else. Heavy or full-saturation colour on inactive states is wrong.
- A **second neutral layer** for sidebars, toolbars and panels, slightly cooler or warmer than the content surface.
- **A standard state vocabulary,** defined once as tokens: hover, focus, active, disabled, selected, loading, error, warning, success, info. State colours (red critical, amber degraded) sit on top of the palette only where they carry meaning.
- A grey screen with one accent colour isn't restraint; it's the category default without the category's polish. Colour still does jobs: a tinted shell, state, data series, selection.

### Layout and density

- **Density is a feature.** Tables with many rows, panels with many labels, dense information when the user needs it. Tables before cards.
- **Columns come from the decision,** not the table component: the field that decides the user's next move sits early, never the stock Name, Status, Date, Actions. A row menu holds only actions that exist (INT-14).
- Controls 32–40px on fine pointers, with 44px hit targets on touch (INT-4, INT-5).
- Responsive behaviour is structural: collapse the sidebar, make the table responsive (scroll inside its container with a sticky first column, or reflow to rows), change column counts at breakpoints. Not fluid type.
- One container recipe, one button shape, one form-control vocabulary, one icon style across every screen. If "Save" looks different in two places, one is wrong.
- Overlays escape their container (LAY-12).

### States

Every region that loads data has four states: **loading** (a skeleton in the shape of what's coming, not a spinner in the middle of content), **empty** (what belongs here and the one action that fills it; a filter that matched nothing says so and offers to clear it), **error** (what broke and what to do), and **full**. A build that draws only the full state has drawn a quarter of the screen (INT-2, INT-10).

- Every control: default, hover, focus, active, disabled, loading, error.
- **State lives in the URL:** filters, tabs, sort, pagination, the selected item.
- **Destructive actions** are undoable (preferred) or confirmed, and the confirmation names what will be lost.
- **Optimistic updates** roll back visibly on failure.
- **Modals last** (INT-8): exhaust inline editing and progressive disclosure first.

### Motion

- 150–250ms on most transitions (MOT-12). Users are in flow; don't make them wait for choreography.
- Motion conveys state: feedback, a change, loading, a reveal the user asked for. Nothing else.
- No page-load sequences or entrance animations (MOT-11). The product loads into the task.

### Figures

A stat is a figure and its label in tabular numerals. No icon tile, gradient or trend arrow nobody measured (HON-1). A delta names its comparison period beside it ("+12% vs last week"), or isn't shown. A chart's title is the question it answers, with its unit and window ("Failed syncs per hour, last 24 h"); a chart titled Overview or Performance has no job yet, and a sentence may answer it better. A headline number that moves over time shows its recent history, with the onset marked when something changed. Sample data in a new build is realistic (plausible names, values and units) and listed as sample in the handoff (HON-3).

### Copy

Controls name their action ("Archive 3 invoices", not "Confirm"). Errors name the problem and the recovery. Empty states teach. See `copy.md` § App copy.

## Read surfaces

Docs, guides, articles, changelogs. The reader's question leads; comprehension and wayfinding stay intact at every step. Documentation reads as documentation, a guide as a guide.

- **The direction owns the frame; the column stays calm.** The frame is the masthead, the navigation rail, the ground, title and section openers, and the way code, tables and callouts are set. There, palette, type and the signature move commit fully. The reading column inside stays a reading face at real contrast, a 60–75ch measure, body near 16–18px, nothing moving behind the text.
- The direction never supplies the reading order or replaces the navigation with something the reader has to learn.
- Write the first viewport as the document's shell: where the reader stands (sidebar tree, breadcrumbs), the title and an opening that answers or frames their question, the column, and the way forward (contents, next and previous).
- Code, tables, notes and figures in the standard forms readers know, set in the direction's type and palette. Monospace for code and parameters only, never running text or headings (TYP-7).
- Self-check: can a reader tell where they are, where to go next, and read the body comfortably? Then cover the product name: could this be any other product's docs? If so, push the frame further. If the page reads as a poster before a document, pull the look back out of the column.

## Sweep

Follow `base-rules.md` § 13 with `--mode app`. The fresh-context review asks: with the product name covered, does this read as a working product of its category, could the user do the task from it, and is it at least as clean as the category's best and more distinctive? The reviewer reads `references/review-finish.md` and is told the surface is an App screen, so marketing questions (fold, hero, word budget) don't apply.

## Product permissions

App mode can afford what Marketing can't: system fonts, standard navigation patterns, density, and consistency over surprise. The same visual vocabulary screen to screen is a virtue; delight is saved for moments, not pages.
