# typeset

> Adapted from Impeccable (pbakaus/impeccable, Apache 2.0, commit b49177d). Modified for ui-craft.

Typography carries information, hierarchy, and voice. Improve it inside the established visual world; do not replace the identity unless the user asked to.

---

## Visitor mode

- **Marketing mode (Persuade, Experience):** display type may carry the voice. Use decisive contrast and a fluid `clamp()` scale when the composition benefits (TYP-10). At most three families (TYP-2), and an overused face as the display voice needs a reason (TYP-1).
- **App mode (Operate, Read):** stability, scanability, and measure come first. A single well-tuned family and a fixed rem role scale with a ratio of 1.125–1.2 are often right (TYP-2, TYP-10); system stacks are fine.

If typography replacement would create a new identity, that is a redesign, not this command: say so, and update DESIGN.md only when the user approves the new direction. Otherwise preserve confirmed families and improve their use.

## Two isolated assessments

When a sub-agent tool is available and permitted, run these independently; otherwise run them yourself in this order. Do not let the lint findings anchor the design assessment.

1. **Typographic assessment:** inspect representative pages and styles. Answer every question below with a file, selector, or computed value:
   - **Authority and fit:** Which faces, weights, and roles are established? Do they fit the product and selected world, or are they unexamined defaults? Is every family necessary?
   - **Hierarchy:** Can heading, body, label, metadata, and data roles be distinguished at a glance? Are adjacent sizes or weights too close to carry different jobs?
   - **Scale and consistency:** Is there a deliberate role scale, or a collection of arbitrary values? Do repeated roles stay identical across screens and states?
   - **Reading:** Does body copy stay within a comfortable 45–75 character measure (TYP-8)? Are line height, paragraph rhythm, contrast, and tracking tuned to the actual face, width, language, and surface?
   - **Stress:** What happens with long headings, localization expansion, zoom, narrow containers, missing weights, and font fallback?
   - **Delivery:** Are only used assets loaded? Do fallback metrics, loading strategy, and variable-font settings avoid invisible text and disruptive reflow?
2. **Mechanical scan:** run:

```bash
node <skill-dir>/scripts/lint.mjs <target files> --mode mkt|app --render
# or, for a framework project with a dev server:
node <skill-dir>/scripts/lint.mjs <target files> --mode mkt|app --url http://localhost:<port>/<route>
```

Read the type findings (the `TYP-*` rules, plus ACC-1 contrast and FRM-4 input size). Also inspect dynamic or arbitrary font values the lint cannot interpret. Synthesize both assessments before editing, noting what each caught alone. A clean scan is a floor, not proof of good typography.

## Set the system

Before editing, state, and record in `.design/record.md` (never in shipped source):

- the roles the interface needs;
- the intended contrast between those roles;
- the reading measure and density;
- which existing faces and weights are authoritative;
- any performance, localization, or accessibility constraints.

Use the fewest roles and families that make the hierarchy unmistakable. Combine size, weight, space, and tone deliberately instead of asking size alone to do all the work. Role names and tokens should describe purpose rather than values, and every `font-family` goes through a token (COL-1).

## Apply

- Keep body copy comfortably readable and zoomable. Running body text is never under 16px, no text is under 12px, and multi-line prose is leaded at 1.3 or more (TYP-9). Dense roles such as table cells and metadata may sit one step below the body size.
- Keep prose in the 45–75ch range (TYP-8). Tune line height inversely with measure: wider lines generally need more leading.
- Compensate light text on dark surfaces on all three perceptual axes: slightly more line height, a touch more tracking, and one step more weight when the face needs it.
- Tune line height to the face, width, language, and contrast, not a universal ratio. An uppercase display heading that can wrap never goes under 1.0 (TYP-6).
- Keep repeated roles consistent across screens and states.
- Set labels, captions, table heads, nav links and chips in the body face, sentence case, untracked (TYP-5). Monospace only for code, data and measurements (TYP-7). A heading is one weight, one style, one colour: no lone italic word (TYP-3) and no accented word (TYP-4).
- Use numeric, tabular, and code features when their content benefits; numerals in tables and figures are tabular (TYP-11).
- Load only used font assets and weights. Self-host the face from Google Fonts or Fontsource. Provide metric-compatible fallbacks and avoid blocking text.
- Let marketing display type respond to available space when useful; keep dense product and reading surfaces spatially predictable.
- Preserve browser zoom, user font settings, and platform text scaling.
- Use paragraph spacing or first-line indentation as the primary paragraph rhythm; combining both usually double-marks the boundary.

Do not make type decorative at the expense of comprehension, or introduce a second family without a clear role it alone can perform.

## Line breaks

After Matthew Butterick's *Practical Typography*, paraphrased; where his numbers differ from these, these stand.

- Set `text-wrap: balance` on headings and short centered blocks, and `text-wrap: pretty` on body copy (TYP-12). Both are progressive: a browser that ignores them keeps its default wrap.
- `pretty` pulls a word down beside a lone last word. It does not fill the last line, and a two-word tail is fine.
- In a column too narrow for either to help, edit the copy or widen the column.
- Break a heading by hand only between phrases, and check the break at every width the heading renders at. A hard break that lands mid-line on a phone is worse than the default wrap.
- An uneven break can carry meaning: a headline that lands on one word for weight, a poster line, a pull quote. Make it deliberate with a hard break or a wrap set on that element, and keep it rare. TYP-12 is a Finish rule for this reason: answer each finding, and say which breaks are intended.

## Optical alignment

- Put `text-box: trim-both cap alphabetic` on the label element, not the flex container. On an `inline-flex` button the text is an anonymous flex item, and trim on the button never reaches it. Wrap the label in a `<span>` with `display: block` and trim that.
- For a trimmed label's fallback face, set `size-adjust` in the fallback `@font-face` to the web font's cap height over the fallback's, both per em. `ascent-override`, `descent-override` and `line-gap-override` change only what trim removes.
- Judge the rendered component: centered caps are not a centered word. Most of a mixed-case label sits in the x-height, whose center is below the cap center, so a trimmed label can still look low. Check real labels at every size the control ships.

## Verify

- Primary, secondary, body, and metadata roles are recognizable without reading the copy.
- Long text remains comfortable across relevant widths and languages.
- The typography belongs to the product and its established world.
- Loading does not create disruptive reflow or invisible text.
- Zoom, text scaling, focus, contrast, and reduced viewport paths remain usable.
- The final lint run has no unexplained findings.

Answer each item with rendered or source evidence, then rerun the lint with `--render`. Do not substitute a bare “yes” for verification.

When the hierarchy holds, hand off to `/ui-craft polish`.
