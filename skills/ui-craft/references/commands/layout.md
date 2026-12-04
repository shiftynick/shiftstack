# layout

> Adapted from Impeccable (pbakaus/impeccable, Apache 2.0, commit b49177d). Modified for ui-craft.

Layout turns product priority into reading order, grouping, rhythm, and usable space. Diagnose the structural problem before moving boxes.

---

## Visitor mode

- **Marketing mode (Persuade, Experience):** composition may be asymmetric, fluid, or intentionally disruptive when the selected world earns it. The container is capped at 1360–1520px at 1920 wide (LAY-11).
- **App mode (Operate, Read):** predictable structure, stable density, and navigable linearity are affordances. Standard patterns (side rail or top bar, breadcrumbs, tabs, command palette) beat invented ones (INT-12).

Preserve the established visual world. A layout command changes structure inside it; replacing the identity is a redesign, not this command.

## Two isolated assessments

When a sub-agent tool is available and permitted, run these independently; otherwise run them yourself in this order.

1. **Layout assessment:** inspect representative states and viewports. Answer every question below with rendered or source evidence:
   - **Reading order:** Apply the squint test. With detail blurred, can you still identify the primary element, the secondary element, and the major groups in order?
   - **Grouping:** Are related items close and distinct groups separated, or are containers compensating for weak proximity?
   - **Rhythm:** Do tight and generous intervals create a deliberate cadence, or is one spacing value repeated until everything has equal weight?
   - **Structure:** Does the topology match the content and task? Are repeated cards, columns, or sections genuinely equivalent, or merely a framework default (LAY-8)?
   - **Density:** Does the amount of information per region fit use frequency, decision complexity, and mode?
   - **Adaptation:** At narrow, intermediate, wide, zoomed, and localized states, what reorders, collapses, wraps, scrolls, or remains fixed? Does DOM and focus order still agree with the visual order?
   - **Extremes:** Do long content, empty states, overlays, sticky elements, safe areas, and small touch targets expose structural failures?
2. **Mechanical scan:** run:

```bash
node <skill-dir>/scripts/lint.mjs <target files> --mode mkt|app --render
# or, for a framework project with a dev server:
node <skill-dir>/scripts/lint.mjs <target files> --mode mkt|app --url http://localhost:<port>/<route>
```

Read the layout findings (the `LAY-*` rules, plus INT-5 tap targets and FIN-2 content hidden from the phone). Also inspect arbitrary spacing, overflow, stacking, and container behavior the lint cannot resolve. Keep the lint findings out of the first assessment, then synthesize both passes before editing. A clean scan cannot prove hierarchy or rhythm.

## Set the spatial thesis

Before editing, name, and record in `.design/record.md` (never in shipped source):

- the primary reading or task path;
- what belongs together and what must separate;
- which element leads and which supports;
- the intended density and spacing rhythm;
- how the structure changes across containers, viewports, input modes, and content extremes.

Choose the simplest structural model that expresses those relationships. Use layout primitives according to the relationships they control, and name reusable spacing and container roles semantically.

## Apply

- Group by meaning. Use proximity before adding containers or decoration. One containment layer: never a card inside a card (LAY-7).
- Create rhythm through deliberate contrast between tight and generous intervals. A heading sits at least twice as far from what precedes it as from what it heads (LAY-9).
- Use a documented spacing scale rather than one-off values (LAY-6). A 4-unit base usually provides the useful middle steps that an 8-only scale misses.
- Let hierarchy follow product priority, not framework defaults.
- Keep distinct content visually distinct without turning every group into an isolated component.
- Make responsive behavior structural: reorder, collapse, reflow, or reveal based on what remains important.
- Prefer container-aware components when the same component appears in different contexts.
- Use `gap` for sibling rhythm when it expresses the relationship more directly than child margins.
- Keep touch targets usable even when their visible marks are small (INT-5).
- Use depth only when it clarifies state or hierarchy.
- Hold the structural floor: `overflow-x: clip` on `html` and `body`, no `100vw` widths (LAY-1); `minmax(0, 1fr)` on image-bearing tracks (LAY-2); `dvh` or `svh`, never `vh`, for full-height regions (LAY-3); never two `top: 0` stickies (LAY-4).
- Make optical corrections only after inspecting the rendered result.

Variation is not a goal by itself. Repetition should support recognition; break it only when content or priority changes.

## Verify

- The squint test still reveals the primary, secondary, and major groups in order.
- The reading and task path remains clear at every supported size.
- Related content groups naturally; unrelated content does not blur together.
- Tight and generous spacing create intentional rhythm instead of monotonous repetition.
- Density matches use frequency and content complexity.
- Long text, empty states, localization, zoom, and dynamic content do not break the structure.
- Keyboard, touch, and assistive-technology order agree with the visual order.
- The final lint run has no unexplained findings.

Answer each item with rendered or source evidence, then rerun the lint with `--render`. Do not substitute a bare “yes” for verification.

When the structure holds, hand off to `/ui-craft polish`.
