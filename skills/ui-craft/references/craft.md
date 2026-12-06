# Visual Craft (Greenfield & Redesign)

Load for greenfield pages, apps and full redesigns. Skip for small edits or
audits of an existing design system.

## 1. Commit to one direction before coding

Define four tokens up front in `:root` (or Tailwind `@theme`) and derive
everything from them:
- **Surface & ink:** pick an intentional canvas tone (warm off-white, deep
  charcoal, crisp paper, muted stone—not default `#ffffff` with `#f3f4f6`
  grey boxes) with high-contrast primary ink, muted secondary ink (still
  ≥ 4.5:1), and subtle structural borders.
- **One restrained accent:** a single brand/action colour with dark/light
  hover state and contrast-checked foreground text. No rainbow badges, no
  purple-to-blue or purple-to-pink hero gradients, no gradient headline text.
- **Typography pairing:** strong contrast between display/headings and body
  (scale, weight, tight display tracking, `text-balance` on headings,
  `tabular-nums` for aligned numbers/prices/tables, comfortable `1.5–1.65` body
  line-height, `60–72ch` measure on prose). Use real Google/system stacks
  appropriate to the domain (editorial serif + crisp sans, geometric grotesk
  + monospace for technical tools, etc.)—avoid bare default system look when
  a distinct brand feel is asked for.
- **Spacing & rhythm:** one consistent spacing scale (`4/8px` base), generous
  section separation, aligned baselines and equal-height button baselines in
  grids.

## 2. Structural & anti-slop discipline

- **Clear visual focal point above the fold:** one strong headline, concise
  supporting copy, one primary CTA (plus at most one quiet secondary action),
  and real visual substance (product view, diagram, photography, interactive
  demo, architectural composition)—never an empty centered gradient hero with
  3 floating generic feature cards beneath it.
- **No decorative clutter:**
  - No card nested inside a card.
  - No coloured vertical stripe down the left edge of cards (reserve left
    accents strictly for blockquotes or callouts when matching an existing
    system).
  - No meaningless ALL-CAPS tracked pill/eyebrow above every heading.
  - No emoji used as UI icons—use crisp inline SVG icons with consistent
    stroke weight.
  - No single italic/highlighted buzzword gimmick inside every heading.
  - No fake OS/browser traffic-light chrome around generic boxes.
- **Real, specific copy:** write concrete, domain-accurate words. Ban generic
  AI marketing filler (*seamless, elevate, unlock, empower, supercharge,
  revolutionary, game-changing, next-generation, streamline your workflow,
  trusted by industry leaders*), fake customer names (*Jane Doe, Acme Corp*),
  and ungrounded stats.
- **Distinct visual hierarchy across sections:** vary layout cadence (full-bleed
  or asymmetric split, editorial specs table, structured interactive demo,
  clean typographic band) instead of repeating identical 3-column icon cards
  down the entire page.

## 3. Interaction, motion & accessibility floor

- **States:** every clickable control has distinct `:hover`, `:active`,
  `:focus-visible` (3:1+ visible ring), and `:disabled` states.
- **Motion:** animate only `transform` and `opacity` (never `transition: all`,
  `width`/`height`/`top`/`left`, inherited CSS variables, or large `blur()`
  surfaces); pause looping animations when off-screen, always honour
  `prefers-reduced-motion: reduce`, and ensure content is visible even if JS
  fails or hasn't run.
- **Responsive:** fluid layout from `320px` to `1440px+` with zero horizontal
  overflow (fixed at the element level, not hidden with `overflow-x: clip`),
  `min-height: 100svh`/`100dvh` instead of `100vh`, and ≥ 44×44px touch
  targets on mobile.

## 4. Visual self-critique pass

After running `scripts/check.mjs`, open both the mobile (`390px`) and desktop
(`1280px`) screenshots from `/tmp` and judge them honestly as a design
director:
- Does the above-the-fold composition feel intentional, balanced and tailored
  to this exact brand, or could it belong to any template?
- Is typography crisp, scannable, and aligned without awkward wraps or orphan
  buttons?
- Are contrasts, borders, whitespace and interactive affordances unmistakable?

Fix anything that falls short, then re-run `check.mjs` to confirm zero
regressions.
