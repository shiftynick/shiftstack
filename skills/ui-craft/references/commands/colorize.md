# colorize

> Adapted from Impeccable (pbakaus/impeccable, Apache 2.0, commit b49177d). Modified for ui-craft.

> **Additional context needed**: existing brand colors.

Introduce color as hierarchy, meaning, and atmosphere. Preserve confirmed brand and semantic conventions; do not replace a visual world under the guise of colorizing it.

---

## Visitor mode

- **Marketing mode (Persuade, Experience):** color may carry the voice and own large regions when the selected world calls for it.
- **App mode (Operate, Read):** color primarily encodes action, selection, status, wayfinding, and reading hierarchy. Rarity gives an accent force. App defaults to Restrained (COL-6), but color still does jobs: state, selection, data series, a tinted shell.

## Audit before choosing

Read DESIGN.md and PRODUCT.md at the project root if they exist, `.design/record.md`, tokens, assets, current themes, and representative states. Identify:

- which colors are confirmed brand commitments;
- current surface, text, action, and semantic roles;
- places where grayscale obscures hierarchy or state;
- contrast failures and color-only communication;
- light/dark or data-visualization requirements;
- whether the task asks for more color or a new identity.

The lint findings help here: `node <skill-dir>/scripts/lint.mjs <files> --mode mkt|app --render` flags colour literals outside the tokens (COL-1), stock framework palettes (COL-4), zero-chroma greys (COL-5) and contrast failures (ACC-1, ACC-2).

If a new identity is required, that is a redesign, not this command: say so and stop. Ask only when a binding brand decision cannot be inferred.

## Choose a strategy

Name the intended emotional temperature, dominant relationship, contrast range, and color dosage before editing. Pick one of the strategies in COL-6, **Restrained** (tinted neutrals and one accent, the accent under about 5% of any viewport), **Committed** (one colour carries 30–60% of the surface), **Full palette** (3–4 named roles) or **Drenched** (the surface is the colour), and record it in `.design/record.md`. The strategy may be restrained or immersive; it must follow the brief and selected world.

Build roles, not a bag of swatches:

- canvas and elevated surfaces;
- primary and secondary text;
- action, focus, and selection;
- borders and separators;
- success, warning, error, and information;
- data categories or scales when needed.

Use the project's existing color space. For a new web palette, prefer OKLCH because lightness and chroma can be adjusted predictably. Choose hue from product meaning and visual direction, never from a default category association. A violet or purple accent (hue 270–330) needs a reason in the design record (COL-3), and no purple-to-blue, purple-to-pink or cyan-on-dark gradient appears anywhere (COL-2).

## Apply at system scale

- Let the strongest color own a deliberate region or role instead of scattering tiny accents.
- Keep the primary action easy to find; do not spend its color on decoration.
- Tint neutrals toward the anchor hue, chroma 0.005 or more (COL-5). Untinted grey on a page with an anchor hue is a Reflex finding: fix it, or waive it with a reason specific to this page. App mode and modern-minimal themes may use white paper.
- On colored surfaces, derive secondary text from the foreground or surface hue rather than using washed-out generic gray (ACC-2).
- Keep semantic meanings consistent, but respect platform and domain conventions instead of assuming fixed hues.
- For data, use distinct lightness, chroma, shape, label, or pattern so color is not the only code.
- In dark mode, design surface elevation and contrast explicitly; do not invert the light theme mechanically. Pick light or dark from the use scene, never from the category (COL-9).
- Define primitive values and semantic tokens when the project has a token system, and route every colour through a token (COL-1). Theme changes should normally remap semantic roles.
- Theme the browser surfaces from the palette: `::selection`, `caret-color`, `scrollbar-color`, `accent-color` (FIN-1).

Decoration without a relationship to hierarchy, state, content, or the visual world is not a color strategy. Glow, mesh and aurora washes are not either (COL-7).

## Contrast and perception

Verify computed foreground/background pairs (ACC-1):

| Content | WCAG AA minimum |
|---|---|
| body text | 4.5:1 |
| large text | 3:1 |
| controls, icons, focus indicators | 3:1 |

Do not rely on eyesight alone. Check interactive states, overlays, text on images, disabled content, and both themes. Simulate common vision deficiencies. Information conveyed by color also needs text, shape, iconography, or position.

When deriving OKLCH ramps, vary lightness and reduce chroma near white and black. Do not keep high chroma at extreme lightness merely to make the math uniform. Prefer explicit colors over chains of translucent overlays when alpha would make contrast context-dependent.

## Verify

- Every color has a stable role or a world-specific atmospheric purpose.
- Attention lands on the intended action, content, or state.
- The palette works across quiet, dense, interactive, error, and empty states.
- Light and dark themes are each composed, not mechanically inverted.
- Contrast and non-color cues pass in all relevant states.
- The result is recognizably this product, not a generic “colorful” treatment.
- The lint, rerun with `--render`, has no open Floor or Reflex colour findings.

When the palette earns its place, hand off to `/ui-craft polish` for the final pass.
